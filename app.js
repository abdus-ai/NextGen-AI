const $=s=>document.querySelector(s);
const sidebar=$("#sidebar"),scrim=$("#scrim"),homeView=$("#homeView"),chatView=$("#chatView"),messages=$("#messages");
let activeChat=false;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.remove("hidden");clearTimeout(window.__toastTimer);window.__toastTimer=setTimeout(()=>el.classList.add("hidden"),2300)}
function closePopups(){document.querySelectorAll(".popup-menu").forEach(x=>x.classList.add("hidden"))}
function toggleSidebar(open){sidebar.classList.toggle("open",open);scrim.classList.toggle("visible",open)}
$("#openSidebar").addEventListener("click",()=>toggleSidebar(true));
$("#collapseSidebar").addEventListener("click",()=>toggleSidebar(false));
scrim.addEventListener("click",()=>toggleSidebar(false));
function resetChat(){activeChat=false;homeView.classList.remove("hidden");chatView.classList.add("hidden");messages.innerHTML="";$("#prompt").value="";$("#prompt").style.height="";toggleSidebar(false);closePopups();$("#prompt").focus()}
$("#newChat").addEventListener("click",resetChat);
$("#homeBtn").addEventListener("click",resetChat);
$("#searchChats").addEventListener("click",()=>{toggleSidebar(false);const q=window.prompt("Search your chats");if(q)toast("No matching chats found.")});
$("#libraryBtn").addEventListener("click",()=>toast("Library preview — connect your account to use saved files."));
function toggleMenu(id){const el=$(id),was=el.classList.contains("hidden");closePopups();if(was)el.classList.remove("hidden")}
$("#toolsBtn").addEventListener("click",e=>{e.stopPropagation();toggleMenu("#toolsMenu")});
$("#attachBtn").addEventListener("click",e=>{e.stopPropagation();toggleMenu("#attachMenu")});
$("#searchTool").addEventListener("click",()=>{closePopups();$("#toolsMenu").classList.remove("hidden");toast("Choose Search the web from Tools.")});
$("#modelPicker").addEventListener("click",e=>{e.stopPropagation();toggleMenu("#modelMenu")});
$("#accountBtn").addEventListener("click",e=>{e.stopPropagation();toggleMenu("#accountMenu")});
$("#moreBtn").addEventListener("click",e=>{e.stopPropagation();toggleMenu("#moreMenu")});
document.addEventListener("click",e=>{if(!e.target.closest(".popup-menu")&&!e.target.closest("#toolsBtn")&&!e.target.closest("#attachBtn")&&!e.target.closest("#modelPicker")&&!e.target.closest("#accountBtn")&&!e.target.closest("#moreBtn"))closePopups()});
function setTheme(theme){document.documentElement.dataset.theme=theme;const light=theme==="light";$("#themeBtn").textContent=light?"Switch to dark mode":"Switch to light mode";document.querySelector('meta[name="theme-color"]').content=light?"#ffffff":"#212121";try{localStorage.setItem("chatgpt-ui-theme",theme)}catch(e){}}
try{setTheme(localStorage.getItem("chatgpt-ui-theme")||"dark")}catch(e){setTheme("dark")}
function toggleTheme(){const next=document.documentElement.dataset.theme==="light"?"dark":"light";setTheme(next);closePopups();toast(next==="light"?"Light appearance":"Dark appearance")}
$("#themeBtn").addEventListener("click",toggleTheme);$("#themeMenuBtn").addEventListener("click",toggleTheme);
$("#settingsBtn").addEventListener("click",()=>{closePopups();toast("Settings preview")});
$("#helpBtn").addEventListener("click",()=>{closePopups();toast("Help center preview")});
$("#logoutBtn").addEventListener("click",()=>{closePopups();toast("Sign-in is not connected in this UI preview")});
$("#upgradeBtn").addEventListener("click",()=>toast("Upgrade flow requires account and billing integration"));
$("#upgradeTop").addEventListener("click",()=>toast("Upgrade flow requires account and billing integration"));
$("#shareBtn").addEventListener("click",()=>toast(activeChat?"Sharing requires a connected account":"Start a conversation to share it."));
$("#shareMenu").addEventListener("click",()=>{closePopups();toast("Start a conversation to share it.")});
$("#aboutBtn").addEventListener("click",()=>{closePopups();toast("ChatGPT interface recreation preview")});
document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{const label=b.dataset.tool;closePopups();toast(label+" is a UI preview; service connection required.")}));
$("#uploadFile").addEventListener("click",()=>{$("#fileInput").click();closePopups()});
$("#attachBottom").addEventListener("click",()=>$("#fileInput").click());
$("#fileInput").addEventListener("change",e=>{if(e.target.files.length)toast(e.target.files.length+" file(s) selected — upload service not connected.")});
$("#voiceBtn").addEventListener("click",()=>toast("Voice mode requires voice services to be connected."));
document.querySelectorAll(".prompt-suggestions button").forEach(b=>b.addEventListener("click",()=>{$("#prompt").value=b.dataset.prompt;$("#prompt").focus();autosizeNow($("#prompt"))}));
function addMessage(text,role){const row=document.createElement("div");row.className="message "+role;if(role==="assistant"){const mark=document.createElement("div");mark.className="assistant-mark";mark.textContent="✳";row.append(mark)}const bubble=document.createElement("div");bubble.className="message-bubble";bubble.textContent=text;row.append(bubble);messages.append(row);messages.scrollTop=messages.scrollHeight}
function send(text){const value=(text||"").trim();if(!value)return;if(!activeChat){activeChat=true;homeView.classList.add("hidden");chatView.classList.remove("hidden");toggleSidebar(false);closePopups()}addMessage(value,"user");const item=document.createElement("button");item.className="history-item";item.textContent=value.slice(0,42);item.addEventListener("click",()=>toast("Chat history is stored only for this page preview."));$("#chatList").prepend(item);setTimeout(()=>addMessage("This is a ChatGPT interface preview. Connect a secure AI backend to receive real responses. Do not place API keys in public website code.","assistant"),250)}
$("#composer").addEventListener("submit",e=>{e.preventDefault();const t=$("#prompt");send(t.value);t.value="";t.style.height=""});
$("#composerBottom").addEventListener("submit",e=>{e.preventDefault();const t=$("#promptBottom");send(t.value);t.value="";t.style.height=""});
function autosizeNow(el){el.style.height="auto";el.style.height=Math.min(el.scrollHeight,190)+"px"}
function autosize(el){el.addEventListener("input",()=>autosizeNow(el));el.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();el.closest("form").requestSubmit()}})}
autosize($("#prompt"));autosize($("#promptBottom"));
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#searchChats").click()}if(e.key==="Escape"){closePopups();toggleSidebar(false)}});