const $=s=>document.querySelector(s);
const sidebar=$("#sidebar"),overlay=$("#overlay"),welcome=$("#welcome"),conversation=$("#conversation"),messages=$("#messages");
let hasConversation=false;
function toggleSidebar(open){sidebar.classList.toggle("open",open);overlay.classList.toggle("visible",open)}
$("#openSidebar").addEventListener("click",()=>toggleSidebar(true));
$("#closeSidebar").addEventListener("click",()=>toggleSidebar(false));
overlay.addEventListener("click",()=>toggleSidebar(false));
function resetChat(){hasConversation=false;welcome.classList.remove("hidden");conversation.classList.add("hidden");messages.innerHTML="";$("#prompt").value="";$("#prompt").focus();toggleSidebar(false)}
$("#newChat").addEventListener("click",resetChat);
$("#brandHome").addEventListener("click",resetChat);
$("#searchChats").addEventListener("click",()=>{const q=prompt("Search your chats");if(q)alert("No matching chats found.")});
$("#moreBtn").addEventListener("click",()=>alert("ChatGPT options"));
$("#shareBtn").addEventListener("click",()=>alert("Start a conversation to share it."));
$("#profile").addEventListener("click",()=>alert("Profile and settings"));
$("#toolsBtn").addEventListener("click",()=>$("#toolMenu").classList.toggle("hidden"));
document.addEventListener("click",e=>{if(!e.target.closest("#toolsBtn")&&!e.target.closest("#toolMenu"))$("#toolMenu").classList.add("hidden")});
$("#searchTool").addEventListener("click",()=>{$("#toolMenu").classList.remove("hidden")});
$("#attachBtn").addEventListener("click",()=>$("#fileInput").click());
$("#attachBottom").addEventListener("click",()=>$("#fileInput").click());
$("#fileInput").addEventListener("change",e=>{if(e.target.files.length)alert(e.target.files.length+" file(s) selected. File upload needs a connected backend.");});
$("#voiceBtn").addEventListener("click",()=>alert("Voice mode requires voice services to be connected."));
document.querySelectorAll(".suggestions button").forEach(b=>b.addEventListener("click",()=>{$("#prompt").value=b.dataset.prompt;$("#prompt").focus();}));
function addMessage(text,role){const row=document.createElement("div");row.className="message "+role;if(role==="assistant"){const mark=document.createElement("div");mark.className="assistant-mark";mark.textContent="✳";row.append(mark)}const bubble=document.createElement("div");bubble.className="message-bubble";bubble.textContent=text;row.append(bubble);messages.append(row);messages.scrollTop=messages.scrollHeight}
function send(text){const value=(text||"").trim();if(!value)return;if(!hasConversation){hasConversation=true;welcome.classList.add("hidden");conversation.classList.remove("hidden");toggleSidebar(false)}addMessage(value,"user");const item=document.createElement("button");item.className="history-item";item.textContent=value.slice(0,38);$("#chatList").prepend(item);setTimeout(()=>{addMessage("I’m a ChatGPT-style interface preview. To generate real AI responses, connect an AI model and secure backend. No API key should be placed in this public website code.","assistant")},350)}
$("#composer").addEventListener("submit",e=>{e.preventDefault();const t=$("#prompt");send(t.value);t.value=""});
$("#composerBottom").addEventListener("submit",e=>{e.preventDefault();const t=$("#promptBottom");send(t.value);t.value=""});
function autosize(el){el.addEventListener("input",()=>{el.style.height="auto";el.style.height=Math.min(el.scrollHeight,180)+"px"})}
autosize($("#prompt"));autosize($("#promptBottom"));
$("#prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#composer").requestSubmit()}});
$("#promptBottom").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#composerBottom").requestSubmit()}});
