/* Insurer Portal sign-in and registration. Talks to the Atonia API
   (atonia-brokers-backend): POST /v1/partner/register, /v1/partner/auth/login,
   /login/verify, /refresh, /logout, /forgot-password, /reset-password,
   /set-password and GET /v1/partner/me.

   Portal accounts are separate from staff accounts: their own routes, their own
   token type and their own refresh cookie (atonia_partner_refresh, path
   /v1/partner/auth), so a portal session never opens the admin dashboard.

   Every call says X-Client-Type: web, so the refresh token stays in that
   httpOnly cookie, out of reach of script. Only the short-lived access token,
   the user and the company are kept, in sessionStorage, so they go when the
   tab closes. This only decides what the browser shows: the pages are public
   files, and anything real comes from the API, which checks the token on
   every call. */
(()=>{
const KEY='atoniaPortalSession';
// Same server in production; the Go API on port 8080 while testing with Live
// Server. Same host name as the page, so the SameSite=Strict cookie counts as
// same-site: a page on localhost calling 127.0.0.1 would never get it back.
const API=window.ATONIA_API??(location.port==='5501'?location.protocol+'//'+location.hostname+':8080':'');
const ROLES={company_admin:'Company Admin',underwriter:'Underwriter',claims_officer:'Claims Officer',finance_officer:'Finance Officer'};

const load=()=>{try{return JSON.parse(sessionStorage.getItem(KEY))}catch(_){return null}};
const save=s=>{try{s?sessionStorage.setItem(KEY,JSON.stringify(s)):sessionStorage.removeItem(KEY)}catch(_){}};

class ApiError extends Error{constructor(msg,status,field){super(msg);this.status=status;this.field=field}}

const sentence=d=>d[0].toUpperCase()+d.slice(1)+(/[.!?]$/.test(d)?'':'.');
// The API answers errors as {status,title,detail,field}. Turn them into sentences people can act on.
const say=(status,j,path)=>{
 if(status===401&&path==='/v1/partner/auth/login')return 'That email and password don’t match. Check them and try again. If you’ve just registered, set your password from the email first.';
 if(status===401&&path==='/v1/partner/auth/login/verify')return 'That code isn’t right, or it has expired. Check the newest email from Atonia, or sign in again for a new code.';
 if(status===401)return 'Your session expired. Sign in again.';
 // The API locks an account for 15 minutes after five wrong passwords or codes.
 if(/locked|failed sign-ins/i.test(j.detail||''))return 'This account is locked after too many attempts. Wait 15 minutes, then try again.';
 if(status===429&&path==='/v1/partner/register')return 'Too many registrations from this connection. Try again in an hour.';
 if(status===429)return 'Too many attempts. Wait a few minutes and try again.';
 if(j.detail&&status<500)return sentence(j.detail);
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

const keep=s=>{save({access:s.access_token,expires:s.access_expires_at,user:s.user,company:s.company});return s};

// Resolves to {user,company} when signed in, or to {challenge,sentTo,expiresAt}
// when the API wants the six-digit code it has just emailed. Then call verify.
const login=async(email,password)=>{
 const j=await request('/v1/partner/auth/login',{method:'POST',body:{email:email.trim(),password}});
 if(j.two_step_required){save(null);return{challenge:j.challenge,sentTo:j.sent_to,expiresAt:j.expires_at}}
 return keep(j);
};
const verify=async(challenge,code)=>keep(await request('/v1/partner/auth/login/verify',{method:'POST',body:{challenge,code:code.trim()}}));

// The refresh token travels only in the cookie. If two tabs refresh at once the
// API refuses the slower one without ending the session, so try once more.
let refreshing=null;
const refresh=()=>refreshing??=(async()=>{
 try{return keep(await request('/v1/partner/auth/refresh',{method:'POST'}))}
 catch(e){if(e.status!==401)throw e;await new Promise(r=>setTimeout(r,300));return keep(await request('/v1/partner/auth/refresh',{method:'POST'}))}
})().finally(()=>{refreshing=null});

// Calls the API with the stored token, renewing it once if it has expired.
const call=async(path,opts={})=>{
 const s=load();if(!s)throw new ApiError('Your session expired.',401);
 try{return await request(path,{...opts,token:s.access})}
 catch(e){if(e.status!==401)throw e;await refresh();return request(path,{...opts,token:load().access})}
};

const register=form=>request('/v1/partner/register',{method:'POST',body:form});
const forgot=email=>request('/v1/partner/auth/forgot-password',{method:'POST',body:{email:email.trim()}});
const reset=(email,code,password)=>request('/v1/partner/auth/reset-password',{method:'POST',body:{email:email.trim(),code:code.trim(),new_password:password}});
const setPassword=(token,password)=>request('/v1/partner/auth/set-password',{method:'POST',body:{token,new_password:password}});
// The API reads the refresh token from the cookie, ends that session and clears the cookie.
const signOut=async()=>{save(null);try{await request('/v1/partner/auth/logout',{method:'POST'})}catch(_){}};

// The API's rule: 12 characters at least, 72 bytes at most (bcrypt's limit).
const passwordProblem=p=>p.length<12?'Use at least 12 characters.':new TextEncoder().encode(p).length>72?'Use at most 72 bytes (fewer characters if you use symbols or accents).':'';

// Only portal addresses, so a crafted link can't send someone elsewhere after sign-in.
const safeNext=n=>typeof n==='string'&&/^portal\.html(#\/[\w\-\/]*)?$/.test(n)?n:'portal.html';

window.AtoniaPortalAuth={register,login,verify,refresh,call,forgot,reset,setPassword,signOut,load,save,safeNext,passwordProblem,roleLabel:r=>ROLES[r]||r,ApiError};
})();
