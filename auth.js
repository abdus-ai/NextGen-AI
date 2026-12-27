(()=>{"use strict";
const URL="https://vexntvbufnawtxszslsz.supabase.co";
const KEY="sb_publishable_nQiYBS_fiNQ6XeOFHnYbHg_xi9AlznW";
let client=null,mode="email",otpStage=false,phoneForOtp="",signupMode=false;
const $=s=>document.querySelector(s);
function toast(msg){const t=$("#toolToast");if(t){t.textContent=msg;t.classList.remove("hidden");}}
function el(tag,attrs={},html=""){const n=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));n.innerHTML=html;return n;}
function build(){
 if(!window.supabase?.createClient){toast("Sign-in service could not load. Please refresh and try again.");return;}
 client=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const modal=el("div",{id:"ngAuthModal","aria-hidden":"true"});modal.innerHTML=`
 <div class="ng-auth-card" role="dialog" aria-modal="true" aria-labelledby="ngAuthTitle">
  <button class="ng-auth-close" type="button" aria-label="Close">×</button>
  <div class="ng-auth-mark">NG</div><h2 id="ngAuthTitle">Welcome to NextGen AI</h2><p class="ng-auth-sub">Sign in or create your account</p>
  <div class="ng-auth-social"><button type="button" data-oauth="google">Continue with Google</button><button type="button" data-oauth="facebook">Continue with Facebook</button></div>
  <div class="ng-auth-sep"><span>or continue with</span></div>
  <div class="ng-auth-tabs"><button type="button" data-mode="email" class="active">Email</button><button type="button" data-mode="phone">Mobile number</button></div>
  <form id="ngAuthForm"><label id="ngAuthIdentityLabel" for="ngAuthIdentity">Email address</label><input id="ngAuthIdentity" type="email" autocomplete="email" placeholder="name@example.com" required>
   <div id="ngAuthPasswordWrap"><label for="ngAuthPassword">Password</label><input id="ngAuthPassword" type="password" autocomplete="current-password" minlength="6" placeholder="Enter password"></div>
   <button class="ng-auth-submit" type="submit" id="ngAuthSubmit">Continue</button>
  </form><p class="ng-auth-switch" id="ngAuthSwitch">New to NextGen AI? <button type="button" id="ngAuthCreate">Create account</button></p>
  <p class="ng-auth-note" id="ngAuthNote" role="status">Mobile OTP requires Phone Auth and an SMS provider to be enabled in Supabase.</p>
 </div>`;
 document.body.append(modal);
 const gate=el("section",{id:"ngSignedOutGate","aria-hidden":"true"},`
  <div class="ng-gate-brand"><img class="ng-gate-app-icon" src="assets/file_00000000f74c8208b583151634baae96.png" alt="NextGen AI app icon"><img class="ng-gate-wordmark" src="assets/NextGenAI_transparent.png" alt="NextGen AI"></div>
  <div class="ng-gate-actions">
   <button type="button" class="ng-gate-primary" data-gate-google><span class="ng-gate-avatar">NG</span><span><strong>Continue with this account</strong><small>Sign in securely with Google</small></span></button>
   <button type="button" class="ng-gate-google" data-gate-google><b>G</b>Continue with Google</button>
   <button type="button" class="ng-gate-facebook" data-gate-facebook><b>f</b>Continue with Facebook</button>
   <button type="button" class="ng-gate-other">Sign in another way</button>
  </div>
 </section>`);
 document.body.append(gate);
 const gateStyle=el("style",{},`
 #ngSignedOutGate{position:fixed;inset:0;z-index:99990;background:radial-gradient(ellipse at 50% 28%,#132e53 0%,#07182d 52%,#041020 100%);color:#f4f9ff;display:none;flex-direction:column;align-items:center;justify-content:center;padding:28px 24px 42px;font-family:inherit}
 #ngSignedOutGate.open{display:flex}
 .ng-gate-brand{margin:auto 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;width:100%}.ng-gate-app-icon{display:block;width:88px;height:88px;object-fit:contain;border-radius:50%;box-shadow:0 8px 24px #315bff30}.ng-gate-wordmark{display:block;width:min(74vw,350px);height:auto;max-height:76px;object-fit:contain}
 .ng-gate-logo{position:relative;width:112px;height:112px;border-radius:50%;background:linear-gradient(135deg,#00d8e8 0%,#075cff 48%,#a000ff 76%,#f000d8 100%);display:grid;place-items:center;color:#fff;box-shadow:0 12px 35px #2755b733}.ng-gate-logo span{font-size:88px;line-height:1;font-weight:300}.ng-gate-logo i{position:absolute;right:17px;top:15px;font-style:normal;font-size:27px;line-height:1}
 .ng-gate-name{font-size:34px;font-weight:750;letter-spacing:-1.2px;color:#f4f9ff}.ng-gate-name span{background:linear-gradient(90deg,#16d3e8,#4169f5,#b04be9);background-clip:text;color:transparent}
 .ng-gate-actions{width:min(100%,560px);display:grid;gap:8px;margin-top:auto}
 .ng-gate-actions button{min-height:58px;border-radius:40px;font:600 18px inherit;cursor:pointer}
 .ng-gate-primary{display:flex;align-items:center;justify-content:flex-start;gap:14px;padding:10px 20px;background:linear-gradient(110deg,#087eaa 0%,#2458d8 52%,#7134c7 100%);color:white;border:1px solid #65d9ff55;text-align:left}
 .ng-gate-avatar{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#16aa9d;color:#fff;font-weight:700}
 .ng-gate-primary strong,.ng-gate-primary small{display:block}.ng-gate-primary strong{font-size:17px}.ng-gate-primary small{font-size:13px;color:#c0cad8;margin-top:3px;font-weight:400}
 .ng-gate-google,.ng-gate-facebook,.ng-gate-other{background:#102945;border:1px solid #315477;color:#f5faff}.ng-gate-facebook b{font-size:25px;font-weight:800;margin-right:14px;color:#fff;background:#1877f2;border-radius:50%;width:28px;height:28px;display:inline-grid;place-items:center}
 .ng-gate-google b{font-size:23px;font-weight:800;margin-right:12px;background:conic-gradient(#4285f4 0 25%,#34a853 0 50%,#fbbc05 0 75%,#ea4335 0);background-clip:text;color:transparent}
 @media(min-width:701px){#ngSignedOutGate{padding:50px}.ng-gate-actions{margin-bottom:5vh}}
 /* Match the ChatGPT mobile welcome-screen proportions at 2x screenshot scale. */
 @media(max-width:700px){
  #ngSignedOutGate{padding:18px 24px calc(20px + env(safe-area-inset-bottom))!important;}
  #ngSignedOutGate .ng-gate-brand{gap:12px!important;margin:0 auto auto!important;padding-top:8px!important;}
  #ngSignedOutGate .ng-gate-app-icon{width:61px!important;height:61px!important;max-width:61px!important;max-height:61px!important;}
  #ngSignedOutGate .ng-gate-wordmark{width:132px!important;max-width:78vw!important;height:auto!important;max-height:30px!important;}
  #ngSignedOutGate .ng-gate-actions{width:100%!important;gap:10px!important;margin-top:auto!important;}
  #ngSignedOutGate .ng-gate-actions button{box-sizing:border-box!important;border-radius:28px!important;font-family:inherit!important;font-size:14.5px!important;line-height:1.15!important;font-weight:500!important;white-space:nowrap!important;}
  #ngSignedOutGate .ng-gate-primary{height:53px!important;min-height:53px!important;padding:5px 12px!important;gap:9px!important;}
  #ngSignedOutGate .ng-gate-avatar{width:30px!important;height:30px!important;min-width:30px!important;flex:0 0 30px!important;font-size:13px!important;}
  #ngSignedOutGate .ng-gate-primary strong{font-size:14.5px!important;line-height:1.1!important;}
  #ngSignedOutGate .ng-gate-primary small{font-size:11px!important;line-height:1.1!important;margin-top:2px!important;}
  #ngSignedOutGate .ng-gate-google,#ngSignedOutGate .ng-gate-facebook,#ngSignedOutGate .ng-gate-other{height:42px!important;min-height:42px!important;padding:5px 12px!important;font-size:14.5px!important;font-weight:500!important;}
  #ngSignedOutGate .ng-gate-google b{font-size:19px!important;margin-right:8px!important;}
  #ngSignedOutGate .ng-gate-facebook b{width:24px!important;height:24px!important;flex:0 0 24px!important;font-size:20px!important;margin-right:8px!important;}
 }`);
 document.head.append(gateStyle);
 const clearDrawerBeforeOAuth=()=>{try{sessionStorage.removeItem("nextgen_android_drawer_open");}catch(_){}document.querySelector("#androidDrawer")?.classList.remove("open");document.querySelector("#androidDrawerScrim")?.classList.remove("visible");document.querySelector(".android-home")?.classList.remove("drawer-open");document.body.classList.remove("android-drawer-open");};
 const startGoogle=async()=>{try{clearDrawerBeforeOAuth();const {error}=await client.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});if(error)throw error;}catch(err){toast(err.message||"Google sign-in failed.");}};
 gate.querySelectorAll("[data-gate-google]").forEach(b=>b.addEventListener("click",startGoogle));
 gate.querySelector("[data-gate-facebook]")?.addEventListener("click",async()=>{try{clearDrawerBeforeOAuth();const {error}=await client.auth.signInWithOAuth({provider:"facebook",options:{redirectTo:location.origin+location.pathname,scopes:"email,public_profile"}});if(error)throw error;}catch(err){toast(err.message||"Facebook sign-in is not configured yet.");}});
 const altPage=el("section",{id:"ngAltSignIn","aria-hidden":"true"},`
  <button type="button" class="ng-alt-back" aria-label="Back">←</button>
  <div class="ng-alt-content">
   <img class="ng-alt-logo" src="assets/NextGenAI_transparent.png" alt="NextGen AI">
   <h1>Log in or sign up</h1>
   <p>Sign in to continue to NextGen AI.</p>
   <label for="ngAltEmail">Email</label><input id="ngAltEmail" type="email" autocomplete="email" placeholder="Email address">
   <button type="button" class="ng-alt-continue">Continue</button>
   <div class="ng-alt-or"><span>OR</span></div>
   <button type="button" class="ng-alt-google"><b>G</b>Continue with Google</button>
   <button type="button" class="ng-alt-facebook"><b>f</b>Continue with Facebook</button>
   <button type="button" class="ng-alt-phone">☎　Continue with phone</button>
  </div>
  <div class="ng-alt-legal"><a href="terms.html">Terms of Use</a> · <a href="privacy-policy.html">Privacy Policy</a></div>`);
 document.body.append(altPage);
 const altStyle=el("style",{},`
 #ngAltSignIn{position:fixed;inset:0;z-index:100001;background:#fff;color:#111;display:none;flex-direction:column;align-items:center;padding:calc(22px + env(safe-area-inset-top)) 24px calc(18px + env(safe-area-inset-bottom));font-family:inherit;overflow:auto}
 #ngAltSignIn.open{display:flex}
 .ng-alt-back{align-self:flex-start;width:52px;height:52px;border:0;border-radius:50%;background:#f5f5f5;color:#111;font-size:32px;line-height:1;cursor:pointer}
 .ng-alt-content{width:min(100%,520px);margin:auto 0;display:flex;flex-direction:column;align-items:stretch}
 .ng-alt-logo{display:block;width:74px;height:48px;object-fit:contain;align-self:center;margin-bottom:28px}
 .ng-alt-content h1{font-size:30px;line-height:1.2;text-align:center;margin:0 0 12px;font-weight:700;letter-spacing:-.7px}
 .ng-alt-content p{text-align:center;font-size:17px;line-height:1.45;margin:0 0 34px;color:#444}
 .ng-alt-content label{font-size:14px;margin:0 0 8px}
 .ng-alt-content input{height:58px;border:1px solid #b8b8b8;border-radius:9px;padding:0 16px;font:17px inherit;color:#111;background:#fff;outline:none}
 .ng-alt-content input:focus{border:2px solid #111}
 .ng-alt-content button:not(.ng-alt-back){height:58px;border-radius:32px;font:600 17px inherit;cursor:pointer}
 .ng-alt-continue{margin-top:18px;background:#111;color:#fff;border:0}
 .ng-alt-or{display:flex;align-items:center;gap:14px;color:#666;margin:22px 0}
 .ng-alt-or:before,.ng-alt-or:after{content:"";height:1px;background:#ddd;flex:1}
 .ng-alt-google,.ng-alt-facebook,.ng-alt-phone{background:#fff;border:1px solid #c8c8c8;color:#111;margin-bottom:12px}
 .ng-alt-google b{font-size:23px;margin-right:10px;background:conic-gradient(#4285f4 0 25%,#34a853 0 50%,#fbbc05 0 75%,#ea4335 0);background-clip:text;color:transparent}
 .ng-alt-facebook b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#1877f2;color:#fff;margin-right:10px}
 .ng-alt-legal{font-size:13px;color:#444;margin-top:auto;padding-top:22px}
 .ng-alt-legal a{color:inherit;text-decoration:underline;text-underline-offset:3px}
 `);
 document.head.append(altStyle);
 gate.querySelector(".ng-gate-other").addEventListener("click",()=>{altPage.classList.add("open");altPage.setAttribute("aria-hidden","false");});
 altPage.querySelector(".ng-alt-back").addEventListener("click",()=>{altPage.classList.remove("open");altPage.setAttribute("aria-hidden","true");});
 altPage.querySelector(".ng-alt-continue").addEventListener("click",()=>{const v=altPage.querySelector("#ngAltEmail").value.trim();if(!v){altPage.querySelector("#ngAltEmail").focus();return;}altPage.classList.remove("open");open();mode="email";$("#ngAuthIdentity").value=v;$("#ngAuthIdentity").type="email";$("#ngAuthIdentityLabel").textContent="Email address";$("#ngAuthPasswordWrap").hidden=false;});
 altPage.querySelector(".ng-alt-google").addEventListener("click",startGoogle);
 altPage.querySelector(".ng-alt-facebook").addEventListener("click",()=>gate.querySelector("[data-gate-facebook]").click());
 altPage.querySelector(".ng-alt-phone").addEventListener("click",()=>{altPage.classList.remove("open");open();document.querySelector('[data-mode="phone"]')?.click();});

 const open=()=>{modal.classList.add("open");modal.setAttribute("aria-hidden","false");$("#ngAuthIdentity")?.focus();};
 const close=()=>{modal.classList.remove("open");modal.setAttribute("aria-hidden","true");};
 document.querySelectorAll("#accountMenu,#androidAccountMenu").forEach(menu=>{
  if(!menu)return;const b=el("button",{type:"button","data-ng-auth-open":"1"},"<span>↪</span>Sign in");menu.insertBefore(b,menu.children[1]||null);
 });
 document.addEventListener("click",e=>{
  if(e.target.closest("[data-ng-auth-open]")){e.preventDefault();e.stopImmediatePropagation();open();return;}
  if(e.target.closest(".ng-auth-close")||e.target===modal)close();
  const tab=e.target.closest("[data-mode]");if(tab){mode=tab.dataset.mode;otpStage=false;phoneForOtp="";signupMode=false;delete $("#ngAuthSubmit").dataset.signup;$("#ngAuthIdentity")?.setAttribute("autocomplete",mode==="email"?"email":"tel");$("#ngAuthIdentityLabel").textContent=mode==="email"?"Email address":"Mobile number";$("#ngAuthIdentity").type=mode==="email"?"email":"tel";$("#ngAuthIdentity").placeholder=mode==="email"?"name@example.com":"+91 98765 43210";$("#ngAuthPasswordWrap").hidden=mode==="phone";$("#ngAuthSubmit").textContent=mode==="phone"?"Send OTP":"Continue";$("#ngAuthSwitch").hidden=mode==="phone";document.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("active",x===tab));}
  if(e.target.closest("#ngAuthCreate")){signupMode=!signupMode;$("#ngAuthTitle").textContent=signupMode?"Create your account":"Welcome to NextGen AI";$("#ngAuthSubmit").textContent=signupMode?"Create account":"Continue";$("#ngAuthCreate").textContent=signupMode?"Sign in instead":"Create account";$("#ngAuthPassword").autocomplete=signupMode?"new-password":"current-password";}
 });
 let busy=false;
 $("#ngAuthForm").addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;busy=true;const btn=$("#ngAuthSubmit"),note=$("#ngAuthNote");btn.disabled=true;note.textContent="Please wait…";
  try{
   const identity=$("#ngAuthIdentity").value.trim(),password=$("#ngAuthPassword").value;
   let result;
   if(mode==="phone"){
    if(!otpStage){phoneForOtp=identity;result=await client.auth.signInWithOtp({phone:phoneForOtp});if(result.error)throw result.error;otpStage=true;$("#ngAuthIdentityLabel").textContent="Enter the OTP";$("#ngAuthIdentity").type="text";$("#ngAuthIdentity").value="";$("#ngAuthIdentity").placeholder="6-digit code";note.textContent="OTP sent if Phone Auth and SMS delivery are configured. Enter the code.";btn.textContent="Verify OTP";}
    else{result=await client.auth.verifyOtp({phone:phoneForOtp,token:identity,type:"sms"});if(result.error)throw result.error;note.textContent="Mobile verification successful.";}
   }else if(signupMode){result=await client.auth.signUp({email:identity,password});if(result.error)throw result.error;note.textContent="Account created. Check your email for the verification link.";}
   else{result=await client.auth.signInWithPassword({email:identity,password});if(result.error)throw result.error;note.textContent="Signed in successfully.";}
   if(result?.data?.session){close();toast("Signed in to NextGen AI.");}
  }catch(err){note.textContent=err.message||"Authentication failed. Check the provider setup and try again.";}
  finally{busy=false;btn.disabled=false;}
 });
 document.querySelectorAll("[data-oauth]").forEach(b=>b.addEventListener("click",async()=>{try{clearDrawerBeforeOAuth();const {error}=await client.auth.signInWithOAuth({provider:b.dataset.oauth,options:{redirectTo:location.origin+location.pathname}});if(error)throw error;}catch(e){$("#ngAuthNote").textContent=e.message;}}));
 document.addEventListener("click",async e=>{
  const b=e.target.closest('[data-account-action="signout"],[data-android-account-action="signout"],[data-account-action="switch"],[data-android-account-action="switch"]');
  if(!b)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  const switching=b.dataset.accountAction==="switch"||b.dataset.androidAccountAction==="switch";
  b.disabled=true;
  try{
   const {error}=await client.auth.signOut({scope:"local"});
   if(error)throw error;
   syncAuthMenu(null);
   document.querySelector("#accountMenu")?.classList.add("hidden");
   document.querySelector("#androidAccountMenu")?.classList.remove("open");
   document.querySelector("#androidDrawer")?.classList.remove("open");
   if(switching){open();toast("Choose another account to continue.");}
   else toast("Signed out. Sign in is now available.");
  }catch(err){toast(err.message||"Sign out failed. Please try again.");}
  finally{b.disabled=false;}
 },true);
 function syncAuthMenu(session){
  const user=session?.user||null, signed=!!user;
  const gate=document.querySelector("#ngSignedOutGate");
  if(gate){gate.classList.toggle("open",!signed);gate.setAttribute("aria-hidden",signed?"true":"false");}
  document.body.classList.toggle("ng-signed-out",!signed);
  const meta=user?.user_metadata||{};
  const email=user?.email||user?.phone||"";
  const fullName=meta.full_name||meta.name||meta.user_name||email||"Account";
  const initials=String(fullName).trim().split(/\\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase()||"NG";
  document.querySelectorAll("[data-ng-auth-open]").forEach(b=>{
   b.innerHTML="<span>↪</span>Sign in / Create account";
   b.hidden=signed;b.style.display=signed?"none":"";
  });
  document.querySelectorAll('[data-account-action="signout"],[data-android-account-action="signout"]').forEach(b=>{
   b.hidden=false;b.style.display="flex";b.disabled=false;
  });
  document.querySelectorAll('[data-account-action="switch"],[data-android-account-action="switch"]').forEach(b=>{
   b.hidden=false;b.style.display="flex";
  });
  document.querySelectorAll("[data-ng-user-name]").forEach(n=>n.textContent=signed?fullName:"Not signed in");
  document.querySelectorAll("[data-ng-user-email]").forEach(n=>n.textContent=signed?email:"Sign in to your workspace");
  document.querySelectorAll("[data-ng-avatar]").forEach(n=>n.textContent=signed?initials:"NG");
 }
 // Start in a safe logged-out presentation until Supabase confirms the session.
 syncAuthMenu(null);
 client.auth.onAuthStateChange((_event,session)=>{syncAuthMenu(session);});
 client.auth.getSession().then(({data,error})=>{
  if(error){syncAuthMenu(null);return;}
  syncAuthMenu(data?.session||null);
  // Session restoration is silent; do not cover the home screen with a toast.
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();