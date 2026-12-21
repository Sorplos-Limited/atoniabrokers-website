/* Staff sign-in for the admin dashboard. Talks to the Atonia back office API
   (atonia-brokers-backend): POST /v1/auth/login, /v1/auth/login/verify,
   /v1/auth/refresh, /v1/auth/logout, /v1/auth/change-password and GET /v1/me.

   Every call says X-Client-Type: web, so the API keeps the refresh token in an
   httpOnly cookie (atonia_refresh, path /v1/auth) that script can't read, and
   leaves it out of the response. Only the short-lived access token and the
   staff record are kept, in sessionStorage, so they go when the tab closes.
   This page check only decides what the browser shows: the files themselves are
   public, so anything secret must come from the API, which checks the token on
   every call. */
(()=>{
const KEY='atoniaStaffSession';
// Same server in production; the Go API on port 8080 while testing with Live
// Server. Same host name as the page, so the SameSite=Strict cookie counts as
// same-site: a page on localhost calling 127.0.0.1 would never get it back.
const API=window.ATONIA_API??(location.port==='5501'?location.protocol+'//'+location.hostname+':8080':'');
const ROLES={super_admin:'Super admin',compliance_officer:'Compliance officer',account_executive:'Account executive',finance_officer:'Finance officer',claims_officer:'Claims officer',viewer:'Viewer'};

const load=()=>{try{return JSON.parse(sessionStorage.getItem(KEY))}catch(_){return null}};
const save=s=>{try{s?sessionStorage.setItem(KEY,JSON.stringify(s)):sessionStorage.removeItem(KEY)}catch(_){}};

class ApiError extends Error{constructor(msg,status,field){super(msg);this.status=status;this.field=field}}

// The API answers errors as {status,title,detail,field}. Turn them into sentences people can act on.
const say=(status,j,path)=>{
 if(status===401&&path==='/v1/auth/login')return 'That email and password don’t match. Check them and try again.';
 if(status===401&&path==='/v1/auth/login/verify')return 'That code isn’t right, or it has expired. Check the newest email from Atonia, or sign in again for a new code.';
 if(status===401)return 'Your session expired. Sign in again.';
 // The API locks an account for 15 minutes after five wrong passwords or codes.
 if(status===423||/locked|failed sign-ins/i.test(j.detail||''))return 'This account is locked after too many attempts. Wait 15 minutes, then try again.';
 if(status===429)return 'Too many sign-in attempts. Wait a few minutes and try again.';
 if(status===403)return j.detail?j.detail[0].toUpperCase()+j.detail.slice(1)+'.':'This account can’t use the dashboard.';
 if(j.detail)return j.detail[0].toUpperCase()+j.detail.slice(1)+(/[.!?]$/.test(j.detail)?'':'.');
 return 'Something went wrong on our side. Try again in a moment.';
};

const request=async(path,{method='GET',body,token}={})=>{
 let r;
 // credentials:'include' sends and accepts the refresh cookie when the API is on another port or subdomain.
 try{r=await fetch(API+path,{method,credentials:'include',headers:{'X-Client-Type':'web',...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined})}
 catch(_){throw new ApiError('We can’t reach the Atonia server. Check your connection, or that the API is running.',0)}
 if(r.status===204)return null;
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new ApiError(say(r.status,j,path),r.status,j.field);
 return j;
};

const keep=s=>{save({access:s.access_token,expires:s.access_expires_at,staff:s.staff});return s.staff};

/* Resolves to {staff} when signed in, or to {challenge,sentTo,expiresAt} when
   the API wants the six-digit code it has just emailed (STAFF_TWO_STEP on).
   Then call verify with the challenge and the code. */
const login=async(email,password)=>{
 const j=await request('/v1/auth/login',{method:'POST',body:{email:email.trim(),password}});
 if(j.two_step_required){save(null);return{challenge:j.challenge,sentTo:j.sent_to,expiresAt:j.expires_at}}
 return{staff:keep(j)};
};

const verify=async(challenge,code)=>keep(await request('/v1/auth/login/verify',{method:'POST',body:{challenge,code:code.trim()}}));

/* The refresh token travels only in the cookie, so there is no body. If two
   tabs refresh at once the API refuses the slower one without ending the
   session, and by then the cookie holds the newer token, so try once more. */
let refreshing=null;
const refresh=()=>refreshing??=(async()=>{
 try{return keep(await request('/v1/auth/refresh',{method:'POST'}))}
 catch(e){if(e.status!==401)throw e;await new Promise(r=>setTimeout(r,300));return keep(await request('/v1/auth/refresh',{method:'POST'}))}
})().finally(()=>{refreshing=null});

// Calls the API with the stored token, renewing it once if it has expired.
const call=async(path,opts={})=>{
 const s=load();if(!s)throw new ApiError('Your session expired.',401);
 try{return await request(path,{...opts,token:s.access})}
 catch(e){if(e.status!==401)throw e;await refresh();return request(path,{...opts,token:load().access})}
};

// Changing the password ends every session on the server, so sign in again with
// the new one. Resolves like login: with two-step on, that means a new code.
const changePassword=async(current,next)=>{
 const email=load().staff.email;
 await call('/v1/auth/change-password',{method:'POST',body:{current_password:current,new_password:next}});
 return login(email,next);
};

// The API reads the refresh token from the cookie, ends that session and clears the cookie.
const signOut=async()=>{save(null);try{await request('/v1/auth/logout',{method:'POST'})}catch(_){}};

// Only same-site dashboard addresses, so a crafted link can't send someone elsewhere after sign-in.
const safeNext=n=>typeof n==='string'&&/^admin\.html(#\/[\w\-\/]*)?$/.test(n)?n:'admin.html';
const toLogin=why=>{location.replace('admin-login.html?'+new URLSearchParams({...(why?{why}:{}),next:'admin.html'+location.hash}))};

window.AtoniaAuth={login,verify,changePassword,signOut,call,load,safeNext,roleLabel:r=>ROLES[r]||r};

/* On the dashboard: send anyone without a session to sign in, show who is signed in,
   then confirm the session with the API in the background. */
if(document.body&&document.body.hasAttribute('data-signin-required')){
 const s=load();
 if(!s||!s.staff||s.staff.must_change_password){document.documentElement.style.visibility='hidden';toLogin();return}
 const D=window.ATONIA_ADMIN;
 if(D)D.me=Object.assign({},D.me,{name:s.staff.full_name||s.staff.email,email:s.staff.email,role:ROLES[s.staff.role]||s.staff.role});
 call('/v1/me').then(j=>{if(j&&j.staff){const x=load();x.staff=j.staff;save(x)}})
  .catch(e=>{if(e.status===401||e.status===403){save(null);toLogin('expired')}});
 document.addEventListener('click',async e=>{if(!e.target.closest('[data-signout]'))return;e.preventDefault();await signOut();location.replace('admin-login.html?why=out')});
}
})();
