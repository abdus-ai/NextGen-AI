const $=s=>document.querySelector(s);const side=$("#sidebar"),scrim=$("#scrim");function sideOpen(v){side?.classList.toggle("open",v);scrim?.classList.toggle("visible",v)}$("#open")?.addEventListener("click",()=>sideOpen(true));$("#androidMenu")?.addEventListener("click",()=>{if(side){side.style.display="flex";side.classList.add("open");scrim.style.display="block";scrim.classList.add("visible")}});$("#collapse")?.addEventListener("click",()=>sideOpen(false));scrim?.addEventListener("click",()=>sideOpen(false));$("#androidAttach")?.addEventListener("click",()=>$("#files").click());$("#attach")?.addEventListener("click",()=>$("#files").click());$("#attach2")?.addEventListener("click",()=>$("#files").click());$("#new")?.addEventListener("click",()=>{sideOpen(false);$("#home").classList.remove("hidden");$("#conversation").classList.add("hidden");$("#prompt")?.focus()});$("#profile")?.addEventListener("click",()=>$("#accountMenu")?.classList.toggle("hidden"));$("#theme")?.addEventListener("click",()=>document.documentElement.dataset.theme=document.documentElement.dataset.theme==="light"?"dark":"light");function autosize(t){if(!t)return;t.addEventListener("input",()=>{t.style.height="auto";t.style.height=Math.min(t.scrollHeight,180)+"px"})}autosize($("#prompt"));autosize($("#prompt2"));document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>{const p=$("#prompt");if(p){p.value=b.dataset.prompt;p.focus()}}));$("#search")?.addEventListener("click",()=>{const q=prompt("Search your chats");if(q)alert("Chat search will be connected to your account history in a later update.")});$("#form")?.addEventListener("submit",e=>{e.preventDefault();const p=$("#prompt");if(!p?.value.trim())return;$("#home").classList.add("hidden");$("#conversation").classList.remove("hidden");const m=document.createElement("div");m.className="user-message";m.textContent=p.value;$("#messages").append(m);p.value="";p.style.height="";$("#prompt2")?.focus()});$("#form2")?.addEventListener("submit",e=>{e.preventDefault();const p=$("#prompt2");if(!p?.value.trim())return;const m=document.createElement("div");m.className="user-message";m.textContent=p.value;$("#messages").append(m);p.value="";p.style.height=""});$("#androidForm")?.addEventListener("submit",e=>e.preventDefault());
const toolsMenu=$("#toolsMenu"),moreNav=$("#moreNav"),moreTop=$("#more");
function toggleToolsMenu(anchor){if(!toolsMenu)return;const opening=toolsMenu.classList.contains("hidden");toolsMenu.classList.toggle("hidden",!opening);moreNav?.setAttribute("aria-expanded",String(opening));if(opening&&anchor){const r=anchor.getBoundingClientRect();const w=toolsMenu.offsetWidth||182;let left=r.right+6;if(left+w>window.innerWidth-8)left=r.left-w-6;left=Math.max(8,Math.min(left,window.innerWidth-w-8));const top=Math.max(8,Math.min(r.top-4,window.innerHeight-toolsMenu.offsetHeight-8));toolsMenu.style.left=left+"px";toolsMenu.style.top=top+"px";}}
moreNav?.addEventListener("click",()=>toggleToolsMenu(moreNav));
moreTop?.addEventListener("click",()=>toggleToolsMenu(moreTop));
document.addEventListener("click",e=>{if(toolsMenu&&!toolsMenu.classList.contains("hidden")&&!toolsMenu.contains(e.target)&&e.target!==moreNav&&e.target!==moreTop){toolsMenu.classList.add("hidden");moreNav?.setAttribute("aria-expanded","false")}});
document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{const t=$("#toolToast");if(t){t.textContent=b.dataset.tool+" is listed here; its page/action is not connected yet.";t.classList.remove("hidden");}toolsMenu?.classList.add("hidden");moreNav?.setAttribute("aria-expanded","false");}));

/* Android drawer interactions */
const androidDrawer=$("#androidDrawer"),androidDrawerScrim=$("#androidDrawerScrim");
function toggleAndroidDrawer(open){androidDrawer?.classList.toggle("open",open);androidDrawerScrim?.classList.toggle("visible",open)}
$("#androidMenu")?.addEventListener("click",()=>toggleAndroidDrawer(true));
androidDrawerScrim?.addEventListener("click",()=>toggleAndroidDrawer(false));
$("#androidDrawerSearch")?.addEventListener("click",()=>{toggleAndroidDrawer(false);const q=prompt("Search your chats");if(q)alert("Chat search will be connected to your account history in a later update.")});
$("#androidSearch")?.addEventListener("click",()=>{const q=prompt("Search your chats");if(q)alert("Chat search will be connected to your account history in a later update.")});
$("#androidNewChat")?.addEventListener("click",()=>toggleAndroidDrawer(false));
$("#androidProfile")?.addEventListener("click",()=>toggleAndroidDrawer(false));


/* Chat title dropdown: rename is active; other actions remain safely staged. */
const chatTitleMenu=$("#chatTitleMenu"),chatTitleButton=$("#chatTitleButton"),androidTitleButton=$("#androidChatTitleButton");
let activeChatTitle="New chat";
function setChatTitle(value){activeChatTitle=value||"New chat";$("#chatTitleText").textContent=activeChatTitle;$("#androidChatTitleText").textContent=activeChatTitle;}
function toggleChatTitleMenu(button,open){if(!chatTitleMenu)return;const show=typeof open==="boolean"?open:chatTitleMenu.classList.contains("hidden");chatTitleMenu.classList.toggle("hidden",!show);chatTitleButton?.setAttribute("aria-expanded",String(show));androidTitleButton?.setAttribute("aria-expanded",String(show));if(show&&button){const r=button.getBoundingClientRect();chatTitleMenu.style.left=Math.max(8,Math.min(r.left,window.innerWidth-190))+"px";chatTitleMenu.style.top=(r.bottom+6)+"px";}}
chatTitleButton?.addEventListener("click",()=>toggleChatTitleMenu(chatTitleButton));
androidTitleButton?.addEventListener("click",()=>toggleChatTitleMenu(androidTitleButton));
document.addEventListener("click",e=>{if(chatTitleMenu&&!chatTitleMenu.classList.contains("hidden")&&!chatTitleMenu.contains(e.target)&&e.target!==chatTitleButton&&e.target!==androidTitleButton)toggleChatTitleMenu(null,false);});
chatTitleMenu?.querySelectorAll("[data-chat-action]").forEach(item=>item.addEventListener("click",()=>{
 const action=item.dataset.chatAction;
 if(action==="rename"){const next=prompt("Rename this chat",activeChatTitle);if(next?.trim())setChatTitle(next.trim());}
 else if(action==="delete"){if(confirm("Delete this chat from the current view?")){setChatTitle("New chat");$("#messages")?.replaceChildren();$("#conversation")?.classList.add("hidden");$("#home")?.classList.remove("hidden");}}
 else {const toast=$("#toolToast");if(toast){toast.textContent=action==="share"?"Chat sharing is not connected yet.":"Chat archiving is not connected yet.";toast.classList.remove("hidden");}}
 toggleChatTitleMenu(null,false);
}));
