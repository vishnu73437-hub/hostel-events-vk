// Let the browser paint the localized public shell before downloading and
// parsing the full application bundle. The main script remains classic because
// the existing app exposes shared globals used by the PWA and scanner modules.
function loadHostel5App(){
  const script=document.createElement("script");
  script.src="/assets/hostel5.js?v=20261226-5";
  script.async=true;
  script.addEventListener("error",()=>{
    document.documentElement.setAttribute("data-app-load-failed","true");
  },{once:true});
  document.body.appendChild(script);
}
if(document.visibilityState==="hidden"){
  loadHostel5App();
}else{
  requestAnimationFrame(()=>requestAnimationFrame(loadHostel5App));
}
