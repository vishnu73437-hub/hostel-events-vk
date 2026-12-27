const link=document.getElementById("eventhub-google-fonts");
if(link){
  const enable=()=>{link.media="all";};
  if(link.sheet)enable();
  else link.addEventListener("load",enable,{once:true});
}
