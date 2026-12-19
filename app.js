const $=s=>document.querySelector(s);const side=$("#sidebar"),scrim=$("#scrim");function sideOpen(v){side?.classList.toggle("open",v);scrim?.classList.toggle("visible",v)}$("#open")?.addEventListener("click",()=>sideOpen(true));$("#collapse")?.addEventListener("click",()=>sideOpen(false));scrim?.addEventListener("click",()=>sideOpen(false));$("#androidAttach")?.addEventListener("click",()=>$("#files").click());$("#attach")?.addEventListener("click",()=>$("#files").click());$("#attach2")?.addEventListener("click",()=>$("#files").click());$("#new")?.addEventListener("click",()=>{sideOpen(false);$("#home").classList.remove("hidden");$("#conversation").classList.add("hidden");$("#prompt")?.focus()});$("#profile")?.addEventListener("click",()=>$("#accountMenu")?.classList.toggle("hidden"));$("#accountMenu")?.addEventListener("click",e=>{const b=e.target.closest("[data-account-action]");if(!b)return;const action=b.dataset.accountAction;const messages={upgrade:"Upgrade plan page is not connected yet.",personalization:"Personalization settings are not connected yet.",profile:"Profile page is not connected yet.",settings:"Settings page is not connected yet.",help:"Help center is not connected yet.",signout:"Sign out is not connected to authentication yet."};const toast=$("#toolToast");if(toast){toast.textContent=messages[action]||"This option is not connected yet.";toast.classList.remove("hidden");}$("#accountMenu")?.classList.add("hidden");});$("#theme")?.addEventListener("click",()=>document.documentElement.dataset.theme=document.documentElement.dataset.theme==="light"?"dark":"light");function autosize(t){if(!t)return;t.addEventListener("input",()=>{t.style.height="auto";t.style.height=Math.min(t.scrollHeight,180)+"px"})}autosize($("#prompt"));autosize($("#prompt2"));document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>{const p=$("#prompt");if(p){p.value=b.dataset.prompt;p.focus()}}));$("#search")?.addEventListener("click",()=>{const q=prompt("Search your chats");if(q)alert("Chat search will be connected to your account history in a later update.")});$("#form")?.addEventListener("submit",e=>{e.preventDefault();const p=$("#prompt");if(!p?.value.trim())return;$("#home").classList.add("hidden");$("#conversation").classList.remove("hidden");const m=document.createElement("div");m.className="user-message";m.textContent=p.value;$("#messages").append(m);p.value="";p.style.height="";$("#prompt2")?.focus()});$("#form2")?.addEventListener("submit",e=>{e.preventDefault();const p=$("#prompt2");if(!p?.value.trim())return;const m=document.createElement("div");m.className="user-message";m.textContent=p.value;$("#messages").append(m);p.value="";p.style.height=""});/* Phase 2 / Step 1: Android conversation screen and user messages. */
function androidConversation(){
 let panel=$("#androidConversation");
 if(!panel){
  panel=document.createElement("section");
  panel.id="androidConversation";
  panel.className="android-conversation hidden";
  panel.setAttribute("aria-label","Chat conversation");
  panel.setAttribute("aria-live","polite");
  const bottom=$(".android-home .android-bottom");
  bottom?.parentNode?.insertBefore(panel,bottom);
 }
 return panel;
}
function addAndroidUserMessage(value){
 const panel=androidConversation();
 if(!panel)return;
 const bubble=document.createElement("div");
 bubble.className="android-user-message";
 bubble.textContent=value;
 panel.append(bubble);
 panel.classList.remove("hidden");
 $(".android-home")?.classList.add("android-conversation-active");
 panel.scrollTop=panel.scrollHeight;
}
$("#androidForm")?.addEventListener("submit",e=>{
 e.preventDefault();
 const input=$("#androidPrompt");
 const value=input?.value.trim();
 if(!value)return;
 addAndroidUserMessage(value);
 input.value="";
 input.blur();
});
$("#androidNewChat")?.addEventListener("click",()=>{
 const panel=$("#androidConversation");
 panel?.replaceChildren();
 panel?.classList.add("hidden");
 $(".android-home")?.classList.remove("android-conversation-active");
 const promptInput=$("#androidPrompt"); if(promptInput) promptInput.value="";
 toggleAndroidDrawer(false);
});
const toolsMenu=$("#toolsMenu"),moreNav=$("#moreNav"),moreTop=$("#more");
function toggleToolsMenu(anchor){if(!toolsMenu)return;const opening=toolsMenu.classList.contains("hidden");toolsMenu.classList.toggle("hidden",!opening);moreNav?.setAttribute("aria-expanded",String(opening));if(opening&&anchor){const r=anchor.getBoundingClientRect();const w=toolsMenu.offsetWidth||220;const left=anchor===moreTop?Math.max(8,r.left-w-3):Math.max(8,Math.min(r.right+3,window.innerWidth-w-8));const top=Math.max(8,Math.min(r.top,window.innerHeight-toolsMenu.offsetHeight-8));toolsMenu.style.left=left+"px";toolsMenu.style.top=top+"px";}}
moreNav?.addEventListener("click",()=>toggleToolsMenu(moreNav));
moreTop?.addEventListener("click",()=>toggleToolsMenu(moreTop));
document.addEventListener("click",e=>{const target=e.target;const insideAndroidMore=target instanceof Element&&!!target.closest("#androidMore");const insideDesktopMore=target instanceof Element&&(!!target.closest("#moreNav")||!!target.closest("#more"));if(toolsMenu&&!toolsMenu.classList.contains("hidden")&&!toolsMenu.contains(target)&&!insideAndroidMore&&!insideDesktopMore){toolsMenu.classList.add("hidden");moreNav?.setAttribute("aria-expanded","false");$("#androidMore")?.setAttribute("aria-expanded","false");}});
document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{const t=$("#toolToast");if(t){t.textContent=b.dataset.tool+" is listed here; its page/action is not connected yet.";t.classList.remove("hidden");}toolsMenu?.classList.add("hidden");moreNav?.setAttribute("aria-expanded","false");}));

/* Android drawer interactions */
const androidHome=$(".android-home"),androidDrawer=$("#androidDrawer"),androidDrawerScrim=$("#androidDrawerScrim");
function toggleAndroidDrawer(open){
 androidDrawer?.classList.toggle("open",open);
 androidDrawerScrim?.classList.toggle("visible",open);
 androidHome?.classList.toggle("drawer-open",open);
  document.body.classList.toggle("android-drawer-open",open);
 try{if(open)sessionStorage.setItem("nextgenAndroidDrawerOpen","1");else sessionStorage.removeItem("nextgenAndroidDrawerOpen");}catch(e){}
}
try{if(sessionStorage.getItem("nextgenAndroidDrawerOpen")==="1")toggleAndroidDrawer(true);}catch(e){}
$("#androidMenu")?.addEventListener("click",()=>toggleAndroidDrawer(true));
androidDrawerScrim?.addEventListener("click",()=>toggleAndroidDrawer(false));
$("#androidDrawerSearch")?.addEventListener("click",()=>{toggleAndroidDrawer(false);const q=prompt("Search your chats");if(q)alert("Chat search will be connected to your account history in a later update.")});
$("#androidSearch")?.addEventListener("click",()=>{const q=prompt("Search your chats");if(q)alert("Chat search will be connected to your account history in a later update.")});
$("#androidCompose")?.addEventListener("click",()=>{toggleAndroidDrawer(false);$("#home").classList.remove("hidden");$("#conversation").classList.add("hidden");$("#androidPrompt")?.focus();});
$("#androidMore")?.addEventListener("click",e=>{
 e.preventDefault();e.stopPropagation();
 if(!toolsMenu)return;
 const opening=toolsMenu.classList.contains("hidden");
 toolsMenu.classList.toggle("hidden",!opening);
 const btn=$("#androidMore");btn?.setAttribute("aria-expanded",String(opening));
 if(opening){
  toolsMenu.style.position="fixed";toolsMenu.style.left="auto";toolsMenu.style.right="14px";
  toolsMenu.style.top="calc(env(safe-area-inset-top, 0px) + 78px)";
  toolsMenu.style.bottom="auto";toolsMenu.style.zIndex="99999";
 }
});
$("#androidNewChat")?.addEventListener("click",()=>toggleAndroidDrawer(false));
$("#androidProfile")?.addEventListener("click",()=>$("#androidAccountMenu")?.classList.toggle("open"));
$("#androidAccountMenu")?.addEventListener("click",e=>{const b=e.target.closest("[data-android-account-action]");if(!b)return;const action=b.dataset.androidAccountAction;const messages={upgrade:"Upgrade plan page is not connected yet.",personalization:"Personalization settings are not connected yet.",profile:"Profile page is not connected yet.",settings:"Settings page is not connected yet.",help:"Help center is not connected yet.",signout:"Sign out is not connected to authentication yet."};const toast=$("#toolToast");if(toast){toast.textContent=messages[action]||"This option is not connected yet.";toast.classList.remove("hidden");}$("#androidAccountMenu")?.classList.remove("open");toggleAndroidDrawer(false);});


/* Chat title dropdown: rename is active; other actions remain safely staged. */
const chatTitleMenu=$("#chatTitleMenu"),chatTitleButton=$("#chatTitleButton"),androidTitleButton=$("#androidChatTitleButton");
let activeChatTitle="New chat";
function setChatTitle(value){activeChatTitle=value||"New chat";$("#chatTitleText").textContent=activeChatTitle;const androidTitleText=$("#androidChatTitleText");if(androidTitleText)androidTitleText.textContent=activeChatTitle;}
function toggleChatTitleMenu(button,open){if(!chatTitleMenu)return;const show=typeof open==="boolean"?open:chatTitleMenu.classList.contains("hidden");chatTitleMenu.classList.toggle("hidden",!show);chatTitleButton?.setAttribute("aria-expanded",String(show));androidTitleButton?.setAttribute("aria-expanded",String(show));if(show&&button){const r=button.getBoundingClientRect();const w=chatTitleMenu.offsetWidth||242;const left=Math.max(8,Math.min(r.left,window.innerWidth-w-8));const top=Math.max(8,Math.min(r.bottom+1,window.innerHeight-chatTitleMenu.offsetHeight-8));chatTitleMenu.style.left=left+"px";chatTitleMenu.style.top=top+"px";}}
chatTitleButton?.addEventListener("click",()=>toggleChatTitleMenu(chatTitleButton));
androidTitleButton?.addEventListener("click",()=>toggleChatTitleMenu(androidTitleButton));
document.addEventListener("click",e=>{if(chatTitleMenu&&!chatTitleMenu.classList.contains("hidden")&&!chatTitleMenu.contains(e.target)&&e.target!==chatTitleButton&&e.target!==androidTitleButton)toggleChatTitleMenu(null,false);});
chatTitleMenu?.querySelectorAll("[data-chat-action]").forEach(item=>item.addEventListener("click",()=>{
 const action=item.dataset.chatAction;
 if(action==="rename"){const next=prompt("Rename this chat",activeChatTitle);if(next?.trim())setChatTitle(next.trim());}
 else if(action==="copy-link"){const link=window.location.href;const toast=$("#toolToast");const showCopied=()=>{if(toast){toast.textContent="Link copied. This link opens NextGen AI; individual chat sharing is not connected yet.";toast.classList.remove("hidden");}};if(navigator.clipboard?.writeText){navigator.clipboard.writeText(link).then(showCopied).catch(()=>{prompt("Copy this link:",link);});}else{prompt("Copy this link:",link);}}
 else if(action==="delete"){if(confirm("Delete this chat from the current view?")){setChatTitle("New chat");$("#messages")?.replaceChildren();$("#conversation")?.classList.add("hidden");$("#home")?.classList.remove("hidden");}}
 else {const toast=$("#toolToast");if(toast){const messages={share:"Chat sharing is not connected yet.",archive:"Chat archiving is not connected yet.",pin:"Pinning chats is not connected yet.",lock:"Chat lock is not connected yet.",move:"Project organization is not connected yet."};toast.textContent=messages[action]||"This action is not connected yet.";toast.classList.remove("hidden");}}
 toggleChatTitleMenu(null,false);
}));




/* Android pull-to-refresh: available across the app screens without changing the active view. */
(()=>{
 let startY=0,startX=0,tracking=false,refreshing=false;
 const threshold=92;
 const ignored=el=>!!el?.closest("input,textarea,select,button,.android-drawer,.tools-menu,.android-account-menu");
 document.addEventListener("touchstart",e=>{
  if(e.touches.length!==1||ignored(e.target))return;
  const t=e.touches[0];
  startY=t.clientY;startX=t.clientX;
  const root=document.scrollingElement;
  const home=document.querySelector(".android-home");
  tracking=(root?.scrollTop||0)<=0&&(!home||home.scrollTop<=0);
 },{passive:true});
 document.addEventListener("touchmove",e=>{
  if(!tracking||refreshing||e.touches.length!==1)return;
  const t=e.touches[0],dy=t.clientY-startY,dx=t.clientX-startX;
  if(Math.abs(dx)>Math.abs(dy)||dy<0){tracking=false;return;}
  if(dy>threshold){
   tracking=false;refreshing=true;
   try{
    const home=document.querySelector(".android-home");
    sessionStorage.setItem("nextgenLastScreen",document.querySelector("#conversation:not(.hidden)")?"conversation":"home");
    if(home?.classList.contains("drawer-open"))sessionStorage.setItem("nextgenAndroidDrawerOpen","1");
   }catch(err){}
   window.location.reload();
  }
 },{passive:true});
 document.addEventListener("touchend",()=>{tracking=false;},{passive:true});
 document.addEventListener("touchcancel",()=>{tracking=false;},{passive:true});
})();


/* Synchronize Android Home and fixed header with Chrome's visible viewport. */
(()=>{
 const root=document.documentElement;
 let scheduled=false;
 const sync=()=>{
  scheduled=false;
  if(window.innerWidth>700){
   root.style.removeProperty("--android-vv-top");
   root.style.removeProperty("--android-vv-height");
   return;
  }
  const vv=window.visualViewport;
  const top=vv?Math.max(0,vv.offsetTop):0;
  const height=vv?vv.height:window.innerHeight;
  root.style.setProperty("--android-vv-top",top+"px");
  root.style.setProperty("--android-vv-height",Math.max(1,height)+"px");
 };
 const queueSync=()=>{
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(sync);
 };
 sync();
 window.addEventListener("resize",queueSync,{passive:true});
 window.addEventListener("orientationchange",queueSync,{passive:true});
 if(window.visualViewport){
  window.visualViewport.addEventListener("resize",queueSync,{passive:true});
  window.visualViewport.addEventListener("scroll",queueSync,{passive:true});
 }
})();
