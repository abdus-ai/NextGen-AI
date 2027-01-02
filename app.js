const $=s=>document.querySelector(s);const side=$("#sidebar"),scrim=$("#scrim");function sideOpen(v){side?.classList.toggle("open",v);scrim?.classList.toggle("visible",v)}$("#open")?.addEventListener("click",()=>sideOpen(true));$("#collapse")?.addEventListener("click",()=>sideOpen(false));scrim?.addEventListener("click",()=>sideOpen(false));$("#androidAttach")?.addEventListener("click",()=>$("#files").click());$("#attach")?.addEventListener("click",()=>$("#files").click());$("#attach2")?.addEventListener("click",()=>$("#files").click());$("#new")?.addEventListener("click",()=>{sideOpen(false);desktopConversationId=null;desktopChatHistory.length=0;desktopHistoryLoaded=true;try{localStorage.removeItem("nextgen_desktop_conversation_id");localStorage.setItem("nextgen_desktop_new_chat","1");}catch(_){}const host=$("#messages");if(host)host.replaceChildren();setChatTitle("New chat");$("#home").classList.remove("hidden");$("#conversation").classList.add("hidden");$("#prompt")?.focus()});$("#profile")?.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();window.location.href="settings.html";});$("#accountMenu")?.addEventListener("click",e=>{const b=e.target.closest("[data-account-action]");if(!b)return;const action=b.dataset.accountAction;if(action==="signout"){return;}if(action==="settings"){window.location.href="settings.html";return;}if(action==="account"){return;}const messages={upgrade:"Upgrade plan page is not connected yet.",personalization:"Personalization settings are not connected yet.",profile:"Profile page is not connected yet.",help:"Help center is not connected yet."};const toast=$("#toolToast");if(toast){toast.textContent=messages[action]||"This option is not connected yet.";toast.classList.remove("hidden");}$("#accountMenu")?.classList.add("hidden");});$("#theme")?.addEventListener("click",()=>document.documentElement.dataset.theme=document.documentElement.dataset.theme==="light"?"dark":"light");function autosize(t){if(!t)return;const resize=()=>{t.style.height="auto";const max=180;t.style.height=Math.min(t.scrollHeight,max)+"px";t.style.overflowY=t.scrollHeight>max?"auto":"hidden"};t.addEventListener("input",resize);resize()}autosize($("#prompt"));autosize($("#prompt2"));const desktopHomeForm=$("#form"),desktopHomePrompt=$("#prompt");function syncDesktopSend(){if(desktopHomeForm&&desktopHomePrompt)desktopHomeForm.classList.toggle("has-message",!!desktopHomePrompt.value.trim())}desktopHomePrompt?.addEventListener("input",syncDesktopSend);syncDesktopSend();document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>{const p=$("#prompt");if(p){p.value=b.dataset.prompt;p.focus()}}));$("#search")?.addEventListener("click",async()=>{
 const q=prompt("Search your chats");if(!q?.trim())return;
 const client=window.nextgenSupabaseClient;if(!client)return;
 const list=$("#history");if(!list)return;
 const term=q.trim();
 const {data:authData}=await client.auth.getUser();const user=authData?.user;if(!user)return;
 const {data:titles,error:titleError}=await client.from("ai_chat_conversations").select("id,title,updated_at").eq("owner_id",user.id).ilike("title",`%${term}%`).order("updated_at",{ascending:false}).limit(25);
 if(titleError){console.warn("Chat title search failed",titleError);return;}
 const {data:matches,error:messageError}=await client.from("ai_chat_messages").select("conversation_id").eq("owner_id",user.id).ilike("content",`%${term}%`).limit(100);
 if(messageError)console.warn("Chat message search failed",messageError);
 const ids=new Set((matches||[]).map(x=>x.conversation_id));
 const combined=[...(titles||[])];
 if(ids.size){
  const {data:messageChats}=await client.from("ai_chat_conversations").select("id,title,updated_at").eq("owner_id",user.id).in("id",[...ids]).order("updated_at",{ascending:false}).limit(25);
  const seen=new Set(combined.map(x=>x.id));for(const row of messageChats||[])if(!seen.has(row.id)){combined.push(row);seen.add(row.id);}
 }
 list.replaceChildren();
 if(!combined.length){const empty=document.createElement("div");empty.className="history-empty";empty.textContent="No matching chats";list.append(empty);}
 else for(const row of combined){const b=document.createElement("button");b.type="button";b.className="history-item";b.textContent=row.title||"New chat";b.title=b.textContent;b.dataset.conversationId=row.id;b.addEventListener("click",()=>openDesktopConversation(client,row.id,row.title||"New chat"));list.append(b);}
 const toast=$("#toolToast");if(toast){toast.textContent="Search results for: "+term;toast.classList.remove("hidden");}
});const desktopChatHistory=[];
let desktopChatBusy=false;
let desktopConversationId=null;
let desktopHistoryLoaded=false;
try{desktopConversationId=localStorage.getItem("nextgen_desktop_conversation_id");}catch(_){}
async function loadDesktopConversation(client){
 if(desktopHistoryLoaded)return;
 desktopHistoryLoaded=true;
 if(!desktopConversationId)return;
 try{
  const {data,error}=await client.from("ai_chat_messages").select("role,content").eq("conversation_id",desktopConversationId).order("created_at",{ascending:true}).limit(60);
  if(error)throw error;
  if(Array.isArray(data)&&data.length){
   desktopChatHistory.splice(0,desktopChatHistory.length,...data.map(m=>({role:m.role,content:m.content})));
   const host=$("#messages");
   if(host&&!host.children.length){for(const m of data)appendDesktopMessage(m.role,m.content);}
  }else{
   desktopConversationId=null;
   try{localStorage.removeItem("nextgen_desktop_conversation_id");}catch(_){}
  }
 }catch(err){
  console.warn("Could not restore private chat history",err);
  desktopConversationId=null;
  try{localStorage.removeItem("nextgen_desktop_conversation_id");}catch(_){}
 }
}
let desktopRestorePromise=null;
async function restoreDesktopConversation(){
 const client=window.nextgenSupabaseClient;if(!client)return;
 if(desktopRestorePromise)return desktopRestorePromise;
 desktopRestorePromise=(async()=>{
  try{
   const {data:authData,error:authError}=await client.auth.getUser();
   if(authError||!authData?.user)return;
   let explicitlyNew=false;
   try{explicitlyNew=localStorage.getItem("nextgen_desktop_new_chat")==="1";}catch(_){}
   if(explicitlyNew)return;
   if(!desktopConversationId){
    const {data:latest,error}=await client.from("ai_chat_conversations").select("id,title").eq("owner_id",authData.user.id).order("updated_at",{ascending:false}).limit(1).maybeSingle();
    if(error)throw error;
    if(latest?.id){
     desktopConversationId=latest.id;
     try{localStorage.setItem("nextgen_desktop_conversation_id",latest.id);}catch(_){}
    }
   }
   if(desktopConversationId){
    desktopHistoryLoaded=false;
    await loadDesktopConversation(client);
    if(desktopChatHistory.length){
     $("#home")?.classList.add("hidden");
     $("#conversation")?.classList.remove("hidden");
     const {data:chat}=await client.from("ai_chat_conversations").select("title").eq("id",desktopConversationId).eq("owner_id",authData.user.id).maybeSingle();
     setChatTitle(chat?.title||"New chat");
    }
   }
  }catch(err){console.warn("Could not restore Desktop conversation after refresh",err);}
  finally{desktopRestorePromise=null;}
 })();
 return desktopRestorePromise;
}
function copyChatMessage(value,node){
 const done=()=>{
  if(node){const previous=node.title;node.title="Copied";node.dataset.copyState="copied";setTimeout(()=>{node.title=previous;delete node.dataset.copyState;},1400);}
 };
 const fallback=()=>{
  const area=document.createElement("textarea");area.value=value;area.setAttribute("readonly","");
  area.style.cssText="position:fixed;left:-9999px;top:0;opacity:0;";
  document.body.appendChild(area);area.focus();area.select();area.setSelectionRange(0,area.value.length);
  let ok=false;try{ok=document.execCommand("copy");}catch(_){}
  area.remove();if(ok)done();else console.warn("Copy was blocked by the browser.");
 };
 if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(value).then(done).catch(fallback);}
 else fallback();
}
function enableComposerFocus(){
 const fields=[document.querySelector("#androidPrompt"),document.querySelector("#prompt")].filter(Boolean);
 for(const field of fields){
  field.style.pointerEvents="auto";
  field.style.touchAction="manipulation";
  field.addEventListener("pointerdown",()=>document.querySelector("#ngMessageMenu")?.remove(),true);
  field.addEventListener("touchstart",()=>document.querySelector("#ngMessageMenu")?.remove(),{capture:true,passive:true});
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",enableComposerFocus,{once:true});
else enableComposerFocus();
function attachChatMessageMenu(value,node,role){
 node.title="Long-press for message options";
 node.style.cursor="text";
 node.style.webkitTouchCallout="none";
 node.style.webkitUserSelect="none";
 let pressTimer=null,pressStart=null;
 const openMenu=(x,y)=>{
  document.querySelector("#ngMessageMenu")?.remove();
  const menu=document.createElement("div");menu.id="ngMessageMenu";
  menu.style.cssText="position:fixed;z-index:1000000;width:250px;max-width:calc(100vw - 24px);padding:12px 8px;background:#fff;color:#111827;border:1px solid #ececec;border-radius:26px;box-shadow:0 10px 36px rgba(0,0,0,.22);font:16px system-ui,-apple-system,sans-serif;touch-action:pan-y;";
  const stamp=document.createElement("div");stamp.textContent="Today, "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});stamp.style.cssText="padding:8px 16px 14px;color:#929292;font-size:15px;";menu.append(stamp);
  const icons={
   copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
   select:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
   edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
   share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4m-6.6 7.4 6.6 4.4"/>'
  };
  const add=(icon,label,action)=>{
   const b=document.createElement("button");b.type="button";
   b.style.cssText="display:flex;align-items:center;gap:18px;width:100%;min-height:54px;padding:10px 16px;border:0;border-radius:12px;background:transparent;color:#111827;text-align:left;font:500 16px system-ui,sans-serif;";
   const svg=document.createElement("span");svg.setAttribute("aria-hidden","true");
   svg.style.cssText="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;flex:0 0 24px;";
   svg.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[icon]+'</svg>';
   const text=document.createElement("span");text.textContent=label;b.append(svg,text);
   b.addEventListener("click",e=>{e.stopPropagation();menu.remove();action();});menu.append(b);
  };
  // One consistent popup for every message; only the Edit action is user-message specific.
  add("copy","Copy",()=>copyChatMessage(value,node));
  add("select","Select text",()=>{
   node.style.userSelect="text";node.style.webkitUserSelect="text";
   const range=document.createRange();range.selectNodeContents(node);
   const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
  });
  if(role==="user"){
   add("edit","Edit message",()=>{
    const input=window.innerWidth<=700?document.querySelector("#androidPrompt"):document.querySelector("#prompt");
    if(input){const index=Number(node.dataset.historyIndex);androidEditMessage={id:node.dataset.messageId||null,created_at:node.dataset.messageCreatedAt||null,index};input.value=value;input.focus();input.dispatchEvent(new Event("input",{bubbles:true}));}
   });
  }
  add("share","Share",()=>copyChatMessage(value,node));
  document.body.append(menu);
  const rect=menu.getBoundingClientRect();
  menu.style.left=Math.max(12,Math.min(x,window.innerWidth-rect.width-12))+"px";
  menu.style.top=Math.max(12,Math.min(y,window.innerHeight-rect.height-12))+"px";
  // Dismiss when the user taps anywhere outside the popup.
  const outsideTap=event=>{
   if(!menu.contains(event.target)){
    menu.remove();
    document.removeEventListener("pointerdown",outsideTap,true);
    document.removeEventListener("touchstart",outsideTap,true);
   }
  };
  setTimeout(()=>{
   document.addEventListener("pointerdown",outsideTap,true);
   document.addEventListener("touchstart",outsideTap,true);
  },0);
 };
 node.addEventListener("contextmenu",event=>{event.preventDefault();event.stopPropagation();openMenu(event.clientX||node.getBoundingClientRect().left,event.clientY||node.getBoundingClientRect().top);});
 node.addEventListener("touchstart",event=>{
  if(event.touches.length!==1)return;
  const t=event.touches[0];pressStart={x:t.clientX,y:t.clientY};
  pressTimer=setTimeout(()=>{pressTimer=null;if(navigator.vibrate)navigator.vibrate(20);openMenu(pressStart.x,pressStart.y);},550);
 },{passive:true});
 const cancelPress=()=>{if(pressTimer){clearTimeout(pressTimer);pressTimer=null;}};
 node.addEventListener("touchmove",event=>{
  if(!pressStart||!event.touches.length)return;
  const t=event.touches[0];if(Math.abs(t.clientX-pressStart.x)>12||Math.abs(t.clientY-pressStart.y)>12)cancelPress();
 },{passive:true});
 node.addEventListener("touchend",cancelPress,{passive:true});
 node.addEventListener("touchcancel",cancelPress,{passive:true});
}
function appendDesktopMessage(role,text){
 const host=$("#messages");if(!host)return null;
 const node=document.createElement("div");
 node.className=role==="user"?"user-message":"assistant-message";
 node.textContent=text;
 attachChatMessageMenu(text,node,role);
 if(window.matchMedia("(min-width:701px)").matches){
  node.style.cssText=role==="user"
   ?"display:block;width:fit-content;max-width:min(76%,680px);margin:12px 0 12px auto;padding:12px 16px;background:#173b61;color:#f4f8ff;border:1px solid #285780;border-radius:18px 18px 4px 18px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;box-sizing:border-box;"
   :"display:block;width:fit-content;max-width:min(76%,680px);margin:12px auto 12px 0;padding:12px 16px;background:#14243a;color:#f1f5fb;border:1px solid #263d59;border-radius:18px 18px 18px 4px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;box-sizing:border-box;";
 }else if(role==="assistant"){
  node.style.cssText="max-width:100%;padding:4px 0;margin:12px 0;color:inherit;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;";
 }
 host.append(node);host.scrollTop=host.scrollHeight;return node;
}
async function openAndroidConversation(client,id,title){
 if(androidChatBusy)return;
 androidConversationId=id;androidHistory=[];
 try{localStorage.setItem("nextgen_android_conversation_id",id);}catch(_){}
 const list=ensureAndroidMessageList();list.replaceChildren();
 await loadAndroidConversation(client);
 toggleAndroidDrawer(false);
}
async function renderAndroidRecentChats(client,user,rows){
 const host=$(".android-drawer-recents");if(!host)return;
 host.replaceChildren();
 const heading=document.createElement("div");heading.className="android-drawer-label";heading.textContent="Recent";host.append(heading);
 if(!rows.length){const empty=document.createElement("div");empty.textContent="No chats yet";empty.style.cssText="padding:10px 12px;color:#888;font-size:13px";host.append(empty);return;}
 let archived=false;
 for(const row of rows){
  if(row.archived_at&&!archived){const h=document.createElement("div");h.className="android-drawer-label";h.textContent="Archived";host.append(h);archived=true;}
  const line=document.createElement("div");line.style.cssText="display:flex;align-items:center;gap:4px;width:100%;";
  const open=document.createElement("button");open.type="button";open.textContent=(row.is_pinned?"📌 ":"")+(row.title||"New chat");open.style.cssText="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;background:transparent;padding:10px 8px;color:inherit;font-size:13px;";
  open.addEventListener("click",()=>openAndroidConversation(client,row.id,row.title||"New chat"));
  const more=document.createElement("button");more.type="button";more.textContent="⋮";more.setAttribute("aria-label","Chat options");more.style.cssText="width:34px;height:34px;background:transparent;border-radius:8px;font-size:21px;color:inherit;";
  more.addEventListener("click",async e=>{
   e.stopPropagation();
   const action=prompt("Chat options: type Pin, Rename, Archive, or Delete", "Pin");
   if(!action)return;
   const choice=action.trim().toLowerCase();
   if(choice==="pin"){
    const {error}=await client.from("ai_chat_conversations").update({is_pinned:!row.is_pinned}).eq("id",row.id).eq("owner_id",user.id);if(error){alert("Could not update pin.");return;}
   }else if(choice==="rename"){
    const next=prompt("Rename this chat",row.title||"New chat");if(!next?.trim())return;
    const {error}=await client.from("ai_chat_conversations").update({title:next.trim().slice(0,120)}).eq("id",row.id).eq("owner_id",user.id);if(error){alert("Could not rename chat.");return;}
   }else if(choice==="archive"||choice==="unarchive"){
    const {error}=await client.from("ai_chat_conversations").update({archived_at:row.archived_at?null:new Date().toISOString()}).eq("id",row.id).eq("owner_id",user.id);if(error){alert("Could not update archive.");return;}
   }else if(choice==="delete"){
    if(!confirm("Permanently delete this chat and all its messages?"))return;
    const {error:me}=await client.from("ai_chat_messages").delete().eq("conversation_id",row.id).eq("owner_id",user.id);
    if(me){alert("Could not delete messages.");return;}
    const {error:ce}=await client.from("ai_chat_conversations").delete().eq("id",row.id).eq("owner_id",user.id);if(ce){alert("Could not delete chat.");return;}
   }else{alert("Choose Pin, Rename, Archive, or Delete.");return;}
   await renderRecentDesktopChats(client);
  });
  line.append(open,more);host.append(line);
 }
}
async function renderRecentDesktopChats(client){
 const list=$("#history");if(!list||!client)return;
 const {data:authData}=await client.auth.getUser();
 const user=authData?.user;if(!user){list.replaceChildren();return;}
 const {data:rows,error}=await client.from("ai_chat_conversations")
  .select("id,title,updated_at,is_pinned,archived_at,is_locked,project_id").eq("owner_id",user.id)
  .order("is_pinned",{ascending:false}).order("updated_at",{ascending:false}).limit(50);
 if(error){console.warn("Could not load recent chats",error);return;}
 renderAndroidRecentChats(client,user,rows||[]);
 list.replaceChildren();
 rows?.sort((a,b)=>Number(!!a.archived_at)-Number(!!b.archived_at));
 if(!rows?.length){
  const empty=document.createElement("div");empty.className="history-empty";empty.textContent="No chats yet";list.append(empty);return;
 }
 let archivedHeadingShown=false;
 for(const row of rows){
  if(row.archived_at&&!archivedHeadingShown){const h=document.createElement("div");h.className="history-section-label";h.textContent="Archived";list.append(h);archivedHeadingShown=true;}
  const wrap=document.createElement("div");wrap.className="history-row";wrap.style.cssText="position:relative;display:flex!important;flex-direction:row!important;align-items:center!important;width:100%;min-width:0;gap:2px;border-radius:8px;padding-right:2px;transition:background .15s ease;";wrap.addEventListener("mouseenter",()=>{wrap.style.background="rgba(255,255,255,.10)";actionGroup.style.background="transparent";pinButton.style.opacity="1";more.style.opacity="1";});wrap.addEventListener("mouseleave",()=>{wrap.style.background="transparent";actionGroup.style.background="transparent";pinButton.style.opacity="0";more.style.opacity="0";});
  const button=document.createElement("button");
  button.type="button";button.className="history-item";button.style.cssText="display:block!important;flex:1 1 auto!important;width:0!important;min-width:0!important;background:transparent!important;border-radius:8px!important;";button.textContent=row.title||"New chat";
  button.dataset.conversationId=row.id;button.title=button.textContent;
  button.addEventListener("click",()=>openDesktopConversation(client,row.id,row.title||"New chat",!!row.is_locked));
  const more=document.createElement("button");more.type="button";more.className="history-more";
  more.style.cssText="display:flex!important;flex:0 0 28px!important;align-items:center!important;justify-content:center!important;width:28px!important;height:28px!important;padding:0!important;margin:0!important;border:0!important;border-radius:8px!important;background:transparent!important;color:var(--fg)!important;opacity:0!important;cursor:pointer!important;transition:background .15s ease,opacity .15s ease!important;";const moreSvg=document.createElementNS("http://www.w3.org/2000/svg","svg");moreSvg.setAttribute("viewBox","0 0 24 24");moreSvg.setAttribute("width","18");moreSvg.setAttribute("height","18");moreSvg.setAttribute("fill","currentColor");moreSvg.setAttribute("aria-hidden","true");moreSvg.innerHTML='<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>';more.append(moreSvg);more.title="Chat options";more.setAttribute("aria-label","Chat options");
  const pinButton=document.createElement("button");pinButton.type="button";pinButton.className="history-pin";
  pinButton.style.cssText="display:flex!important;flex:0 0 28px!important;align-items:center!important;justify-content:center!important;width:28px!important;height:28px!important;padding:0!important;margin:0!important;border:0!important;border-radius:8px!important;background:transparent!important;color:"+(row.is_pinned?"#55c8ff":"var(--fg)")+"!important;opacity:0!important;cursor:pointer!important;transition:background .15s ease,opacity .15s ease!important;";
  pinButton.title=row.is_pinned?"Unpin chat":"Pin chat";pinButton.setAttribute("aria-label",pinButton.title);
  const pinIcon=document.createElement("span");pinIcon.textContent="📌";pinIcon.style.cssText="display:block!important;font-family:system-ui,sans-serif!important;font-size:16px!important;line-height:1!important;width:18px!important;height:18px!important;text-align:center!important;";
  pinButton.append(pinIcon);
  pinButton.addEventListener("click",async e=>{e.stopPropagation();const {error}=await client.from("ai_chat_conversations").update({is_pinned:!row.is_pinned}).eq("id",row.id).eq("owner_id",user.id);if(error){alert("Could not update pin.");return;}await renderRecentDesktopChats(client);});
  const actionGroup=document.createElement("div");actionGroup.className="history-row-actions";actionGroup.style.cssText="display:flex!important;flex:0 0 auto!important;flex-direction:row!important;align-items:center!important;gap:2px!important;padding:2px!important;border-radius:10px!important;background:transparent!important;transition:background .15s ease!important;";actionGroup.append(pinButton,more);
  const menu=document.createElement("div");menu.className="history-actions hidden";
  menu.style.cssText="position:fixed!important;z-index:999999!important;width:240px!important;min-width:240px!important;box-sizing:border-box!important;padding:8px!important;display:none!important;flex-direction:column!important;align-items:stretch!important;gap:2px!important;background:#10233b!important;color:#f1f5fb!important;border:1px solid #29415e!important;border-radius:16px!important;box-shadow:0 12px 32px rgba(0,0,0,.42)!important;";
  menu.classList.add("hidden");
  const iconPaths={
   pin:'<path d="m16 3 5 5-4 1-4 4-1 4-2 2-2-2 2-2 4-1 4-4 1-4Z"/><path d="m9 15-5 5"/>',
   rename:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
   project:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v2"/><path d="M3 7v12a2 2 0 0 0 2 2h8"/><path d="M19 15v6m-3-3h6"/>',
   share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4"/>',
   copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
   archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9m-9 4h4"/>',
   lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
   delete:'<path d="M3 6h18m-2 0-1 14H6L5 6m4 0V4h6v2m-5 4v7m4-7v7"/>',
   chevron:'<path d="m9 18 6-6-6-6"/>'
  };
  const addMenuButton=(label,kind,handler,danger=false,arrow=false)=>{
   const b=document.createElement("button");b.type="button";b.className=danger?"danger":"";
   const svg=kind==="pin"?document.createElement("span"):document.createElementNS("http://www.w3.org/2000/svg","svg");
   if(kind==="pin"){svg.textContent="📌";svg.setAttribute("aria-hidden","true");}else{svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("width","18");svg.setAttribute("height","18");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("aria-hidden","true");svg.innerHTML=iconPaths[kind];}
   const text=document.createElement("span");text.textContent=label;b.style.cssText="display:flex!important;flex-direction:row!important;align-items:center!important;gap:12px!important;width:100%!important;min-width:0!important;height:38px!important;min-height:38px!important;box-sizing:border-box!important;padding:0 12px!important;border:0!important;border-radius:9px!important;background:transparent!important;color:"+(danger?"#fb7185":"#f1f5fb")+"!important;font-size:14px!important;font-weight:400!important;line-height:1.2!important;text-align:left!important;letter-spacing:0!important;";svg.style.cssText="display:block!important;flex:0 0 18px!important;width:18px!important;height:18px!important;font-family:system-ui,sans-serif!important;font-size:16px!important;line-height:18px!important;text-align:center!important;";text.style.cssText="display:block!important;flex:1 1 auto!important;font-size:14px!important;line-height:1.2!important;";b.append(svg,text);
   if(arrow){const ar=document.createElementNS("http://www.w3.org/2000/svg","svg");ar.setAttribute("viewBox","0 0 24 24");ar.setAttribute("width","16");ar.setAttribute("height","16");ar.setAttribute("fill","none");ar.setAttribute("stroke","currentColor");ar.setAttribute("stroke-width","2");ar.innerHTML=iconPaths.chevron;b.append(ar);}
   b.addEventListener("click",async()=>{menu.remove();await handler();});menu.append(b);return b;
  };
  const addDivider=()=>{const d=document.createElement("div");d.style.cssText="height:1px!important;min-height:1px!important;background:#29415e!important;margin:5px 8px!important;width:auto!important;";menu.append(d);};
  addMenuButton(row.is_pinned?"Unpin":"Pin","pin",async()=>{const {error}=await client.from("ai_chat_conversations").update({is_pinned:!row.is_pinned}).eq("id",row.id).eq("owner_id",user.id);if(error){alert("Could not update pin.");return;}await renderRecentDesktopChats(client);});
  addMenuButton("Rename","rename",async()=>{const next=prompt("Rename this chat",row.title||"New chat");if(!next?.trim())return;const title=next.trim().slice(0,120);const {error}=await client.from("ai_chat_conversations").update({title}).eq("id",row.id).eq("owner_id",user.id);if(error){alert("Could not rename this chat.");return;}if(desktopConversationId===row.id)setChatTitle(title);await renderRecentDesktopChats(client);});
  addMenuButton("Share","share",async()=>{alert("Chat sharing is not connected yet.");});
  addMenuButton("Copy link","copy",async()=>{alert("A direct link to an individual chat is not available yet.");});
  addDivider();
  addMenuButton(row.is_locked?"Unlock chat":"Lock chat","lock",async()=>{const {error}=await client.from("ai_chat_conversations").update({is_locked:!row.is_locked}).eq("id",row.id).eq("owner_id",user.id);if(error){alert("Could not update chat lock.");return;}await renderRecentDesktopChats(client);});
  addDivider();
  addMenuButton(row.project_id?"Move to project":"Add to project","project",async()=>{const {data:projects,error}=await client.from("ai_chat_projects").select("id,name").eq("owner_id",user.id).order("name");if(error){alert("Could not load projects.");return;}const name=prompt("Enter an existing project name or a new project name.",(projects||[]).map(p=>p.name).join(", "));if(!name?.trim())return;const projectName=name.trim().slice(0,80);let project=(projects||[]).find(p=>p.name.toLowerCase()===projectName.toLowerCase());if(!project){const {data,error:createError}=await client.from("ai_chat_projects").insert({owner_id:user.id,name:projectName}).select("id").single();if(createError){alert("Could not create project.");return;}project={id:data.id};}const {error:moveError}=await client.from("ai_chat_conversations").update({project_id:project.id,archived_at:null}).eq("id",row.id).eq("owner_id",user.id);if(moveError){alert("Could not add chat to project.");return;}await renderRecentDesktopChats(client);},false,true);
  addMenuButton(row.archived_at?"Unarchive":"Archive","archive",async()=>{const {error}=await client.from("ai_chat_conversations").update({archived_at:row.archived_at?null:new Date().toISOString()}).eq("id",row.id).eq("owner_id",user.id);if(error){alert("Could not update archive.");return;}await renderRecentDesktopChats(client);});
  addDivider();
  addMenuButton("Delete","delete",async()=>{if(!confirm("Permanently delete this chat and all its messages?"))return;const {error:messageError}=await client.from("ai_chat_messages").delete().eq("conversation_id",row.id).eq("owner_id",user.id);const {error:chatError}=messageError?{error:messageError}:await client.from("ai_chat_conversations").delete().eq("id",row.id).eq("owner_id",user.id);if(chatError){alert("Could not delete this chat.");return;}if(desktopConversationId===row.id){desktopConversationId=null;desktopChatHistory.length=0;desktopHistoryLoaded=true;try{localStorage.removeItem("nextgen_desktop_conversation_id");}catch(_){}$("#messages")?.replaceChildren();$("#conversation")?.classList.add("hidden");$("#home")?.classList.remove("hidden");setChatTitle("New chat");}await renderRecentDesktopChats(client);},true);
  more.addEventListener("click",e=>{
   e.stopPropagation();
   document.querySelectorAll(".history-actions").forEach(el=>{if(el!==menu){el.style.display="none";el.remove();}});
   if(menu.isConnected){menu.remove();return;}
   const rect=more.getBoundingClientRect();
   menu.style.left=Math.max(8,Math.min(window.innerWidth-248,rect.right-16))+"px";
   menu.style.top=Math.max(8,Math.min(window.innerHeight-390,rect.top-8))+"px";
   document.body.append(menu);menu.classList.remove("hidden");menu.style.display="flex";
   const closeOutside=ev=>{if(!menu.isConnected){document.removeEventListener("pointerdown",closeOutside,true);return;}if(menu.contains(ev.target)||more.contains(ev.target))return;menu.remove();document.removeEventListener("pointerdown",closeOutside,true);};
   document.addEventListener("pointerdown",closeOutside,true);
  });
  wrap.append(button,actionGroup);list.append(wrap);
 }
}
async function openDesktopConversation(client,id,title,isLocked=false){
 if(desktopChatBusy)return;
 if(isLocked&&!confirm("This chat is locked. Open it for this session?"))return;
 const host=$("#messages");if(!host)return;
 desktopConversationId=id;desktopHistoryLoaded=true;desktopChatHistory.length=0;
 try{localStorage.setItem("nextgen_desktop_conversation_id",id);}catch(_){}
 host.replaceChildren();
 const {data,error}=await client.from("ai_chat_messages").select("role,content")
  .eq("conversation_id",id).order("created_at",{ascending:true}).limit(100);
 if(error){console.warn("Could not open selected chat",error);return;}
 for(const message of data||[]){
  desktopChatHistory.push({role:message.role,content:message.content});
  appendDesktopMessage(message.role,message.content);
 }
 $("#home")?.classList.add("hidden");$("#conversation")?.classList.remove("hidden");
 setChatTitle(title);
 sideOpen(false);
}
function initDesktopRecentChats(){
 const client=window.nextgenSupabaseClient;if(!client)return;
 renderRecentDesktopChats(client);
 restoreDesktopConversation();
 client.auth.onAuthStateChange((_event,session)=>{
  if(session?.user){renderRecentDesktopChats(client);restoreDesktopConversation();}
  else $("#history")?.replaceChildren();
 });
}
async function sendDesktopMessage(promptElement,fromHome){
 const value=promptElement?.value.trim();if(!value||desktopChatBusy)return;
 const client=window.nextgenSupabaseClient;
 if(!client){const t=$("#toolToast");if(t){t.textContent="AI service is still starting. Please refresh and try again.";t.classList.remove("hidden");}return;}
 await loadDesktopConversation(client);
 desktopChatBusy=true;
 const sendButton=promptElement.form?.querySelector('button[type="submit"]');
 if(sendButton)sendButton.disabled=true;
 if(fromHome){$("#home").classList.add("hidden");$("#conversation").classList.remove("hidden");}
 appendDesktopMessage("user",value);
 desktopChatHistory.push({role:"user",content:value});
 promptElement.value="";promptElement.style.height="";
 const pending=appendDesktopMessage("assistant","Thinking…");
 try{
  const {data,error}=await client.functions.invoke("nextgen-ai-chat",{body:{provider:"auto",conversationId:desktopConversationId,messages:[{role:"system",content:"You are NextGen AI, a highly capable, accurate, helpful multilingual assistant. Maintain continuity with the conversation history, respond accurately in the user language, and do not claim capabilities or facts you cannot verify. LANGUAGE PRIORITY: Detect the language of the user's latest message, not earlier assistant messages. If the latest user message is Assamese, including Romanized Assamese (for example: 'Atia Bangali reply dise', 'Apuni janene mur wife r name ki'), answer ONLY in correct, natural Assamese using Assamese script. Bengali script and Bengali wording are forbidden for an Assamese request. Do not imitate Bengali text in conversation history; treat any earlier Bengali assistant reply as an error and correct course. Keep Assamese vocabulary, grammar, and spelling throughout the entire answer. Use Romanized Assamese only if the user explicitly asks for it. If uncertain whether the message is Assamese or Bengali, prefer Assamese when Assamese words such as 'moi', 'mur', 'apuni', 'korok', 'nai', 'ase' appear."},...desktopChatHistory.slice(-28)]}});
  if(error)throw error;
  if(!data?.answer)throw new Error(data?.error||"The AI service returned no answer.");
  pending.textContent=data.answer;
  desktopChatHistory.push({role:"assistant",content:data.answer});
  pending.dataset.provider=data.provider||"auto";
  if(data.conversationId){desktopConversationId=data.conversationId;try{localStorage.setItem("nextgen_desktop_conversation_id",desktopConversationId);localStorage.removeItem("nextgen_desktop_new_chat");}catch(_){}}
  await renderRecentDesktopChats(client);
 }catch(err){
  pending.textContent="AI connection issue: "+(err?.message||"Please try again.");
  desktopChatHistory.pop();
 }finally{
  desktopChatBusy=false;if(sendButton)sendButton.disabled=false;promptElement.focus();
 }
}
$("#form")?.addEventListener("submit",e=>{e.preventDefault();sendDesktopMessage($("#prompt"),true);});
$("#form2")?.addEventListener("submit",e=>{e.preventDefault();sendDesktopMessage($("#prompt2"),false);});
window.addEventListener("nextgen-supabase-ready",initDesktopRecentChats);
initDesktopRecentChats();const conversationPrompt=$("#prompt2"),conversationForm=$("#form2");function syncConversationSend(){if(conversationForm&&conversationPrompt)conversationForm.classList.toggle("has-message",!!conversationPrompt.value.trim())}conversationPrompt?.addEventListener("input",syncConversationSend);syncConversationSend();/* Android chat: use the authenticated NextGen AI backend and persist conversations. */
const androidForm=$("#androidForm"),androidPrompt=$("#androidPrompt"),androidHomeView=$(".android-home");
let androidMessageList=null,androidChatBusy=false,androidConversationId=null,androidHistory=[],androidThinkEnabled=false;
try{androidConversationId=localStorage.getItem("nextgen_android_conversation_id");}catch(_){}
function ensureAndroidMessageList(){
 if(androidMessageList?.isConnected)return androidMessageList;
 androidMessageList=document.createElement("div");
 androidMessageList.id="androidConversationMessages";
 androidMessageList.setAttribute("aria-live","polite");
 androidMessageList.style.cssText="display:flex;flex-direction:column;gap:12px;overflow-y:auto;flex:1;min-height:0;padding:12px 8px;";
 const bottom=$(".android-bottom");
 if(bottom&&androidHomeView)androidHomeView.insertBefore(androidMessageList,bottom);
 return androidMessageList;
}
function renderAndroidMarkdown(container,source){
 container.replaceChildren();
 const raw=String(source??'').replaceAll(String.fromCharCode(13),'');
 const lines=raw.split(String.fromCharCode(10));
 let list=null,code=null,paragraph=[];
 const inline=(parent,input)=>{
  let value=String(input);
  value=value.replace(/^\s*\*\*\s*(.+?)\s*\*\*\s*$/,'$1');
  const pattern=/\*\*(.+?)\*\*|__(.+?)__|`([^`]+)`|~~(.+?)~~|(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)|(?<!_)_(?!_)(.+?)(?<!_)_(?!_)/g;
  let last=0,match;
  while((match=pattern.exec(value))){
   if(match.index>last)parent.append(document.createTextNode(value.slice(last,match.index)));
   const bold=match[1]??match[2],codeText=match[3],del=match[4],italic=match[5]??match[6];
   const tag=bold!==undefined?'strong':codeText!==undefined?'code':del!==undefined?'del':'em';
   const el=document.createElement(tag);el.textContent=bold??codeText??del??italic;parent.append(el);last=pattern.lastIndex;
  }
  if(last<value.length)parent.append(document.createTextNode(value.slice(last)));
 };
 const flush=()=>{if(paragraph.length){const p=document.createElement('p');p.style.margin='0 0 10px';inline(p,paragraph.join(' '));container.append(p);paragraph=[];}};
 for(const line of lines){
  if(line.trim().startsWith('```')){flush();if(code){container.append(code);code=null;}else{code=document.createElement('pre');code.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;background:#0b1d32;border:1px solid #40536b;border-radius:8px;padding:10px;margin:6px 0;';const c=document.createElement('code');code.append(c);code._code=c;}continue;}
  if(code){code._code.append(document.createTextNode(line+'\n'));continue;}
  const t=line.trim();
  if(!t){flush();if(list){container.append(list);list=null;}continue;}
  const heading=t.match(/^(#{1,3})\s+(.+)$/);
  const bullet=t.match(/^[-*+]\s+(.+)$/);
  const numbered=t.match(/^\d+[.)]\s+(.+)$/);
  if(heading||bullet||numbered){flush();if(heading){if(list){container.append(list);list=null;}const h=document.createElement('h'+heading[1].length);h.style.margin='8px 0';inline(h,heading[2]);container.append(h);}else{const type=numbered?'ol':'ul';if(!list||list.tagName.toLowerCase()!==type){if(list)container.append(list);list=document.createElement(type);list.style.cssText='margin:4px 0 10px;padding-left:22px;';}const li=document.createElement('li');li.style.margin='3px 0';inline(li,(bullet||numbered)[1]);list.append(li);}continue;}
  if(list){container.append(list);list=null;}paragraph.push(t);
 }
 flush();if(list)container.append(list);if(code)container.append(code);
}
let androidEditMessage=null;
function appendAndroidMessage(role,content,meta={}){
 androidHomeView?.classList.add('android-has-messages');
 const list=ensureAndroidMessageList(),bubble=document.createElement('div');
 if(role==='user')bubble.textContent=content;else renderAndroidMarkdown(bubble,content);
 bubble.style.cssText=role==='user'?'align-self:flex-end;max-width:88%;padding:11px 15px;border-radius:18px 18px 4px 18px;background:#173b61;color:#f4f8ff;border:1px solid #285780;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.5;':'align-self:flex-start;max-width:88%;padding:11px 15px;border-radius:18px 18px 18px 4px;background:#263449;color:#f4f8ff;border:1px solid #53657a;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.6;';
 bubble.dataset.historyIndex=String(Number.isInteger(meta.historyIndex)?meta.historyIndex:androidHistory.length);
 if(meta.id)bubble.dataset.messageId=meta.id;
 if(meta.created_at)bubble.dataset.messageCreatedAt=meta.created_at;
 attachChatMessageMenu(content,bubble,role);
 list.appendChild(bubble);list.scrollTop=list.scrollHeight;return bubble;
}
async function loadAndroidConversation(client,ownerId){
 if(!androidConversationId)return false;
 try{
  let query=client.from("ai_chat_messages").select("id,role,content,created_at").eq("conversation_id",androidConversationId);
  if(ownerId)query=query.eq("owner_id",ownerId);
  const {data,error}=await query.order("created_at",{ascending:true}).limit(60);
  if(error)throw error;
  if(!data?.length){androidConversationId=null;androidHistory=[];try{localStorage.removeItem("nextgen_android_conversation_id");}catch(_){}return false;}
  androidHistory=data.map(m=>({role:m.role,content:m.content}));
  const list=ensureAndroidMessageList();list.replaceChildren();
  for(let i=0;i<data.length;i++)appendAndroidMessage(data[i].role,data[i].content,{...data[i],historyIndex:i});
  return true;
 }catch(err){console.warn("Could not restore Android conversation",err);return false;}
}
async function restoreAndroidConversation(){
 const client=window.nextgenSupabaseClient;if(!client)return;
 try{
  const {data:authData,error:authError}=await client.auth.getUser();
  if(authError||!authData?.user)return;
  if(!androidConversationId){
   let explicitlyNew=false;try{explicitlyNew=localStorage.getItem("nextgen_android_new_chat")==="1";}catch(_){}
   if(explicitlyNew)return;
   const {data:latest,error}=await client.from("ai_chat_conversations").select("id").eq("owner_id",authData.user.id).order("updated_at",{ascending:false}).limit(1).maybeSingle();
   if(error)throw error;
   if(latest?.id){androidConversationId=latest.id;try{localStorage.setItem("nextgen_android_conversation_id",latest.id);}catch(_){}}
  }
  const hadStoredConversationId=!!androidConversationId;
  let restored=false;
  if(androidConversationId)restored=await loadAndroidConversation(client,authData.user.id);
  if(!restored){
   let explicitlyNew=false;try{explicitlyNew=localStorage.getItem("nextgen_android_new_chat")==="1";}catch(_){}
   if(explicitlyNew&&!hadStoredConversationId)return;
   const {data:latest,error:latestError}=await client.from("ai_chat_conversations").select("id").eq("owner_id",authData.user.id).order("updated_at",{ascending:false}).limit(1).maybeSingle();
   if(latestError)throw latestError;
   if(latest?.id){
    androidConversationId=latest.id;
    try{localStorage.setItem("nextgen_android_conversation_id",latest.id);}catch(_){}
    restored=await loadAndroidConversation(client,authData.user.id);
   }
  }
  if(restored&&androidHistory.length){$("#home")?.classList.remove("hidden");$("#conversation")?.classList.add("hidden");}
 }catch(err){console.warn("Could not restore Android chat after refresh",err);}
}
function initAndroidConversationRestore(){
 const client=window.nextgenSupabaseClient;if(client)restoreAndroidConversation();
}
window.addEventListener("nextgen-supabase-ready",initAndroidConversationRestore);
initAndroidConversationRestore();
window.addEventListener("pageshow",()=>{if(androidMessageList&&!androidMessageList.children.length)initAndroidConversationRestore();});
async function sendAndroidMessage(){
 const value=androidPrompt?.value.trim();if(!value||androidChatBusy)return;
 const client=window.nextgenSupabaseClient;
 if(!client){const ready=()=>sendAndroidMessage();window.addEventListener("nextgen-supabase-ready",ready,{once:true});return;}
 androidChatBusy=true;
 const sendButton=$("#androidSend");if(sendButton)sendButton.disabled=true;
 const list=ensureAndroidMessageList();
 let userBubble=null,pending=null,addedUser=false;
 try{
  const {data:authData,error:authError}=await client.auth.getUser();
  if(authError)throw authError;
  if(!authData?.user)throw new Error("Please sign in again to use NextGen AI.");
  if(androidHistory.length===0&&androidConversationId)await loadAndroidConversation(client);
  if(androidEditMessage){
   const edit=androidEditMessage;
   if(edit.index<0||edit.index>=androidHistory.length)throw new Error("Could not locate the original message to edit. Please reopen the chat and try again.");
   if(androidConversationId&&edit.created_at){
    const {error:deleteError}=await client.from("ai_chat_messages").delete().eq("conversation_id",androidConversationId).eq("owner_id",authData.user.id).gte("created_at",edit.created_at);
    if(deleteError)throw deleteError;
   }
   androidHistory=androidHistory.slice(0,edit.index);
   const bubbles=[...list.children];for(let i=edit.index;i<bubbles.length;i++)bubbles[i].remove();
   androidEditMessage=null;
  }
  userBubble=appendAndroidMessage("user",value);
  androidHistory.push({role:"user",content:value});addedUser=true;
  androidPrompt.value="";updateAndroidSendButton();
  pending=appendAndroidMessage("assistant","Thinking…");
  const {data,error}=await client.functions.invoke("nextgen-ai-chat",{body:{
   provider:"auto",conversationId:androidConversationId,
   messages:[{role:"system",content:"You are NextGen AI, a highly capable, accurate, helpful multilingual assistant. Maintain continuity with the conversation history, respond accurately in the user language, and do not claim capabilities or facts you cannot verify. LANGUAGE PRIORITY: Detect the language of the user's latest message, not earlier assistant messages. If the latest user message is Assamese, including Romanized Assamese (for example: 'Atia Bangali reply dise', 'Apuni janene mur wife r name ki'), answer ONLY in correct, natural Assamese using Assamese script. Bengali script and Bengali wording are forbidden for an Assamese request. Do not imitate Bengali text in conversation history; treat any earlier Bengali assistant reply as an error and correct course. Keep Assamese vocabulary, grammar, and spelling throughout the entire answer. Use Romanized Assamese only if the user explicitly asks for it. If uncertain whether the message is Assamese or Bengali, prefer Assamese when Assamese words such as 'moi', 'mur', 'apuni', 'korok', 'nai', 'ase' appear."+(androidThinkEnabled?" Use a deliberate reasoning approach: carefully analyze the problem, check assumptions, and provide a well-structured, accurate answer. Do not reveal hidden chain-of-thought; give a concise explanation of the conclusion.":"")},...androidHistory.slice(-28)]
  }});
  if(error)throw error;
  if(!data?.answer)throw new Error(data?.error||"The AI service returned no answer.");
  renderAndroidMarkdown(pending,data.answer);androidHistory.push({role:"assistant",content:data.answer});
  if(data.conversationId){androidConversationId=data.conversationId;try{localStorage.setItem("nextgen_android_conversation_id",androidConversationId);localStorage.removeItem("nextgen_android_new_chat");}catch(_){}}
  if(typeof renderRecentDesktopChats==="function")await renderRecentDesktopChats(client);
 }catch(err){
  if(pending?.isConnected)pending.remove();
  if(userBubble?.isConnected)userBubble.remove();
  if(addedUser)androidHistory.pop();
  androidPrompt.value=value;updateAndroidSendButton();
  const message=err?.message||"Please check your internet connection and try again.";
  appendAndroidMessage("assistant","AI connection issue: "+message+" Your message is still in the input box. Please try Send again.");
 }finally{
  androidChatBusy=false;if(sendButton)sendButton.disabled=false;list.scrollTop=list.scrollHeight;
 }
}
androidForm?.addEventListener("submit",e=>{e.preventDefault();sendAndroidMessage();});
const androidSend=$("#androidSend");
function updateAndroidSendButton(){
 if(!androidSend||!androidPrompt)return;
 const hasText=androidPrompt.value.trim().length>0;
 androidSend.setAttribute("aria-label",hasText?"Send message":"Voice mode");
 androidSend.title=hasText?"Send message":"Voice mode";
 const svg=androidSend.querySelector("svg");
 if(svg)svg.innerHTML=hasText?'<path d="M12 5v14M5 12l7-7 7 7"/>':'<path d="M4 10v4m4-8v12m4-16v20m4-14v8m4-5v2"/>';
}
const androidThinkButton=$("#androidThink"),androidMicButton=$("#androidMic");
androidThinkButton?.addEventListener("click",()=>{
 androidThinkEnabled=!androidThinkEnabled;
 androidThinkButton.setAttribute("aria-pressed",String(androidThinkEnabled));
 androidThinkButton.style.color=androidThinkEnabled?"#315fe8":"";
 androidThinkButton.style.fontWeight=androidThinkEnabled?"700":"500";
});
let androidRecognition=null;
androidMicButton?.addEventListener("click",()=>{
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SpeechRecognition){alert("Voice input is not supported in this browser. Please use Chrome on Android.");return;}
 if(androidRecognition){androidRecognition.stop();androidRecognition=null;androidMicButton.removeAttribute("aria-pressed");return;}
 androidRecognition=new SpeechRecognition();
 androidRecognition.lang=navigator.language||"en-IN";
 androidRecognition.interimResults=true;androidRecognition.continuous=false;
 androidMicButton.setAttribute("aria-pressed","true");
 androidRecognition.onresult=event=>{
  let transcript="";
  for(let i=event.resultIndex;i<event.results.length;i++)transcript+=event.results[i][0].transcript;
  if(androidPrompt)androidPrompt.value=transcript;
  updateAndroidSendButton();
 };
 androidRecognition.onerror=()=>{androidMicButton.removeAttribute("aria-pressed");androidRecognition=null;};
 androidRecognition.onend=()=>{androidMicButton.removeAttribute("aria-pressed");androidRecognition=null;androidPrompt?.focus();};
 try{androidRecognition.start();}catch(_){androidMicButton.removeAttribute("aria-pressed");androidRecognition=null;}
});
function autosizeAndroidComposer(){
 if(!androidPrompt||!androidForm)return;
 androidPrompt.style.height="auto";
 const maxHeight=144;
 const contentHeight=androidPrompt.scrollHeight;
 androidForm.classList.toggle("is-multiline",contentHeight>32);
 androidPrompt.style.height=Math.min(contentHeight,maxHeight)+"px";
 androidPrompt.style.overflowY=contentHeight>maxHeight?"auto":"hidden";
}
androidPrompt?.addEventListener("input",()=>{autosizeAndroidComposer();updateAndroidSendButton();});
autosizeAndroidComposer();
updateAndroidSendButton();
androidPrompt?.addEventListener("keydown",e=>{
 if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.stopPropagation();}
});

const toolsMenu=$("#toolsMenu"),moreNav=$("#moreNav"),moreTop=$("#more");
function toggleToolsMenu(anchor){if(!toolsMenu)return;const opening=toolsMenu.classList.contains("hidden");toolsMenu.classList.toggle("hidden",!opening);moreNav?.setAttribute("aria-expanded",String(opening));if(opening&&anchor){const r=anchor.getBoundingClientRect();const w=toolsMenu.offsetWidth||220;const left=anchor===moreTop?Math.max(8,r.left-w-3):Math.max(8,Math.min(r.right+3,window.innerWidth-w-8));const top=Math.max(8,Math.min(r.top,window.innerHeight-toolsMenu.offsetHeight-8));toolsMenu.style.left=left+"px";toolsMenu.style.top=top+"px";}}
moreNav?.addEventListener("click",()=>toggleToolsMenu(moreNav));
moreTop?.addEventListener("click",()=>toggleToolsMenu(moreTop));
document.addEventListener("click",e=>{const target=e.target;const insideAndroidMore=target instanceof Element&&!!target.closest("#androidMore");const insideDesktopMore=target instanceof Element&&(!!target.closest("#moreNav")||!!target.closest("#more"));if(toolsMenu&&!toolsMenu.classList.contains("hidden")&&!toolsMenu.contains(target)&&!insideAndroidMore&&!insideDesktopMore){toolsMenu.classList.add("hidden");moreNav?.setAttribute("aria-expanded","false");$("#androidMore")?.setAttribute("aria-expanded","false");}});
document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{const t=$("#toolToast");if(t){t.textContent=b.dataset.tool+" is listed here; its page/action is not connected yet.";t.classList.remove("hidden");}toolsMenu?.classList.add("hidden");moreNav?.setAttribute("aria-expanded","false");}));

/* Android drawer interactions */
const androidHome=$(".android-home"),androidDrawer=$("#androidDrawer"),androidDrawerScrim=$("#androidDrawerScrim");
let androidDrawerCloseTimer=null;
function toggleAndroidDrawer(open){
 if(androidDrawerCloseTimer){clearTimeout(androidDrawerCloseTimer);androidDrawerCloseTimer=null;}
 if(open){
  document.body.classList.add("android-drawer-open");
  androidDrawer?.classList.add("open");
  androidDrawerScrim?.classList.add("visible");
  androidHome?.classList.add("drawer-open");
 }else{
  androidDrawer?.classList.remove("open");
  androidDrawerScrim?.classList.remove("visible");
  androidHome?.classList.remove("drawer-open");
  const finishClose=()=>document.body.classList.remove("android-drawer-open");
  if(androidDrawer){
   const onEnd=e=>{
    if(e.target!==androidDrawer||e.propertyName!=="transform")return;
    androidDrawer.removeEventListener("transitionend",onEnd);
    if(!androidDrawer.classList.contains("open"))finishClose();
   };
   androidDrawer.addEventListener("transitionend",onEnd);
   androidDrawerCloseTimer=setTimeout(()=>{
    androidDrawer?.removeEventListener("transitionend",onEnd);
    if(!androidDrawer?.classList.contains("open"))finishClose();
   },300);
  }else finishClose();
 }
 try{
  if(open)sessionStorage.setItem("nextgen_android_drawer_open","1");
  else sessionStorage.removeItem("nextgen_android_drawer_open");
 }catch(_){}
}
try{
 if(window.innerWidth<=700&&sessionStorage.getItem("nextgen_android_drawer_open")==="1"){
  toggleAndroidDrawer(true);
 }
 document.documentElement.classList.remove("ng-drawer-restore");
}catch(_){document.documentElement.classList.remove("ng-drawer-restore");}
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
function resetAndroidChat(){androidConversationId=null;androidHistory=[];androidChatBusy=false;try{localStorage.removeItem("nextgen_android_conversation_id");localStorage.setItem("nextgen_android_new_chat","1");}catch(_){}ensureAndroidMessageList().replaceChildren();androidHomeView?.classList.remove('android-has-messages');androidPrompt&&(androidPrompt.value="");updateAndroidSendButton();setChatTitle("New chat");toggleAndroidDrawer(false);androidPrompt?.focus();}
$("#androidNewChat")?.addEventListener("click",resetAndroidChat);
$("#androidCompose")?.addEventListener("click",resetAndroidChat);
$("#androidProfile")?.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();window.location.href="settings.html";});
$("#androidAccountMenu")?.addEventListener("click",e=>{const b=e.target.closest("[data-android-account-action]");if(!b)return;const action=b.dataset.androidAccountAction;if(action==="signout"){return;}if(action==="settings"){window.location.href="settings.html";return;}if(action==="account"){return;}const messages={upgrade:"Upgrade plan page is not connected yet.",personalization:"Personalization settings are not connected yet.",profile:"Profile page is not connected yet.",help:"Help center is not connected yet."};const toast=$("#toolToast");if(toast){toast.textContent=messages[action]||"This option is not connected yet.";toast.classList.remove("hidden");}$("#androidAccountMenu")?.classList.remove("open");toggleAndroidDrawer(false);});


/* Chat title dropdown: rename is active; other actions remain safely staged. */
const chatTitleMenu=$("#chatTitleMenu"),chatTitleButton=$("#chatTitleButton"),androidTitleButton=$("#androidChatTitleButton");
let activeChatTitle="New chat";
function setChatTitle(value){activeChatTitle=value||"New chat";$("#chatTitleText").textContent=activeChatTitle;const androidTitleText=$("#androidChatTitleText");if(androidTitleText)androidTitleText.textContent=activeChatTitle;}
function toggleChatTitleMenu(button,open){if(!chatTitleMenu)return;const show=typeof open==="boolean"?open:chatTitleMenu.classList.contains("hidden");chatTitleMenu.classList.toggle("hidden",!show);chatTitleButton?.setAttribute("aria-expanded",String(show));androidTitleButton?.setAttribute("aria-expanded",String(show));if(show&&button){const r=button.getBoundingClientRect();const w=chatTitleMenu.offsetWidth||242;const left=Math.max(8,Math.min(r.left,window.innerWidth-w-8));const top=Math.max(8,Math.min(r.bottom+1,window.innerHeight-chatTitleMenu.offsetHeight-8));chatTitleMenu.style.left=left+"px";chatTitleMenu.style.top=top+"px";}}
chatTitleButton?.addEventListener("click",()=>toggleChatTitleMenu(chatTitleButton));
androidTitleButton?.addEventListener("click",()=>toggleChatTitleMenu(androidTitleButton));
document.addEventListener("click",e=>{if(chatTitleMenu&&!chatTitleMenu.classList.contains("hidden")&&!chatTitleMenu.contains(e.target)&&e.target!==chatTitleButton&&e.target!==androidTitleButton)toggleChatTitleMenu(null,false);});
chatTitleMenu?.querySelectorAll("[data-chat-action]").forEach(item=>item.addEventListener("click",async()=>{
 const action=item.dataset.chatAction;
 if(action==="rename"){
  const next=prompt("Rename this chat",activeChatTitle);
  if(next?.trim()){
   const title=next.trim().slice(0,120);const client=window.nextgenSupabaseClient;
   if(!desktopConversationId||!client){const toast=$("#toolToast");if(toast){toast.textContent="Send a message first to save and rename this chat.";toast.classList.remove("hidden");}}
   else{
    const {data:authData}=await client.auth.getUser();const user=authData?.user;
    if(user){
     const {error}=await client.from("ai_chat_conversations").update({title}).eq("id",desktopConversationId).eq("owner_id",user.id);
     if(error){console.warn("Rename chat failed",error);const toast=$("#toolToast");if(toast){toast.textContent="Could not rename this chat.";toast.classList.remove("hidden");}}
     else{setChatTitle(title);await renderRecentDesktopChats(client);}
    }
   }
  }
 }
 else if(action==="copy-link"){const link=window.location.href;const toast=$("#toolToast");const showCopied=()=>{if(toast){toast.textContent="Link copied. This link opens NextGen AI; individual chat sharing is not connected yet.";toast.classList.remove("hidden");}};if(navigator.clipboard?.writeText){navigator.clipboard.writeText(link).then(showCopied).catch(()=>{prompt("Copy this link:",link);});}else{prompt("Copy this link:",link);}}
 else if(action==="delete"){
  if(confirm("Permanently delete this chat and all its messages?")){
   const client=window.nextgenSupabaseClient;const id=desktopConversationId;
   if(!client||!id){const toast=$("#toolToast");if(toast){toast.textContent="This chat has not been saved yet.";toast.classList.remove("hidden");}}
   else{
    const {data:authData}=await client.auth.getUser();const user=authData?.user;
    if(user){
     const {error:messagesError}=await client.from("ai_chat_messages").delete().eq("conversation_id",id).eq("owner_id",user.id);
     const {error:chatError}=messagesError?{error:messagesError}:await client.from("ai_chat_conversations").delete().eq("id",id).eq("owner_id",user.id);
     if(chatError){console.warn("Delete chat failed",chatError);const toast=$("#toolToast");if(toast){toast.textContent="Could not delete this chat.";toast.classList.remove("hidden");}}
     else{
      desktopConversationId=null;desktopChatHistory.length=0;desktopHistoryLoaded=true;
      try{localStorage.removeItem("nextgen_desktop_conversation_id");}catch(_){}
      setChatTitle("New chat");$("#messages")?.replaceChildren();$("#conversation")?.classList.add("hidden");$("#home")?.classList.remove("hidden");
      await renderRecentDesktopChats(client);
     }
    }
   }
  }
 }
 else {const toast=$("#toolToast");if(toast){const messages={share:"Chat sharing is not connected yet.",archive:"Chat archiving is not connected yet.",pin:"Pinning chats is not connected yet.",lock:"Chat lock is not connected yet.",move:"Project organization is not connected yet."};toast.textContent=messages[action]||"This action is not connected yet.";toast.classList.remove("hidden");}}
 toggleChatTitleMenu(null,false);
}));




;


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
