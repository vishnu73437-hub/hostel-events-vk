const encoder = new TextEncoder();
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
const fail = (message,status=400) => json({ok:false,message},status);
const now = () => new Date().toISOString();
const hex = bytes => [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
const random = (n=32) => crypto.getRandomValues(new Uint8Array(n));
async function digest(value){ return hex(await crypto.subtle.digest("SHA-256", encoder.encode(value))); }
async function passwordHash(password,salt=random(16)){
  const material=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:100000},material,256);
  return "pbkdf2-sha256$100000$"+b64url(salt)+"$"+b64url(bits);
}
async function passwordVerify(password,stored){
  const [scheme,rounds,salt,expected]=String(stored||"").split("$");
  if(scheme!=="pbkdf2-sha256"||Number(rounds)!==100000||!salt||!expected)return false;
  const material=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
  const actual=b64url(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:Uint8Array.from(atob(salt.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((salt.length+3)%4)),c=>c.charCodeAt(0)),iterations:100000},material,256));
  return actual.length===expected.length && [...actual].reduce((n,c,i)=>n|(c.charCodeAt(0)^expected.charCodeAt(i)),0)===0;
}
const cookieName="eh_session";
function cookie(token, maxAge){return `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;}
function clearCookie(){return `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;}
function originAllowed(request,env){
  const origin=request.headers.get("Origin");
  if(!origin)return false;
  const configured=[env.APP_ORIGIN,env.APP_ORIGINS].filter(Boolean).join(",");
  const allowed=new Set(["https://eventhub-vk.ksmu.workers.dev",...configured.split(",").map(value=>value.trim()).filter(Boolean)]);
  return allowed.has(origin);
}
async function sendMail(env,to,subject,textBody){
  if(!env.MAILEROO_API_KEY||!env.AUTH_EMAIL_FROM)throw new Error("Email delivery is not configured.");
  const sender=String(env.AUTH_EMAIL_FROM);
  const match=sender.match(/^\s*(?:"?([^"<]*)"?\s*)<([^<>\s]+)>\s*$/);
  const fromAddress=match?match[2]:sender;
  const displayName=match?match[1].trim():"EventHub";
  const res=await fetch("https://smtp.maileroo.com/api/v2/emails",{
    method:"POST",
    headers:{"X-API-Key":env.MAILEROO_API_KEY,"content-type":"application/json"},
    body:JSON.stringify({
      from:{address:fromAddress,display_name:displayName},
      to:[{address:to}],
      subject,
      plain:textBody,
      tracking:false
    })
  });
  let result=null;
  try{result=await res.json();}catch{}
  if(!res.ok||result?.success!==true)throw new Error("Email delivery failed.");
}
async function requestIpHash(request){
  const ip=request.headers.get("CF-Connecting-IP")||"unknown";
  return digest("eventhub-auth-ip:"+ip);
}
async function attemptAllowed(env,subject,action,ipHash){
  const cutoff=Math.floor(Date.now()/1000)-900;
  const row=await env.DB.prepare("SELECT COUNT(*) AS n FROM account_auth_attempts WHERE subject_hash IN (?,?) AND action=? AND created_at>?").bind(subject,ipHash,action,cutoff).first();
  return Number(row?.n||0)<16;
}
async function recordAttempt(env,subject,action,success=0,ipHash){
  const stamp=Math.floor(Date.now()/1000);
  await env.DB.prepare("INSERT INTO account_auth_attempts(id,subject_hash,action,created_at,success) VALUES(?,?,?,?,?),(?,?,?,?,?)")
    .bind(crypto.randomUUID(),subject,action,stamp,success,crypto.randomUUID(),ipHash,action,stamp,success).run();
}
function randomSixDigitCode(){
  const limit=Math.floor(0x100000000/900000)*900000;
  const value=new Uint32Array(1);
  do{crypto.getRandomValues(value);}while(value[0]>=limit);
  return String(100000+(value[0]%900000));
}
async function issueChallenge(env,email,purpose,accountId=null){
  const code=randomSixDigitCode();
  const id=crypto.randomUUID(), created=now(), expires=Math.floor(Date.now()/1000)+600;
  await env.DB.prepare("UPDATE account_challenges SET consumed_at=? WHERE email=? AND purpose=? AND consumed_at IS NULL").bind(created,email,purpose).run();
  await env.DB.prepare("INSERT INTO account_challenges(id,account_id,email,purpose,code_hash,expires_at,created_at) VALUES(?,?,?,?,?,?,?)").bind(id,accountId,email,purpose,await digest(id+":"+code),expires,created).run();
  await sendMail(env,email,"Your EventHub verification code",`Your code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`);
}
async function verifyChallenge(env,email,purpose,code){
  const row=await env.DB.prepare("SELECT * FROM account_challenges WHERE email=? AND purpose=? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1").bind(email,purpose).first();
  const current=Math.floor(Date.now()/1000);
  if(!row||row.expires_at<current||row.attempts>=5)return null;
  const counted=await env.DB.prepare("UPDATE account_challenges SET attempts=attempts+1 WHERE id=? AND consumed_at IS NULL AND expires_at>? AND attempts<5").bind(row.id,current).run();
  if(!(counted.meta?.changes>0))return null;
  if(await digest(row.id+":"+code)!==row.code_hash)return null;
  const consumed=await env.DB.prepare("UPDATE account_challenges SET consumed_at=? WHERE id=? AND consumed_at IS NULL AND expires_at>?").bind(now(),row.id,current).run();
  return consumed.meta?.changes>0?row:null;
}
async function createSession(env,accountId,request,remember){
  const token=b64url(random(32)), created=now(), ttl=remember?2592000:86400, expires=Math.floor(Date.now()/1000)+ttl;
  await env.DB.prepare("INSERT INTO account_sessions(id,account_id,token_hash,created_at,expires_at,last_seen_at,user_agent) VALUES(?,?,?,?,?,?,?)").bind(crypto.randomUUID(),accountId,await digest(token),created,expires,created,(request.headers.get("User-Agent")||"").slice(0,300)).run();
  return {token,ttl};
}
async function accountFromSession(request,env){
  const token=(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(cookieName+"="))?.slice(cookieName.length+1);
  if(!token)return null;
  const row=await env.DB.prepare("SELECT a.id,a.email,a.preferred_language,s.id AS session_id FROM account_sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND a.status='active'").bind(await digest(token),Math.floor(Date.now()/1000)).first();
  if(row)await env.DB.prepare("UPDATE account_sessions SET last_seen_at=? WHERE id=?").bind(now(),row.session_id).run();
  return row||null;
}
async function readBody(request){try{return await request.json();}catch{return null;}}
function validEmail(value){return typeof value==="string"&&value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);}
function normalizePhone(value){const raw=String(value||"").trim();if(!/^\+[0-9\s().-]+$/.test(raw))return null;const digits=raw.replace(/\D/g,"");if(digits.length<8||digits.length>15)return null;return "+"+digits;}

const OAUTH_REDIRECT_BASE="https://eventhub-russia-preview.vercel.app/auth/oauth";
const OAUTH_PROVIDERS={
  google:{client:"GOOGLE_CLIENT_ID",secret:"GOOGLE_CLIENT_SECRET",authorize:"https://accounts.google.com/o/oauth2/v2/auth",token:"https://oauth2.googleapis.com/token"},
  yandex:{client:"YANDEX_CLIENT_ID",secret:"YANDEX_CLIENT_SECRET",authorize:"https://oauth.yandex.com/authorize",token:"https://oauth.yandex.com/token"},
  vk:{client:"VK_OAUTH_CLIENT_ID",secret:null,authorize:"https://id.vk.com/authorize",token:"https://id.vk.com/oauth2/auth"}
};
function oauthRedirect(provider){return OAUTH_REDIRECT_BASE+"/"+provider+"/callback";}
function randomVerifier(){return b64url(random(48));}
async function oauthStart(provider,env){
  const cfg=OAUTH_PROVIDERS[provider];if(!cfg||!env[cfg.client]||(cfg.secret&&!env[cfg.secret]))return new Response("This sign-in provider is not configured.",{status:503});
  const state=b64url(random(32)),verifier=randomVerifier(),challenge=b64url(await crypto.subtle.digest("SHA-256",encoder.encode(verifier))),nonce=b64url(random(24));
  const created=Math.floor(Date.now()/1000),expires=created+600;
  await env.DB.prepare("DELETE FROM account_oauth_states WHERE expires_at<? OR (consumed_at IS NOT NULL AND created_at<?)").bind(created-86400,created-86400).run();
  await env.DB.prepare("INSERT INTO account_oauth_states(state_hash,provider,verifier,nonce,created_at,expires_at) VALUES(?,?,?,?,?,?)")
    .bind(await digest(state),provider,verifier,nonce,created,expires).run();
  const url=new URL(cfg.authorize);
  url.searchParams.set("client_id",String(env[cfg.client]));
  url.searchParams.set("redirect_uri",oauthRedirect(provider));
  url.searchParams.set("response_type","code");
  url.searchParams.set("state",state);
  if(provider==="google"){
    url.searchParams.set("scope","openid email profile");url.searchParams.set("code_challenge",challenge);url.searchParams.set("code_challenge_method","S256");url.searchParams.set("nonce",nonce);url.searchParams.set("prompt","select_account");
  }else if(provider==="yandex"){
    url.searchParams.set("scope","login:info,login:email");url.searchParams.set("code_challenge",challenge);url.searchParams.set("code_challenge_method","S256");
  }else{
    url.searchParams.set("code_challenge",challenge);url.searchParams.set("code_challenge_method","S256");url.searchParams.set("response_mode","query");url.searchParams.set("scope","email");
  }
  return Response.redirect(url.toString(),302);
}
async function verifyGoogleIdToken(idToken,clientId,expectedNonce){
  const parts=String(idToken||"").split(".");
  if(parts.length!==3)throw new Error("Invalid Google ID token.");
  const decodePart=value=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-value.length%4)%4)),ch=>ch.charCodeAt(0))));
  const header=decodePart(parts[0]),claims=decodePart(parts[1]);
  if(header.alg!=="RS256"||!header.kid)throw new Error("Unsupported Google ID token.");
  const jwks=await oauthFetchJson("https://www.googleapis.com/oauth2/v3/certs",{});
  const jwk=jwks?.keys?.find(key=>key.kid===header.kid&&key.use==="sig"&&key.alg==="RS256");
  if(!jwk)throw new Error("Google signing key not found.");
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  const signature=Uint8Array.from(atob(parts[2].replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-parts[2].length%4)%4)),ch=>ch.charCodeAt(0));
  const valid=await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,signature,encoder.encode(parts[0]+"."+parts[1]));
  const current=Math.floor(Date.now()/1000),audience=claims.aud;
  if(!valid||!["https://accounts.google.com","accounts.google.com"].includes(claims.iss)||
    !(audience===clientId||(Array.isArray(audience)&&audience.includes(clientId)))||
    (Array.isArray(audience)&&claims.azp!==clientId)||
    !Number.isFinite(claims.exp)||claims.exp<=current||
    !Number.isFinite(claims.iat)||claims.iat>current+300||
    claims.nonce!==expectedNonce||claims.email_verified!==true||!claims.sub||!claims.email){
    throw new Error("Google ID token validation failed.");
  }
  return {sub:String(claims.sub),email:String(claims.email),email_verified:true,name:String(claims.name||"")};
}
async function oauthFetchJson(url,init){
  const response=await fetch(url,init);let data={};try{data=await response.json();}catch{}
  if(!response.ok||data.error)return null;return data;
}
async function oauthCallback(provider,url,request,env){
  const cfg=OAUTH_PROVIDERS[provider];if(!cfg||!env[cfg.client]||(cfg.secret&&!env[cfg.secret]))return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=not_configured",303);
  const state=url.searchParams.get("state")||"",code=url.searchParams.get("code")||"";
  if(url.searchParams.has("error")||!state||!code)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=cancelled",303);
  const stateHash=await digest(state),stamp=Math.floor(Date.now()/1000);
  const saved=await env.DB.prepare("UPDATE account_oauth_states SET consumed_at=? WHERE state_hash=? AND provider=? AND consumed_at IS NULL AND expires_at>? RETURNING verifier,nonce")
    .bind(stamp,stateHash,provider,stamp).first();
  if(!saved)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=state",303);
  const form=new URLSearchParams({grant_type:"authorization_code",code,client_id:String(env[cfg.client]),redirect_uri:oauthRedirect(provider)});
  let token;
  if(provider==="vk"){
    const tokenUrl=new URL(cfg.token);tokenUrl.searchParams.set("grant_type","authorization_code");tokenUrl.searchParams.set("client_id",String(env[cfg.client]));tokenUrl.searchParams.set("redirect_uri",oauthRedirect(provider));tokenUrl.searchParams.set("code_verifier",saved.verifier);tokenUrl.searchParams.set("state",state);
    const deviceId=url.searchParams.get("device_id");if(!deviceId)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=provider",303);
    tokenUrl.searchParams.set("device_id",deviceId);
    token=await oauthFetchJson(tokenUrl.toString(),{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code})});
  }else{
    form.set("code_verifier",saved.verifier);form.set("client_secret",String(env[cfg.secret]));
    token=await oauthFetchJson(cfg.token,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:form});
  }
  if(!token?.access_token)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=provider",303);
  if(provider==="vk"&&String(token.state||"")!==state)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=state",303);
  let profile={};
  if(provider==="google"){
    if(!token.id_token)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=provider",303);
    profile=await verifyGoogleIdToken(token.id_token,String(env[cfg.client]),saved.nonce);
  }else if(provider==="yandex"){
    profile=await oauthFetchJson("https://login.yandex.ru/info?format=json",{headers:{authorization:"OAuth "+token.access_token}});
    if(!profile?.id||!profile.default_email)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=email",303);
    profile.sub=String(profile.id);profile.email=profile.default_email;profile.name=profile.real_name||profile.display_name||profile.login||"";
  }else{
    const infoUrl=new URL("https://id.vk.com/oauth2/user_info");infoUrl.searchParams.set("client_id",String(env[cfg.client]));
    profile=await oauthFetchJson(infoUrl.toString(),{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({access_token:token.access_token})});
    const user=profile?.user||profile;
    if(!user?.user_id||!user.email)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=email",303);
    profile={sub:String(user.user_id),email:String(user.email),name:[user.first_name,user.last_name].filter(Boolean).join(" ")};
  }
  const subject=String(profile.sub||"");const email=String(profile.email||"").trim().toLowerCase();
  if(!subject||!validEmail(email))return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=profile",303);
  const identity=await env.DB.prepare("SELECT a.id,a.email,a.status FROM account_identities i JOIN accounts a ON a.id=i.account_id WHERE i.provider=? AND i.provider_subject=?").bind(provider,subject).first();
  let accountId=identity?.id||null;
  if(identity&&identity.status!=="active")return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=inactive",303);
  if(!identity){
    const emailOwner=await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first();
    if(emailOwner)return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=link_required",303);
    accountId=crypto.randomUUID();const created=now(),fullName=String(profile.name||"").trim().slice(0,100)||null;
    await env.DB.prepare("INSERT INTO accounts(id,email,password_hash,email_verified_at,status,preferred_language,created_at,updated_at,full_name) VALUES(?,?,NULL,?,'active','ru',?,?,?)")
      .bind(accountId,email,created,created,created,fullName).run();
    await env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,?,?,?,?)")
      .bind(crypto.randomUUID(),accountId,provider,subject,email,created).run();
  }
  const session=await createSession(env,accountId,request,true);
  await env.DB.prepare("UPDATE accounts SET last_login_at=?,updated_at=? WHERE id=?").bind(now(),now(),accountId).run();
  return new Response(null,{status:303,headers:{location:"https://eventhub-russia-preview.vercel.app/", "set-cookie":cookie(session.token,session.ttl),"cache-control":"no-store"}});
}

export async function handleAccountAuth(request,env){
  const url=new URL(request.url), path=url.pathname;
  if(!path.startsWith("/auth/"))return null;
  const oauthMatch=path.match(/^\/auth\/oauth\/(google|telegram)\/(start|callback)$/);
  if(oauthMatch){if(request.method!=="GET")return fail("Method not allowed.",405);try{return oauthMatch[2]==="start"?await oauthStart(oauthMatch[1],env):await oauthCallback(oauthMatch[1],url,request,env);}catch(error){console.error("OAuth callback failed:",error?.message||"unknown");return Response.redirect("https://eventhub-russia-preview.vercel.app/login?oauth_error=temporary",303);}}
  if(!originAllowed(request,env))return fail("Request origin not allowed.",403);
  if(request.method!=="POST")return fail("Method not allowed.",405);
  const data=await readBody(request);if(!data)return fail("Invalid request.");
  try{
    if(path==="/auth/oauth/telegram/email")return await telegramEmailRequest(data,request,env);
    if(path==="/auth/oauth/telegram/verify")return await telegramEmailVerify(data,request,env);
    if(path==="/auth/register"){
      const email=String(data.email||"").trim().toLowerCase(),password=String(data.password||""),confirmPassword=String(data.confirmPassword||"");
      const fullName=String(data.fullName||"").trim().replace(/\s+/g," "),phone=normalizePhone(data.phone);
      if(!validEmail(email)||password.length<8||password.length>128)return fail("Enter a valid email and a password of at least 8 characters.");
      if(fullName.length<2||fullName.length>100)return fail("Enter your full name.");
      if(!phone)return fail("Enter a valid phone number with country code.");
      if(password!==confirmPassword)return fail("Passwords do not match.");
      const subject=await digest(email),ipHash=await requestIpHash(request);if(!(await attemptAllowed(env,subject,"register",ipHash)))return fail("Please wait before trying again.",429);
      const exists=await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first();
      if(exists){await recordAttempt(env,subject,"register",0,ipHash);return json({ok:false,code:"ACCOUNT_EXISTS",message:"An account with this email already exists. Please sign in or reset your password."},409);}
      const id=crypto.randomUUID(),stamp=now(),hash=await passwordHash(password);
      await env.DB.prepare("INSERT INTO accounts(id,email,password_hash,full_name,phone,status,created_at,updated_at) VALUES(?,?,?,?,?, 'pending',?,?)").bind(id,email,hash,fullName,phone,stamp,stamp).run();
      await env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,'email',?,?,?)").bind(crypto.randomUUID(),id,email,email,stamp).run();
      try{await issueChallenge(env,email,"verify_email",id);}catch{await env.DB.prepare("DELETE FROM accounts WHERE id=?").bind(id).run();throw new Error("Email verification is temporarily unavailable.");}
      await recordAttempt(env,subject,"register",1,ipHash);return json({ok:true,message:"Check your email for a verification code."});
    }
    if(path==="/auth/verify-email"){
      const email=String(data.email||"").trim().toLowerCase(),code=String(data.code||"");
      if(!validEmail(email)||!/^\d{6}$/.test(code))return fail("Invalid or expired code.");
      const ch=await verifyChallenge(env,email,"verify_email",code);if(!ch)return fail("This email verification code is incorrect, expired, or already used. Request a new verification email.",401);
      await env.DB.prepare("UPDATE accounts SET status='active',email_verified_at=?,updated_at=? WHERE id=? AND status='pending'").bind(now(),now(),ch.account_id).run();
      return json({ok:true,message:"Email verified. You can now sign in."});
    }
    if(path==="/auth/login"){
      const email=String(data.email||"").trim().toLowerCase(),password=String(data.password||"");
      if(!validEmail(email)||!password)return fail("Invalid email or password.",401);
      const subject=await digest(email),ipHash=await requestIpHash(request);if(!(await attemptAllowed(env,subject,"login",ipHash)))return fail("Too many attempts. Try again later.",429);
      const account=await env.DB.prepare("SELECT id,email,password_hash,status FROM accounts WHERE email=?").bind(email).first();
      const ok=!!account&&account.status==="active"&&await passwordVerify(password,account.password_hash);
      await recordAttempt(env,subject,"login",ok?1:0,ipHash);if(!ok)return fail("Invalid email or password.",401);
      const s=await createSession(env,account.id,request,!!data.remember);
      await env.DB.prepare("UPDATE accounts SET last_login_at=?,updated_at=? WHERE id=?").bind(now(),now(),account.id).run();
      return json({ok:true,account:{email:account.email}},200,{"set-cookie":cookie(s.token,s.ttl)});
    }
    if(path==="/auth/otp/request"){
      const email=String(data.email||"").trim().toLowerCase();if(!validEmail(email))return fail("Enter a valid email.");
      const subject=await digest(email),ipHash=await requestIpHash(request);if(!(await attemptAllowed(env,subject,"otp",ipHash)))return fail("Please wait before trying again.",429);
      const account=await env.DB.prepare("SELECT id FROM accounts WHERE email=? AND status='active' AND email_verified_at IS NOT NULL").bind(email).first();
      if(account)await issueChallenge(env,email,"email_otp",account.id);
      await recordAttempt(env,subject,"otp",0,ipHash);return json({ok:true,message:"If the address belongs to an active account, a code will be sent."});
    }
    if(path==="/auth/otp/verify"){
      const email=String(data.email||"").trim().toLowerCase(),code=String(data.code||"");
      if(!validEmail(email)||!/^\d{6}$/.test(code))return fail("Invalid or expired code.",401);
      const ch=await verifyChallenge(env,email,"email_otp",code);if(!ch)return fail("This sign-in code is incorrect, expired, or already used. Request a new sign-in code.",401);
      const account=await env.DB.prepare("SELECT id,email FROM accounts WHERE id=? AND status='active'").bind(ch.account_id).first();if(!account)return fail("Invalid or expired code.",401);
      const s=await createSession(env,account.id,request,!!data.remember);
      return new Response(JSON.stringify({ok:true,account:{email:account.email}}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookie(s.token,s.ttl)}});
    }
    if(path==="/auth/logout"){
      const session=await accountFromSession(request,env);
      if(session)await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE id=?").bind(now(),session.session_id).run();
      return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":clearCookie()}});
    }
    if(path==="/auth/me"){
      const account=await accountFromSession(request,env);return account?json({ok:true,account:{email:account.email,language:account.preferred_language}}):fail("Not signed in.",401);
    }
    if(path==="/auth/recovery/request"){
      const email=String(data.email||"").trim().toLowerCase();if(!validEmail(email))return fail("Enter a valid email.");
      const subject=await digest(email),ipHash=await requestIpHash(request);if(!(await attemptAllowed(env,subject,"recovery",ipHash)))return fail("Please wait before trying again.",429);
      const account=await env.DB.prepare("SELECT id FROM accounts WHERE email=? AND status='active'").bind(email).first();
      if(account)await issueChallenge(env,email,"password_reset",account.id);
      await recordAttempt(env,subject,"recovery",0,ipHash);return json({ok:true,message:"If the address belongs to an account, recovery instructions will be sent."});
    }
    if(path==="/auth/recovery/complete"){
      const email=String(data.email||"").trim().toLowerCase(),code=String(data.code||""),password=String(data.password||"");
      if(!validEmail(email)||!/^\d{6}$/.test(code)||password.length<8||password.length>128)return fail("Invalid or expired recovery request.");
      const ch=await verifyChallenge(env,email,"password_reset",code);if(!ch)return fail("Invalid or expired recovery request.",401);
      const hash=await passwordHash(password);
      await env.DB.prepare("UPDATE accounts SET password_hash=?,updated_at=? WHERE id=?").bind(hash,now(),ch.account_id).run();
      await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE account_id=? AND revoked_at IS NULL").bind(now(),ch.account_id).run();
      return json({ok:true,message:"Password updated. Please sign in again."});
    }
    return fail("Unknown authentication endpoint.",404);
  }catch(error){
    console.error("EventHub auth failure:", error?.message || "unknown error");
    return fail(error?.message==="Email delivery is not configured."?"Email services are not configured yet.":"Authentication service temporarily unavailable.",503);
  }
}
