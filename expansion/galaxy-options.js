/* Add the expansion galaxy treatment to native Options rooms only. */
(function(root){
 'use strict';
 const body=root.document?.body;
 if(!body)return;
  // Cosmetic polling must not query engine state until the native loading overlay has finished.
 function booting(){
  const boot=root.document?.getElementById?.('rbu-boot');
  if(boot?.id!=='rbu-boot'||boot.hidden||boot.getAttribute?.('aria-hidden')==='true')return false;
  const css=root.getComputedStyle?.(boot);
  return !css||(css.display!=='none'&&css.visibility!=='hidden'&&css.opacity!=='0');
 }

 function update(){
  if(booting()||root.document?.hidden)return;
  let room='';
  try{room=root.room_get_name(root.g_pBuiltIn.get_current_room())||'';}catch(_){}
  body.classList.toggle('rbu-options-galaxy',/^rm_options(?:$|[0-9_])/.test(room));
 }
 update();
 const timer=root.setInterval(update,250);
 root.addEventListener('pagehide',()=>root.clearInterval(timer));
})(window);
