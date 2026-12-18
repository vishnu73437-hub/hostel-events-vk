export const LOGIN_HTML = String.raw`<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#080b18"><title>EventHub — Welcome</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;--cyan:#52ddf0;--violet:#a78bfa;--ink:#f4f6ff;--muted:#a9b0c7;--glass:#10172bba;--line:#c8d4ff26}
*{box-sizing:border-box}html,body{margin:0;min-height:100%;font-family:Inter,system-ui,sans-serif;color:var(--ink);background:#080b18}
body{min-height:100svh;overflow-x:hidden}.scene{position:fixed;inset:0;z-index:0;overflow:hidden;background:linear-gradient(125deg,#0b1528,#17102e 55%,#071e2a)}
.scene:before,.scene:after{content:"";position:absolute;inset:-15%;background:radial-gradient(ellipse at 18% 25%,#1c9fb755,transparent 35%),radial-gradient(ellipse at 78% 72%,#8753d955,transparent 38%);animation:drift 18s ease-in-out infinite alternate}
.scene:after{background:radial-gradient(ellipse at 65% 12%,#52ddf02b,transparent 30%);animation-duration:24s;animation-direction:alternate-reverse}
@keyframes drift{to{transform:translate3d(3%,-2%,0) scale(1.06)}}.grain{position:absolute;inset:0;opacity:.14;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.22'/%3E%3C/svg%3E")}
.ambient{position:absolute;width:420px;height:420px;border-radius:50%;filter:blur(70px);opacity:.2;animation:float 15s ease-in-out infinite alternate}.a1{background:#25c9df;left:-180px;bottom:-170px}.a2{background:#8155e8;right:-170px;top:-180px;animation-delay:-7s}@keyframes float{to{transform:translate(65px,-45px) scale(1.15)}}
.layout{position:relative;z-index:1;min-height:100svh;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(380px,.95fr);align-items:center;gap:clamp(28px,6vw,90px);width:min(1220px,100%);margin:auto;padding:clamp(22px,5vw,68px)}
.story{max-width:620px}.brand{display:flex;align-items:center;gap:12px;font:700 19px "Space Grotesk",sans-serif;letter-spacing:-.4px}.mark{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,#52ddf0,#a78bfa);color:#09101f;font-size:21px;box-shadow:0 8px 32px #52ddf044}
.kicker{margin-top:clamp(58px,10vh,120px);font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:var(--cyan);font-weight:700}.story h1{font:600 clamp(42px,6vw,76px)/1.02 "Space Grotesk",sans-serif;letter-spacing:-3px;margin:17px 0 20px;max-width:650px}.gradient{background:linear-gradient(100deg,#e9fcff 5%,#52ddf0 48%,#bca4ff 95%);-webkit-background-clip:text;background-clip:text;color:transparent}.story p{font-size:16px;line-height:1.75;color:#c1c9dc;max-width:490px}.features{display:flex;gap:10px;flex-wrap:wrap;margin-top:30px}.feature{padding:10px 13px;border:1px solid var(--line);border-radius:999px;background:#ffffff09;color:#dbe5f9;font-size:12px;backdrop-filter:blur(10px)}
.card{width:100%;max-width:470px;justify-self:end;padding:clamp(22px,3vw,34px);border:1px solid #d5e5ff30;border-radius:28px;background:linear-gradient(145deg,#17223bd9,#0d1428e8);box-shadow:0 28px 90px #0008,inset 0 1px #ffffff18;backdrop-filter:blur(26px)}
.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px}.card h2{font:600 27px "Space Grotesk",sans-serif;margin:0 0 7px}.sub{color:var(--muted);font-size:13px;line-height:1.5}.lang{border:1px solid var(--line);background:#ffffff0a;color:#dce7fa;border-radius:10px;padding:8px 10px}
.switch{display:flex;gap:4px;padding:4px;margin:24px 0 18px;background:#060b19a8;border:1px solid #ffffff12;border-radius:13px}.switch button{flex:1;border:0;border-radius:9px;padding:10px 8px;background:transparent;color:#9da8c2;font-weight:600;font-size:12px}.switch button.active{background:linear-gradient(100deg,#52ddf0,#a78bfa);color:#08101d;box-shadow:0 4px 18px #52ddf033}
.field{margin:14px 0}.field label{display:block;font-size:12px;color:#cbd4e8;font-weight:600;margin-bottom:8px}.field input{width:100%;height:49px;border:1px solid #d4e1ff25;border-radius:12px;background:#070d1d99;color:white;padding:0 14px;outline:none;transition:.2s}.field input:focus{border-color:#52ddf0;box-shadow:0 0 0 3px #52ddf022,0 0 24px #52ddf01c}.field input::placeholder{color:#66728f}.password-wrap{position:relative}.password-wrap input{padding-right:54px}.visibility-toggle{position:absolute;right:9px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;border-radius:9px;background:transparent;color:#9eacc8;display:grid;place-items:center;cursor:pointer}.visibility-toggle:hover{background:#ffffff12;color:#75e5f1}.visibility-toggle:focus-visible{outline:2px solid #52ddf0;outline-offset:2px}.visibility-toggle svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 18px;font-size:12px;color:#aab5cd}.check{display:flex;align-items:center;gap:8px}.check input{accent-color:#52ddf0}.link{border:0;background:none;color:#75e5f1;text-decoration:none;padding:0;font:600 12px Inter;cursor:pointer}
.primary{width:100%;height:50px;border:0;border-radius:13px;background:linear-gradient(105deg,#52ddf0,#a78bfa);color:#09101c;font-weight:800;font-size:14px;box-shadow:0 10px 28px #52ddf02a;transition:transform .18s,filter .18s;cursor:pointer}.primary:hover{filter:brightness(1.08);transform:translateY(-1px)}.primary:active{transform:scale(.985)}.primary:disabled{opacity:.55;cursor:wait}
.or{display:flex;align-items:center;gap:12px;color:#7f8ba8;font-size:11px;margin:20px 0}.or:before,.or:after{content:"";height:1px;background:#ffffff18;flex:1}
.providers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.provider{height:45px;border:1px solid #d4e1ff25;border-radius:12px;background:#ffffff08;color:#e8efff;display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;font-weight:650;cursor:pointer;transition:.18s}.provider:hover{background:#ffffff13;border-color:#52ddf077;transform:translateY(-1px)}.provider b{font-size:15px}.fine{font-size:11px;color:#8390aa;line-height:1.55;margin:18px 0 0}.fine a{color:#9feaf2}.message{display:none;margin:12px 0;padding:11px 12px;border-radius:11px;background:#4a2534;border:1px solid #ff819155;color:#ffdce3;font-size:12px;line-height:1.5}.message.show{display:block}.bottom{margin-top:20px;text-align:center;color:#8390aa;font-size:11px}.bottom button{margin-left:5px}
@media(max-width:850px){.layout{grid-template-columns:1fr;max-width:560px;gap:25px;padding:22px}.story{display:none}.card{justify-self:center;max-width:480px}.layout:before{content:"✦ EVENTHUB";font:700 15px "Space Grotesk";letter-spacing:1.5px;color:#dffaff;padding:10px 4px}}
@media(max-width:480px){.layout{padding:12px}.card{padding:22px;border-radius:22px}.providers{gap:7px}.provider{font-size:11px}.story h1{letter-spacing:-2px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

/* Page 1 visual refinement — unified EventHub glass system */
:root{
 --cyan:#59e2ef;--violet:#a88cff;--ink:#f4f7ff;--muted:#aab8d2;
 --line:rgba(197,216,255,.19);--panel:rgba(17,29,55,.78);
}
html{background:#081326}
body{background:transparent;min-height:100svh}
.scene{background:
 radial-gradient(ellipse at 12% 12%,rgba(36,181,201,.24),transparent 36%),
 radial-gradient(ellipse at 88% 82%,rgba(130,87,224,.25),transparent 39%),
 linear-gradient(145deg,#081426 0%,#111b37 52%,#0a1429 100%)}
.scene:before{opacity:.72}
.scene:after{opacity:.75}
.layout{width:min(1280px,100%);gap:clamp(34px,7vw,104px);padding:clamp(24px,5vw,76px)}
.brand{font-size:21px;letter-spacing:.7px;text-transform:uppercase}
.mark{width:46px;height:46px;border-radius:15px;box-shadow:0 10px 34px rgba(82,221,240,.25),inset 0 1px rgba(255,255,255,.45)}
.kicker{margin-top:clamp(54px,9vh,112px)}
.story h1{max-width:610px}
.features{gap:11px}
.feature{background:rgba(255,255,255,.055);border-color:rgba(205,224,255,.18);box-shadow:inset 0 1px rgba(255,255,255,.06)}
.card{
 max-width:490px;padding:clamp(24px,3.3vw,38px);
 border:1px solid rgba(202,221,255,.22);border-radius:28px;
 background:linear-gradient(145deg,rgba(27,42,73,.88),rgba(12,22,45,.88));
 box-shadow:0 28px 90px rgba(0,0,0,.38),inset 0 1px rgba(255,255,255,.1),0 0 0 1px rgba(111,211,239,.035);
 backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px)
}
.card-head{align-items:center;margin-bottom:4px}
.card h2{font-size:clamp(26px,3vw,32px);letter-spacing:-.8px}
.sub{font-size:14px;color:#aebbd2}
.lang{min-width:66px;height:44px;border-radius:12px;background:rgba(255,255,255,.065);border-color:rgba(197,216,255,.2);font-weight:650}
.switch{margin:26px 0 22px;padding:5px;border-radius:15px;background:rgba(3,10,25,.62);border-color:rgba(197,216,255,.1)}
.switch button{min-height:46px;border-radius:11px;font-size:13px;transition:background .2s,color .2s,box-shadow .2s}
.switch button.active{background:linear-gradient(105deg,#55deeb,#a88cff);box-shadow:0 8px 24px rgba(82,210,231,.2);color:#071326}
.field{margin:16px 0}
.field label{font-size:13px;color:#d4def0;margin-bottom:9px}
.field input{height:54px;padding:0 16px;border-radius:14px;background:rgba(5,13,30,.68);border-color:rgba(190,211,255,.2);font-size:15px}
.field input:focus{border-color:#5bddeb;box-shadow:0 0 0 3px rgba(91,221,235,.13),0 0 25px rgba(91,221,235,.1)}
.row{margin:14px 0 20px}
.link{color:#7de5f0;font-size:12px}
.primary{height:56px;border-radius:15px;font-size:15px;letter-spacing:.05px;background:linear-gradient(105deg,#51dce9 0%,#7dc6f2 48%,#a88cff 100%);box-shadow:0 12px 30px rgba(82,206,226,.2),inset 0 1px rgba(255,255,255,.35)}
.or{margin:24px 0 18px;font-size:11px;letter-spacing:.65px}
.providers{gap:10px}
.provider{height:51px;border-radius:14px;background:rgba(255,255,255,.055);border-color:rgba(190,211,255,.2);font-size:12px}
.provider:hover{background:rgba(255,255,255,.1);border-color:rgba(89,226,239,.55)}
.fine{font-size:11px;line-height:1.7;color:#9aa9c3;margin-top:20px}
.fine a{color:#9cecf3;text-underline-offset:3px}
.bottom{font-size:12px;color:#a6b3cb;margin-top:23px}
.message{border-radius:13px;padding:13px 15px;font-size:13px;line-height:1.55}
.message.show{box-shadow:inset 0 1px rgba(255,255,255,.06)}
button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #6be4ef;outline-offset:3px}
@media(max-width:850px){
 .layout{width:min(540px,100%);grid-template-columns:1fr;gap:18px;padding:18px 18px 28px}
 .story{display:none}
 .layout:before{content:"✦  EVENTHUB";font:700 18px "Space Grotesk",sans-serif;letter-spacing:1.7px;color:#e4fbff;padding:8px 4px 12px;text-shadow:0 0 22px rgba(82,221,240,.18)}
 .card{justify-self:center;max-width:100%;padding:clamp(23px,6vw,34px);border-radius:25px}
}
@media(max-width:480px){
 .layout{padding:12px 14px 24px;gap:13px}
 .layout:before{font-size:16px;padding:7px 4px 10px}
 .card{padding:23px 20px 25px;border-radius:23px}
 .card h2{font-size:27px}
 .switch{margin:22px 0 19px}
 .field{margin:14px 0}
 .field input{height:53px}
 .providers{gap:8px}
 .provider{height:49px;gap:6px;font-size:11px}
 .or{margin:22px 0 16px}
 .fine{margin-top:18px}
}
@media(max-width:360px){
 .card{padding:20px 16px}
 .provider{font-size:10px}
 .card-head{gap:8px}
 .lang{min-width:58px}
}
@media(prefers-reduced-motion:reduce){.scene:before,.scene:after,.ambient{animation:none!important}}

</style></head>
<body><div class="scene" aria-hidden="true"><div class="ambient a1"></div><div class="ambient a2"></div><div class="grain"></div></div>
<main class="layout"><section class="story"><div class="brand"><div class="mark">✦</div>EventHub</div><div class="kicker" data-i18n="kicker">YOUR CAMPUS. YOUR MOMENTS.</div><h1 data-i18n-html="hero">Find your people.<br><span class="gradient">Make it happen.</span></h1><p data-i18n="intro">One place to discover events, save your spot, meet your community and keep every ticket close.</p><div class="features"><span class="feature">✧ Discover events</span><span class="feature">⌁ One QR wallet</span><span class="feature">◈ Your community</span></div></section>
<section class="card" aria-label="EventHub account"><div class="card-head"><div><h2 id="welcome" data-i18n="welcome">Welcome back</h2><div id="subtitle" class="sub" data-i18n="subtitle">Sign in to continue to EventHub</div></div><select class="lang" id="lang" aria-label="Language"><option value="ru">RU</option><option value="en">EN</option></select></div>
<div class="switch"><button id="passwordTab" class="active" type="button" data-i18n="password">Password</button><button id="otpTab" type="button" data-i18n="otp">Email code</button></div>
<form id="authForm" novalidate><div class="field" id="nameField" style="display:none"><label for="fullName" data-i18n="fullName">Имя и фамилия</label><input id="fullName" name="name" type="text" autocomplete="name" maxlength="100" placeholder="Иван Иванов"></div><div class="field"><label for="email" data-i18n="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required maxlength="254"></div>
<div class="field" id="phoneField" style="display:none"><label for="phone" data-i18n="phone">Номер телефона</label><input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 900 123-45-67" maxlength="24"></div><div class="field" id="passwordField"><label for="password" data-i18n="pass">Password</label><div class="password-wrap"><input id="password" name="password" type="password" autocomplete="current-password" placeholder="At least 8 characters" minlength="8" maxlength="128"><button class="visibility-toggle" type="button" data-toggle-password="password" aria-label="Show password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div></div><div class="field" id="confirmPasswordField" style="display:none"><label for="confirmPassword" data-i18n="confirmPass">Подтвердите пароль</label><div class="password-wrap"><input id="confirmPassword" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="••••••••"><button class="visibility-toggle" type="button" data-toggle-password="confirmPassword" aria-label="Show password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div></div>
<div class="field" id="codeField" style="display:none"><label id="codeLabel" for="code" data-i18n="codeLabel">Email verification code</label><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000"></div>
<div class="row" id="options"><label class="check"><input type="checkbox" id="remember" checked><span data-i18n="remember">Remember me</span></label><button class="link" id="forgot" type="button" data-i18n="forgot">Forgot password?</button></div>
<div class="message" id="message" role="status" aria-live="polite"></div><button class="primary" id="submit" type="submit" data-i18n="signin">Sign in</button></form>
<div class="or" id="providerDivider"><span data-i18n="or">OR CONTINUE WITH</span></div><div class="providers" id="providers"><button class="provider" data-provider="google" type="button" aria-label="Continue with Google"><b aria-hidden="true">G</b> Google</button><button class="provider" data-provider="telegram" type="button" aria-label="Continue with Telegram"><b aria-hidden="true">➤</b> Telegram</button></div>
<p class="fine"><span data-i18n="terms">By continuing, you agree to our</span> <a href="/terms" data-i18n="termsLink">Terms</a> <span data-i18n="and">and</span> <a href="/privacy" data-i18n="privacyLink">Privacy Policy</a>.</p>
<div class="bottom"><span data-i18n="new">New to EventHub?</span><button class="link" id="register" type="button" data-i18n="create">Create an account</button></div></section></main>
<script>
const copy={en:{fullName:"Full name",phone:"Phone number",confirmPass:"Confirm password",passwordMismatch:"Passwords do not match.",phoneInvalid:"Enter a valid phone number with country code.",nameRequired:"Enter your full name.",showPassword:"Show password",hidePassword:"Hide password",kicker:"YOUR CAMPUS. YOUR MOMENTS.",hero:'Find your people.<br><span class="gradient">Make it happen.</span>',intro:"One place to discover events, save your spot, meet your community and keep every ticket close.",welcome:"Welcome to EventHub",subtitle:"Sign in or create your account",password:"Password",otp:"Email code",email:"Email address",pass:"Password",remember:"Remember me",forgot:"Forgot password?",signin:"Sign in",send:"Send sign-in code",or:"OR CONTINUE WITH",terms:"By continuing, you agree to our",termsLink:"Terms",and:"and",privacyLink:"Privacy Policy",new:"New to EventHub?",create:"Create an account",codeLabel:"Email verification code",register:"Create account",verify:"Verify email",recover:"Reset password",sendRecovery:"Send recovery code",newPassword:"New password",invalid:"Enter a valid email address.",passRequired:"Password must contain at least 8 characters.",generic:"Something went wrong. Please try again.",provider:"Starting secure sign-in…",telegramEmailTitle:"Finish Telegram sign-in",useEmailLogin:"Use email sign-in",telegramEmailIntro:"Enter your email address. We will send a verification code before creating your EventHub account.",telegramContinue:"Send verification code",telegramVerify:"Verify email and continue",telegramEmailCode:"Email verification code",telegramEmailExists:"This email already belongs to an EventHub account. Sign in with email instead; accounts are never merged automatically.",telegramExpired:"Your Telegram sign-in expired. Start again.",checkMail:"Check your email for a six-digit code.",verified:"Email verified. You can now sign in.",created:"Account created. Enter the code sent to your email.",sent:"If the address belongs to an account, a code will be sent.",reset:"Password updated. Please sign in again.",oauthCancelled:"Sign-in was cancelled. You can try again.",oauthLink:"An EventHub account already uses this email. Sign in with email instead; accounts are never merged automatically.",oauthEmail:"The provider did not share a verified email address. Grant email access or use email sign-in.",oauthProvider:"The provider could not complete sign-in. Please try again.",oauthSetup:"This sign-in provider is not configured yet.",registerMode:"Create your account",recoveryMode:"Recover your account"},ru:{fullName:"Имя и фамилия",phone:"Номер телефона",confirmPass:"Подтвердите пароль",passwordMismatch:"Пароли не совпадают.",phoneInvalid:"Введите корректный номер телефона с кодом страны.",nameRequired:"Введите имя и фамилию.",showPassword:"Показать пароль",hidePassword:"Скрыть пароль",kicker:"ТВОЙ КАМПУС. ТВОИ МОМЕНТЫ.",hero:'Найди своих.<br><span class="gradient">Создавай события.</span>',intro:"Открывай события, занимай своё место, знакомься с людьми и храни все билеты в одном месте.",welcome:"Добро пожаловать в EventHub",subtitle:"Войди или создай аккаунт",password:"Пароль",otp:"Код на почту",email:"Электронная почта",pass:"Пароль",remember:"Запомнить меня",forgot:"Забыли пароль?",signin:"Войти",send:"Отправить код",or:"ИЛИ ПРОДОЛЖИТЬ С",terms:"Продолжая, вы соглашаетесь с",termsLink:"Условиями",and:"и",privacyLink:"Политикой конфиденциальности",new:"Впервые в EventHub?",create:"Создать аккаунт",codeLabel:"Код подтверждения",register:"Создать аккаунт",verify:"Подтвердить почту",recover:"Сбросить пароль",sendRecovery:"Отправить код восстановления",newPassword:"Новый пароль",invalid:"Введите корректный адрес электронной почты.",passRequired:"Пароль должен содержать не менее 8 символов.",generic:"Произошла ошибка. Попробуйте ещё раз.",provider:"Вход через этот сервис пока не настроен.",telegramEmailTitle:"Завершите вход через Telegram",useEmailLogin:"Войти по электронной почте",telegramEmailIntro:"Введите адрес электронной почты. Мы отправим код подтверждения перед созданием аккаунта EventHub.",telegramContinue:"Отправить код",telegramVerify:"Подтвердить почту и продолжить",telegramEmailCode:"Код подтверждения почты",telegramEmailExists:"Аккаунт EventHub с этой почтой уже существует. Войдите по почте; аккаунты не объединяются автоматически.",telegramExpired:"Срок действия входа через Telegram истёк. Начните заново.",checkMail:"Проверьте почту: мы отправили шестизначный код.",verified:"Почта подтверждена. Теперь можно войти.",created:"Аккаунт создан. Введите код из письма.",sent:"Если аккаунт существует, на почту будет отправлен код.",reset:"Пароль изменён. Войдите снова.",oauthCancelled:"Вход отменён. Попробуйте ещё раз.",oauthLink:"Аккаунт EventHub с этой почтой уже существует. Войдите по почте; аккаунты не объединяются автоматически.",oauthEmail:"Провайдер не передал подтверждённую почту. Разрешите доступ к почте или войдите по почте.",oauthProvider:"Не удалось завершить вход через провайдера. Попробуйте ещё раз.",oauthSetup:"Вход через этого провайдера пока не настроен.",registerMode:"Создание аккаунта",recoveryMode:"Восстановление аккаунта"}};
let lang="ru",mode="password",flow="login",codeSent=false;const $=id=>document.getElementById(id);
function t(k){return copy[lang][k]||k}function message(s,good=false){const box=$("message");if(!box){console.error("EventHub login: message element missing",s);return}box.textContent=String(s??"");box.classList.add("show");box.style.background=good?"#123c37":"#4a2534";box.style.borderColor=good?"#55d6a066":"#ff819155"}
function clearMessage(){const box=$("message");if(box)box.classList.remove("show")}
function setText(id,value){const el=$(id);if(el)el.textContent=value;else console.warn("EventHub login: missing element",id)}
function setLang(l){lang=l;document.documentElement.lang=l;document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=t(el.dataset.i18n)});document.querySelectorAll("[data-i18n-html]").forEach(el=>{el.innerHTML=t(el.dataset.i18nHtml)});document.querySelectorAll("[data-toggle-password]").forEach(button=>button.setAttribute("aria-label",t(button.getAttribute("aria-pressed")==="true"?"hidePassword":"showPassword")));render()}
function render(){
 const isCode=flow==="otp"||flow==="verify"||flow==="recovery"||flow==="telegram-verify";
 const show=(id,value)=>{const el=$(id);if(el)el.style.display=value};
 const toggle=(id,cls,on)=>{const el=$(id);if(el)el.classList.toggle(cls,on)};
 toggle("passwordTab","active",mode==="password");toggle("otpTab","active",mode==="otp");
 show("passwordTab",flow==="login"?"":"none");show("otpTab",flow==="login"?"":"none");show("providers",flow==="login"?"":"none");show("providerDivider",flow==="login"?"":"none");
 show("nameField",flow==="register"?"block":"none");show("phoneField",flow==="register"?"block":"none");show("confirmPasswordField",flow==="register"?"block":"none");
 show("passwordField",(flow==="login"&&mode==="password")||flow==="register"||flow==="recovery"?"block":"none");
 show("codeField",isCode&&codeSent?"block":"none");show("options",flow==="login"&&mode==="password"?"flex":"none");
 const password=$("password");if(password){password.required=(flow==="login"&&mode==="password")||flow==="register"||flow==="recovery";password.autocomplete=flow==="recovery"?"new-password":flow==="register"?"new-password":"current-password";password.placeholder=flow==="login"?"••••••••":t("passRequired")}
 const confirm=$("confirmPassword");if(confirm)confirm.required=flow==="register";const fullName=$("fullName"),phone=$("phone");if(fullName)fullName.required=flow==="register";if(phone)phone.required=flow==="register";
 setText("submit",flow==="telegram-email"?t("telegramContinue"):flow==="telegram-verify"?t("telegramVerify"):flow==="register"?t("register"):flow==="verify"?t("verify"):flow==="recovery"?t("recover"):mode==="otp"?t("send"):t("signin"));
 setText("welcome",flow==="telegram-email"||flow==="telegram-verify"?t("telegramEmailTitle"):flow==="register"?t("registerMode"):flow==="recovery"?t("recoveryMode"):t("welcome"));
 setText("subtitle",flow==="telegram-email"||flow==="telegram-verify"?t("telegramEmailIntro"):flow==="register"||flow==="recovery"?t("subtitle"):"Sign in to continue to EventHub");
 setText("register",flow==="telegram-email"||flow==="telegram-verify"?t("useEmailLogin"):flow==="login"?t("create"):t("signin"));show("register",flow==="login"||flow==="telegram-email"||flow==="telegram-verify"?"":"none");show("forgot",flow==="login"?"":"none");const emailInput=$("email");if(emailInput)emailInput.readOnly=flow==="telegram-verify";setText("codeLabel",flow==="telegram-verify"?t("telegramEmailCode"):t("codeLabel"));clearMessage()
}
async function api(path,payload){const r=await fetch(path,{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});let d={};try{d=await r.json()}catch{}if(!r.ok||!d.ok){const error=new Error(d.message||t("generic"));error.code=d.code||"";error.status=r.status;throw error}return d}
function validEmail(){const e=$("email").value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){message(t("invalid"));return false}return true}
$("lang").addEventListener("change",e=>setLang(e.target.value));
$("passwordTab").onclick=()=>{flow="login";mode="password";codeSent=false;render()};
$("otpTab").onclick=()=>{flow="login";mode="otp";codeSent=false;render()};
$("authForm").addEventListener("submit",async e=>{e.preventDefault();if(!validEmail())return;const email=$("email").value.trim().toLowerCase(),password=$("password").value,code=$("code").value.trim();$("submit").disabled=true;
try{
if(flow==="telegram-email"){const pendingToken=sessionStorage.getItem("eh_telegram_pending")||"";if(!pendingToken)throw new Error(t("telegramExpired"));await api("/auth/oauth/telegram/email",{pendingToken,email});flow="telegram-verify";codeSent=true;render();message(t("checkMail"),true)}
else if(flow==="telegram-verify"){const pendingToken=sessionStorage.getItem("eh_telegram_pending")||"";if(!pendingToken)throw new Error(t("telegramExpired"));await api("/auth/oauth/telegram/verify",{pendingToken,email,code});sessionStorage.removeItem("eh_telegram_pending");location.assign("/")}
else if(flow==="register"){const fullName=$("fullName").value.trim(),phone=$("phone").value.trim(),confirmPassword=$("confirmPassword").value;if(fullName.length<2)throw new Error(t("nameRequired"));if(!phone)throw new Error(t("phoneInvalid"));if(password.length<8)throw new Error(t("passRequired"));if(password!==confirmPassword)throw new Error(t("passwordMismatch"));await api("/auth/register",{email,password,confirmPassword,fullName,phone});flow="verify";codeSent=true;message(t("created"),true);render();message(t("created"),true)}
else if(flow==="verify"){await api("/auth/verify-email",{email,code});flow="login";mode="password";codeSent=false;render();message(t("verified"),true)}
else if(flow==="recovery"){if(!codeSent){await api("/auth/recovery/request",{email});codeSent=true;render();message(t("checkMail"),true)}else{if(password.length<8)throw new Error(t("passRequired"));await api("/auth/recovery/complete",{email,code,password});flow="login";mode="password";codeSent=false;render();message(t("reset"),true)}}
else if(mode==="otp"){if(!codeSent){await api("/auth/otp/request",{email});codeSent=true;render();message(t("checkMail"),true)}else{await api("/auth/otp/verify",{email,code,remember:$("remember").checked});location.assign("/")}}
else{await api("/auth/login",{email,password,remember:$("remember").checked});location.assign("/")}
}catch(err){if(err.code==="EMAIL_EXISTS"){message(t("telegramEmailExists"))}else{message(err.message||t("generic"))}}finally{$("submit").disabled=false}});
$("register").onclick=()=>{if(flow==="telegram-email"||flow==="telegram-verify"){sessionStorage.removeItem("eh_telegram_pending");flow="login"}else{flow=flow==="login"?"register":"login"}mode="password";codeSent=false;render()};
document.querySelectorAll("[data-toggle-password]").forEach(button=>button.addEventListener("click",()=>{const input=$(button.dataset.togglePassword);if(!input)return;const visible=input.type==="password";input.type=visible?"text":"password";button.setAttribute("aria-pressed",String(visible));button.setAttribute("aria-label",t(visible?"hidePassword":"showPassword"));}));
$("forgot").onclick=()=>{flow="recovery";mode="password";codeSent=false;render()};
document.querySelectorAll("[data-provider]").forEach(b=>b.onclick=()=>{message(t("provider"),true);location.assign("/auth/oauth/"+encodeURIComponent(b.dataset.provider)+"/start")});
const telegramPending=new URLSearchParams(location.search).get("telegram_pending")||sessionStorage.getItem("eh_telegram_pending");if(telegramPending){sessionStorage.setItem("eh_telegram_pending",telegramPending);history.replaceState({},document.title,location.pathname+location.hash);flow="telegram-email";mode="password";codeSent=false;render();message(t("telegramEmailIntro"),true)}
const oauthErrors={cancelled:"oauthCancelled",link_required:"oauthLink",email:"oauthEmail",provider:"oauthProvider",not_configured:"oauthSetup",state:"oauthProvider",profile:"oauthProvider",inactive:"oauthProvider",temporary:"oauthProvider"};const oauthError=new URLSearchParams(location.search).get("oauth_error");if(oauthError&&oauthErrors[oauthError]){message(t(oauthErrors[oauthError]));history.replaceState({},document.title,location.pathname+location.hash)}
setLang(lang);
</script></body></html>`;
