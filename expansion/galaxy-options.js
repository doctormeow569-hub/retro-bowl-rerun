/* Add the expansion galaxy treatment to native Options rooms only.
 * Also hosts the Reduce Lag setting (Options row injected by
 * patch-broadcast-settings.mjs): a device-local toggle for low-end
 * tablets/phones that strips the expensive presentation layers the
 * expansion adds -- galaxy/starfield backgrounds, backdrop blur,
 * filters, drop shadows and CSS animations/transitions -- without
 * touching gameplay, saves or the native engine.
 */
(function(root){
 'use strict';
 const body=root.document?.body;
 if(!body)return;
 const KEY='rbr-reduce-lag-v1';
 let reduceLag=false,applied=false;
 try{reduceLag=root.localStorage?.getItem(KEY)==='1';}catch(_){}
 function css(){
  const doc=root.document;
  if(!doc?.head||!doc.createElement||doc.getElementById?.('rbr-reduce-lag-css'))return;
  const st=doc.createElement('style');st.id='rbr-reduce-lag-css';
  st.textContent=[
   'body.rbr-reduce-lag *,body.rbr-reduce-lag *::before,body.rbr-reduce-lag *::after{animation:none!important;transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;box-shadow:none!important;text-shadow:none!important}',
   'body.rbr-reduce-lag #rbu-boot,body.rbr-reduce-lag #rbm,body.rbr-reduce-lag #rbc-home,body.rbr-reduce-lag dialog{background:#0c1029!important}',
   'body.rbr-reduce-lag #rbu-boot::before,body.rbr-reduce-lag #rbu-boot::after,body.rbr-reduce-lag.rbu-options-galaxy::after{display:none!important;content:none!important}',
   'body.rbr-reduce-lag canvas{image-rendering:pixelated!important}'
  ].join('\n');
  doc.head.appendChild(st);
 }
 function apply(){
  if(reduceLag)css();
  if(reduceLag||applied){body.classList.toggle('rbr-reduce-lag',reduceLag);applied=reduceLag;}
  if(reduceLag)body.classList.toggle('rbu-options-galaxy',false);
 }
 function set(on){
  reduceLag=!!on;
  try{root.localStorage?.setItem(KEY,reduceLag?'1':'0');}catch(_){}
  apply();update();
  return reduceLag;
 }
 root.RBUReduceLag={enabled:()=>reduceLag,set,toggle:()=>set(!reduceLag)};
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
  body.classList.toggle('rbu-options-galaxy',!reduceLag&&/^rm_options(?:$|[0-9_])/.test(room));
 }
 apply();
 update();
 const timer=root.setInterval(update,250);
 root.addEventListener('pagehide',()=>root.clearInterval(timer));
})(window);
