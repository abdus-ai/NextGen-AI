const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const state={chats:[],activeId:null,model:"Auto",files:[],web:false};
const storeKey="nextgen-ai-chat-ui-v1";
function load(){try{state.chats=JSON.parse(localStorage.getItem(storeKey)||"[]")}catch{state.chats=[]}renderHistory()}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(state.chats))}catch{}}
function activeChat(){return state.chats.find(c=>c.id===state.activeId)||null}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderHistory(){
 const host=$("#chatHistory");host.innerHTML="";
 if(!state.chats.length){host.innerHTML='<div class="history-empty">Your recent conversations will appear here.</div>';return}
 state.chats.forEach(c=>{const b=document.createElement("button");b.className="history-item"+(c.id===state.activeId?" active":"");b.textContent=c.title;b.onclick=()=>openChat(c.id);host.append(b)})
}
function newChat(){
 state.activeId=null;$("#conversationMessages").innerHTML="";$("#welcomeScreen").classList.remove("hidden");
 $("#messageInput").value="";$("#messageInput").focus();renderHistory();closeFloatingMenus();closeSidebar();
}
function openChat(id){
 state.activeId=id;const c=activeChat();if(!c)return;
 $("#welcomeScreen").classList.add("hidden");$("#conversationMessages").innerHTML="";
 c.messages.forEach(m=>drawMessage(m.role,m.text,false));renderHistory();closeSidebar();
}
function drawMessage(role,text,actions=true){
 const row=document.createElement("article");row.className="message "+role;
 const bubble=document.createElement("div");bubble.className="message-bubble";bubble.textContent=text;row.append(bubble);
 if(actions&&role==="assistant"){
  const bar=document.createElement("div");bar.className="message-actions";
  [["▢","Copy"],["↻","Regenerate"],["⋯","More"]].forEach(([icon,label])=>{const b=document.createElement("button");b.textContent=icon;b.title=label;b.onclick=()=>{if(label==="Copy"){navigator.clipboard?.writeText(text);b.textContent="✓";setTimeout(()=>b.textContent=icon,900)}else openDialog(label,label==="Regenerate"?"Connect an AI provider to generate a fresh response.":"More message actions can be connected here.")};bar.append(b)});
  row.append(bar)
 }
 $("#conversationMessages").append(row);$("#conversationArea").scrollTop=$("#conversationArea").scrollHeight;
}
function sendMessage(){
 const box=$("#messageInput"),text=box.value.trim();if(!text&&!state.files.length)return;
 let c=activeChat();if(!c){c={id:Date.now().toString(),title:text.slice(0,38)||"New chat",messages:[]};state.chats.unshift(c);state.activeId=c.id}
 $("#welcomeScreen").classList.add("hidden");
 const userText=text+(state.files.length?"\nAttached: "+state.files.map(f=>f.name).join(", "):"");
 c.messages.push({role:"user",text:userText});drawMessage("user",userText,false);
 box.value="";box.style.height="auto";state.files=[];renderAttachments();persist();renderHistory();
 const placeholder="Your message is saved in this local prototype. To generate live AI answers, connect a model provider through a secure backend.";
 c.messages.push({role:"assistant",text:placeholder});setTimeout(()=>{drawMessage("assistant",placeholder);persist()},180)
}
function openDialog(title,body){
 $("#dialogHeading").textContent=title;$("#dialogContent").innerHTML=body;$("#dialogBackdrop").classList.remove("hidden")
}
function closeDialog(){$("#dialogBackdrop").classList.add("hidden")}
function closeFloatingMenus(){$$(".floating-menu").forEach(x=>x.classList.add("hidden"))}
function closeSidebar(){$("#sidebar").classList.remove("open");$("#mobileScrim").classList.remove("show")}
function toggleMenu(id){const el=$(id),was=el.classList.contains("hidden");closeFloatingMenus();if(was)el.classList.remove("hidden")}
function renderAttachments(){const host=$("#attachmentPreview");host.innerHTML="";state.files.forEach(f=>{const chip=document.createElement("span");chip.className="attachment-chip";chip.textContent=f.name;host.append(chip)});host.classList.toggle("hidden",!state.files.length)}
$("#newChat").onclick=newChat;$("#topNewChat").onclick=newChat;$("#sendButton").onclick=sendMessage;
$("#messageInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage()}});
$("#messageInput").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,180)+"px"});
$("#modelButton").onclick=()=>toggleMenu("#modelMenu");
$$(".model-option").forEach(b=>b.onclick=()=>{state.model=b.dataset.model;$("#modelButton").innerHTML=escapeHTML(state.model==="Auto"?"NextGen AI":state.model)+' <span class="down-chevron">⌄</span>';$$(".model-option").forEach(x=>{x.classList.toggle("selected",x===b);x.querySelector(".check")?.remove()});const mark=document.createElement("span");mark.className="check";mark.textContent="✓";b.append(mark);closeFloatingMenus()});
$("#moreButton").onclick=()=>toggleMenu("#moreMenu");
$("#moreMenu").addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(!b)return;const a=b.dataset.action;closeFloatingMenus();if(a==="share")openDialog("Share chat","<p>Share links require a secure backend and access controls.</p>");else if(a==="rename")openDialog("Rename chat","<p>Chat renaming will be available with saved chat management.</p>");else if(a==="archive")openDialog("Archive chat","<p>Chat archive management will be connected with persistent storage.</p>");else openDialog("Settings","<p>Personalization, appearance, memory, data controls and connected accounts will be configured here.</p>")});
$("#openSidebar").onclick=()=>{$("#sidebar").classList.add("open");$("#mobileScrim").classList.add("show")};
$("#mobileScrim").onclick=closeSidebar;$("#collapseSidebar").onclick=()=>$("#appShell").classList.toggle("sidebar-collapsed");
$("#searchChat").onclick=()=>openDialog("Search chats",'<input class="dialog-input" id="chatSearchInput" placeholder="Search your chats"><div id="searchResults"></div>');
$("#libraryBtn").onclick=()=>openDialog("Library","<p>Your saved files and creations will appear here after storage is connected.</p>");
$("#exploreTools").onclick=()=>openDialog("Explore tools","<p>Image generation · Video creation · Web search · Data analysis · File tools.</p>");
$("#accountButton").onclick=()=>openDialog("Account & settings","<p>Profile, personalization, memory, appearance, data controls and connected accounts.</p>");
$("#historyMore").onclick=()=>openDialog("Chat history","<p>Your conversations are stored locally in this browser prototype.</p>");
$("#shareChat").onclick=()=>openDialog("Share chat","<p>Share links will be enabled after secure chat storage is configured.</p>");
$("#attachButton").onclick=()=>$("#filePicker").click();
$("#filePicker").onchange=e=>{state.files.push(...e.target.files);renderAttachments();e.target.value=""};
$("#toolsButton").onclick=()=>toggleMenu("#toolsMenu");
$("#toolsMenu").addEventListener("click",e=>{const b=e.target.closest("[data-tool]");if(!b)return;closeFloatingMenus();openDialog(b.dataset.tool,"<p>This tool is shown in the interface prototype. Connect the matching provider and secure backend to enable it.</p>")});
$("#webSearchButton").onclick=()=>{state.web=!state.web;$("#webSearchButton").classList.toggle("tool-selected",state.web);$("#webSearchButton").title=state.web?"Web search enabled for next prompt":"Web search off"};
$("#voiceButton").onclick=()=>openDialog("Voice mode","<p>Voice conversations require speech recognition and text-to-speech integration.</p>");
$$(".prompt-suggestions button").forEach(b=>b.onclick=()=>{$("#messageInput").value=b.dataset.prompt;$("#messageInput").focus()});
$("#dialogClose").onclick=closeDialog;$("#dialogBackdrop").onclick=e=>{if(e.target===$("#dialogBackdrop"))closeDialog()};
document.addEventListener("click",e=>{if(!e.target.closest("#modelButton,#modelMenu,#moreButton,#moreMenu,#toolsButton,#toolsMenu"))closeFloatingMenus()});
load();