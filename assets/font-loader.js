const link=document.getElementById("eventhub-google-fonts");
if(link){
  const enable=()=>{link.media="all";};
  if(link.sheet)enable();
  else link.addEventListener("load",enable,{once:true});
}

// Playfair Display is used mainly in decorative and below-the-fold content.
// Keep the two interface fonts on the critical path and fetch the serif family
// only after the page has loaded, without delaying the first render.
let secondaryFontRequested=false;
function loadSecondaryFont(){
  if(secondaryFontRequested)return;
  secondaryFontRequested=true;
  const secondary=document.createElement("link");
  secondary.rel="stylesheet";
  secondary.href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&display=swap";
  secondary.media="print";
  secondary.addEventListener("load",()=>{secondary.media="all";},{once:true});
  document.head.appendChild(secondary);
}
function scheduleSecondaryFont(){
  if("requestIdleCallback" in window){
    window.requestIdleCallback(loadSecondaryFont,{timeout:5000});
  }else{
    window.setTimeout(loadSecondaryFont,1500);
  }
}
if(document.readyState==="complete")scheduleSecondaryFont();
else window.addEventListener("load",scheduleSecondaryFont,{once:true});
