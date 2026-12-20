/* Admin dashboard: sections are described in VIEWS below; each one gets search, filter, details and actions. */
{
const D=window.ATONIA_ADMIN,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const naira=n=>'₦'+Math.round(n).toLocaleString('en-GB');
const short=n=>n>=1e6?'₦'+(n/1e6).toFixed(n%1e6?1:0)+'m':n?'₦'+n/1e3+'k':'₦0';
const day=d=>{const [y,m,x]=d.slice(0,10).split('-');return +x+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]+' '+y+d.slice(10)};
const ico=n=>`<svg aria-hidden="true"><use href="#a-${n}"/></svg>`;
const TONE={ok:['Active','Approved','Confirmed','Paid','Replied','Resolved','Published','Shown'],warn:['New','Open','Pending','Awaiting review','Awaiting insurer','Awaiting payment','Awaiting approval','Ready to pay','In review','Invited'],bad:['Flagged','Rejected','Declined','Overdue','Cancelled','Suspended']};
const st=s=>`<span class="a-st ${Object.keys(TONE).find(k=>TONE[k].includes(s))||''}">${esc(s)}</span>`;
const sum=(a,k)=>a.reduce((t,x)=>t+x[k],0);
const act=(label,to,from,kind='navy')=>({label,to,from,kind});

/* cols: [label, key, type]. First column opens the details panel. */
const VIEWS={
 enquiries:{t:'Enquiries',icon:'mail',rows:()=>D.enquiries,one:'enquiry',intro:'Messages from the website contact form and cover check.',cols:[['Name','name','main','company'],['Topic','topic'],['Came from','source'],['Received','date','date'],['Status','status','st']],more:[['Email','email'],['Message','message']],acts:[act('Mark as replied','Replied',['New']),act('Close','Closed',['New','Replied'],'line')]},
 customers:{t:'Customers',icon:'users',rows:()=>D.customers,one:'customer',intro:'Businesses and private clients.',cols:[['Customer','name','main','contact'],['Type','type'],['Policies',r=>D.policies.filter(p=>p.customer===r.name).length,'num'],['Customer since','since','date'],['Status','status','st']],more:[['Email','email'],['Phone','phone']],acts:[act('Make inactive','Inactive',['Active'],'line'),act('Make active','Active',['Inactive'])]},
 checks:{t:'Checks',icon:'check',rows:()=>D.checks,one:'check',intro:'Photos sent before payment, and customers who declared a public office.',cols:[['Customer','customer','main'],['Check','kind'],['Sent','date','date'],['Status','status','st']],more:[['Details','detail']],acts:[act('Approve','Approved',['Awaiting review']),act('Reject','Rejected',['Awaiting review'],'danger')]},
 policies:{t:'Policies',icon:'policy',rows:()=>D.policies,one:'policy',intro:'Every policy booked, newest first.',cols:[['Policy','id','main','customer'],['Product','product'],['Premium','premium','money'],['Booked','date','date'],['Status','status','st']],more:[['Insurer','insurer'],['Marketer','marketer']],acts:[act('Insurer has confirmed','Active',['Awaiting insurer']),act('Cancel policy','Cancelled',['Active','Awaiting insurer','Awaiting payment'],'danger')]},
 products:{t:'Products',icon:'box',rows:()=>D.products,one:'product',intro:'The covers described on the website.',cols:[['Product','name','main'],['Group','group'],['Status','status','st']],more:[],page:1,acts:[act('Hide from website','Hidden',['Shown'],'line'),act('Show on website','Shown',['Hidden'])]},
 payments:{t:'Payments',icon:'wallet',rows:()=>D.payments,one:'payment',intro:'Premium payments, newest first.',cols:[['Payment','id','main','customer'],['Policy','policy'],['Method','method'],['Amount','amount','money'],['Date','date','date'],['Status','status','st']],more:[['Why it was flagged','reason']],acts:[act('Confirm payment','Confirmed',['Pending','Flagged']),act('Flag for review','Flagged',['Pending'],'line'),act('Refund','Refunded',['Flagged'],'danger')]},
 flagged:{t:'Flagged',icon:'alert',rows:()=>D.payments.filter(p=>p.status==='Flagged'),one:'flagged payment',intro:'Payments that need a person to look at them.',nofilter:1,cols:[['Payment','id','main','customer'],['Why','reason'],['Amount','amount','money'],['Date','date','date'],['Status','status','st']],more:[['Policy','policy'],['Method','method']],acts:[act('Confirm payment','Confirmed',['Flagged']),act('Refund','Refunded',['Flagged'],'danger')],empty:['Nothing is flagged','Payments that need a manual review will appear here.']},
 commissions:{t:'Commissions',icon:'coin',rows:()=>D.commissions,one:'commission',intro:'Commission due to marketers on confirmed payments.',cols:[['Commission','id','main','marketer'],['Policy','policy'],['Amount','amount','money'],['Earned','date','date'],['Status','status','st']],more:[],acts:[act('Mark as paid','Paid',['Ready to pay'])]},
 marketers:{t:'Marketers',icon:'badge',rows:()=>D.marketers,one:'marketer',intro:'People who bring in business.',cols:[['Marketer','name','main','code'],['Policies',r=>D.policies.filter(p=>p.marketer===r.name).length,'num'],['Commission earned',r=>sum(D.commissions.filter(c=>c.marketer===r.name),'amount'),'money'],['Status','status','st']],more:[['Email','email'],['Joined','joined','date']],acts:[act('Approve','Active',['Awaiting approval']),act('Suspend','Suspended',['Active'],'danger'),act('Reactivate','Active',['Suspended'])]},
 partners:{t:'Partners',icon:'link',rows:()=>D.partners,one:'partner',intro:'Applications from the website partners page.',cols:[['Organisation','org','main','contact'],['Type','type'],['Applied','date','date'],['Status','status','st']],more:[['Email','email'],['Message','message']],acts:[act('Approve','Approved',['New','In review']),act('Start review','In review',['New'],'line'),act('Decline','Declined',['New','In review'],'danger')]},
 audit:{t:'Audit Log',icon:'clock',rows:()=>D.audit,one:'entry',many:'entries',intro:'Who did what, and when.',filter:'area',cols:[['Action','action','main'],['Person','who'],['Area','area'],['Time','when','date']],more:[],acts:[]},
 notifications:{t:'Notifications',icon:'bell'},
 insights:{t:'Insights',icon:'note',rows:()=>D.posts,one:'article',intro:'Articles on the website Insights page.',cols:[['Article','title','main'],['Status','status','st']],more:[],page:1,acts:[act('Move to draft','Draft',['Published'],'line'),act('Publish','Published',['Draft'])]},
 careers:{t:'Careers',icon:'case',rows:()=>D.careers,one:'application',intro:'People who have applied to work at Atonia.',cols:[['Applicant','name','main'],['Role','role'],['Applied','date','date'],['Status','status','st']],more:[['Email','email']],acts:[act('Start review','In review',['New']),act('Close','Closed',['New','In review'],'line')]},
 support:{t:'Support',icon:'help',rows:()=>D.tickets,one:'ticket',intro:'Reply within 24 hours; resolve complaints within 14 days.',cols:[['Ticket','subject','main','customer'],['Deadline','deadline'],['Opened','date','date'],['Status','status','st']],more:[['Details','detail']],acts:[act('Mark as resolved','Resolved',['Open','Overdue'])]}
};
const ORDER=['dashboard','enquiries','customers','checks','policies','products','payments','flagged','commissions','marketers','partners','audit','notifications','insights','careers','support','settings'];
const count={enquiries:()=>D.enquiries.filter(x=>x.status==='New').length,checks:()=>D.checks.filter(x=>x.status==='Awaiting review').length,flagged:()=>D.payments.filter(x=>x.status==='Flagged').length,partners:()=>D.partners.filter(x=>x.status==='New').length,support:()=>D.tickets.filter(x=>['Open','Overdue'].includes(x.status)).length,notifications:()=>D.notifications.filter(x=>x.un).length};
const value=(r,c)=>typeof c[1]==='function'?c[1](r):r[c[1]];
const show=(v,type)=>type==='money'?naira(v):type==='date'?day(v):v;

let cur='dashboard',sub='',q='',f='',toastT;
const now=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`};
const log=(action,area)=>{const e={id:'LOG-'+(901+D.audit.length),when:now(),who:D.me.name,action,area};D.audit.unshift(e);return e};
const toast=(msg,undo)=>{const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button type="button">Undo</button>':''}`;if(undo)t.querySelector('button').onclick=()=>{undo();t.classList.remove('show')};t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),6000)};

const nav=()=>{
 $('#nav').innerHTML=ORDER.map(k=>{const v=VIEWS[k]||{dashboard:{t:'Dashboard',icon:'home'},settings:{t:'Settings',icon:'gear'}}[k],n=count[k]?count[k]():0;
  return `<a href="#/${k}" ${k===cur?'aria-current="page"':''}>${ico(v.icon)}${v.t}${n?`<em aria-label="${n} need attention">${n}</em>`:''}</a>`}).join('')+`<a href="index.html">${ico('out')}View website</a>`;
 $('#belldot').hidden=!count.notifications();$('#bell').setAttribute('aria-label',`Notifications, ${count.notifications()} unread`);
 $$('[data-initials]').forEach(e=>e.textContent=D.me.name.split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase());
 $$('[data-name]').forEach(e=>e.textContent=D.me.name);$$('[data-email]').forEach(e=>e.textContent=D.me.email);
};

/* tables */
const table=(key,rows)=>{const v=VIEWS[key];
 if(!rows.length){const e=q||f?['No matches','Try a different search or filter.']:v.empty||['Nothing here yet',''];return `<div class="a-empty"><b>${e[0]}</b>${e[1]}</div>`}
 return `<table class="a-t"><thead><tr>${v.cols.map(c=>`<th scope="col" class="${['money','num'].includes(c[2])?'num':''}">${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr data-id="${esc(r.id)}" data-view="${key}">${v.cols.map(c=>{const x=value(r,c);
  return `<td data-l="${c[0]}" class="${['money','num'].includes(c[2])?'num':c[2]==='date'?'nw':''}">${c[2]==='main'?`<button class="open" type="button">${esc(x)}</button>${c[3]&&r[c[3]]?`<small>${esc(r[c[3]])}</small>`:''}`:c[2]==='st'?st(x):esc(show(x,c[2]))}</td>`}).join('')}</tr>`).join('')}</tbody></table>`};
const filtered=()=>{const v=VIEWS[cur],k=v.filter||'status';return v.rows().filter(r=>(!f||r[k]===f)&&(!q||Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase())))};
const fillList=()=>{const r=filtered(),v=VIEWS[cur];$('#list').innerHTML=table(cur,r);$('#n').textContent=`${r.length} ${r.length===1?v.one:v.many||(/[^aeiou]y$/.test(v.one)?v.one.slice(0,-1)+'ies':v.one+'s')}`;const x=$('#csv');if(x)x.disabled=!r.length};
const list=()=>{const v=VIEWS[cur],k=v.filter||'status',opts=[...new Set(v.rows().map(r=>r[k]))];
 $('#view').innerHTML=`<section class="a-card"><header><p>${v.intro}</p><span class="a-sub" id="n" aria-live="polite"></span></header><div class="a-tools"><label class="a-search">${ico('search')}<input type="search" id="q" placeholder="Search" aria-label="Search ${v.t.toLowerCase()}" value="${esc(q)}"></label>${v.nofilter?'':`<select id="f" aria-label="Filter by ${k}"><option value="">${k==='area'?'All areas':'All statuses'}</option>${opts.map(o=>`<option ${o===f?'selected':''}>${esc(o)}</option>`).join('')}</select>`}<button class="btn line" id="csv" type="button">${ico('down')}Export CSV</button></div><div id="list"></div></section>`;
 $('#q').oninput=e=>{q=e.target.value.trim();fillList()};if($('#f'))$('#f').onchange=e=>{f=e.target.value;fillList()};$('#csv').onclick=csv;fillList()};
const csv=()=>{const v=VIEWS[cur],cols=[...v.cols.flatMap(c=>c[3]?[c,[c[3][0].toUpperCase()+c[3].slice(1),c[3]]]:[c]),...v.more];
 const cell=x=>{let s=String(x??'');if(/^[=+\-@\t\r]/.test(s)&&!/^[+-]?[\d\s.]+$/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`};
 const txt='﻿'+[cols.map(c=>cell(c[0])),...filtered().map(r=>cols.map(c=>cell(value(r,c))))].map(r=>r.join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv'}));a.download=`atonia-${cur}-sample.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('CSV file exported')};

/* details panel */
const dlg=$('#drawer');
const openRow=(key,id)=>{const v=VIEWS[key],r=v.rows().find(x=>x.id===id);if(!r)return;
 const main=v.cols[0],acts=v.acts.filter(a=>a.from.includes(r.status));
 const line=c=>{const x=value(r,c);return x===''||x==null?'':`<div><dt>${c[0]}</dt><dd>${c[0]==='Email'?`<a href="mailto:${esc(x)}">${esc(x)}</a>`:esc(show(x,c[2]))}</dd></div>`};
 dlg.innerHTML=`<header><div><h2 id="dtitle">${esc(value(r,main))}</h2>${r.status?st(r.status):''}</div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body"><dl>${main[1]!=='id'?line(['Reference','id']):''}${main[3]?line([main[3][0].toUpperCase()+main[3].slice(1),main[3]]):''}${v.cols.slice(1).filter(c=>c[2]!=='st').map(line).join('')}${v.more.map(line).join('')}</dl>${v.page?`<p style="margin-top:20px"><a class="a-link" href="${esc(r.page)}">View on the website</a></p>`:''}</div>${acts.length?`<footer>${acts.map((a,i)=>`<button class="btn ${a.kind}" type="button" data-i="${i}">${a.label}</button>`).join('')}</footer>`:''}`;
 dlg.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const a=acts[b.dataset.i],old=r.status,pol=key==='payments'||key==='flagged'?D.policies.find(p=>p.id===r.policy):null,oldP=pol&&pol.status;
  r.status=a.to;if(pol&&a.to==='Confirmed'&&oldP==='Awaiting payment')pol.status='Awaiting insurer';if(pol&&a.to==='Refunded')pol.status='Cancelled';
  const name=value(r,main),e=log(`${a.label}: ${name}`,v.t);dlg.close();refresh();
  toast(`${name} is now ${a.to.toLowerCase()}`,()=>{r.status=old;if(pol)pol.status=oldP;D.audit.splice(D.audit.indexOf(e),1);refresh()})});
 dlg.showModal()};
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))dlg.close()});
const refresh=()=>{nav();if(cur==='dashboard')dash();else if(VIEWS[cur]&&VIEWS[cur].rows){if(f&&!VIEWS[cur].rows().some(r=>r[VIEWS[cur].filter||'status']===f))f='';list()}else if(cur==='settings')settings()};

/* dashboard */
const dash=()=>{
 const months=['2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'],names=['Jul','Aug','Sep','Oct','Nov','Dec'];
 const tot=months.map(m=>sum(D.payments.filter(p=>p.status==='Confirmed'&&p.date.startsWith(m)),'amount')),top=Math.max(2e6,Math.ceil(Math.max(...tot)/2e6)*2e6),H=innerWidth>1180?312:210;
 const active=D.policies.filter(p=>p.status==='Active').length,wait=D.policies.filter(p=>p.status==='Awaiting insurer').length,due=D.commissions.filter(c=>c.status==='Ready to pay');
 const todo=[['flagged',count.flagged(),'Flagged payments','Need a manual review'],['checks',count.checks(),'Customer checks','Waiting for your decision'],['partners',count.partners(),'Partner applications','New and not yet reviewed'],['support',count.support(),'Support tickets','Open or past their deadline'],['policies',wait,'Paid policies','Waiting for the insurer to confirm']].filter(t=>t[1]);
 $('#view').innerHTML=`<div class="a-kpis">
  <a class="a-kpi" href="#/payments"><span>Premium confirmed in December</span><b>${naira(tot[5])}</b><small>November: ${naira(tot[4])}</small></a>
  <a class="a-kpi" href="#/policies"><span>Active policies</span><b>${active}</b><small>${wait} waiting for the insurer</small></a>
  <a class="a-kpi" href="#/enquiries"><span>New enquiries</span><b>${count.enquiries()}</b><small>${D.enquiries.length} in total</small></a>
  <a class="a-kpi" href="#/commissions"><span>Commission ready to pay</span><b>${naira(sum(due,'amount'))}</b><small>Across ${due.length} ${due.length===1?'policy':'policies'}</small></a></div>
 <div class="a-two"><section class="a-card"><header><h2>Premium confirmed by month</h2><button class="a-link" id="tog" type="button" aria-expanded="false">Show as table</button></header>
  <div id="chart"><div class="a-plot" style="height:${H}px"><div class="y">${[0,.5,1].map(x=>`<span style="bottom:${x*(H-20)}px">${short(top*x)}</span>`).join('')}</div><div class="area">${[.5,1].map(x=>`<i style="bottom:${x*(H-20)}px"></i>`).join('')}${tot.map((v,i)=>{const h=v/top*(H-20);return `<button type="button" class="a-col" aria-label="${names[i]} 2026: ${naira(v)}"><b style="height:${h}px"></b><span style="bottom:${Math.min(h,H-64)}px">${names[i]} 2026<br><strong>${naira(v)}</strong></span></button>`}).join('')}</div></div><div class="a-x" aria-hidden="true">${names.map(n=>`<span>${n}</span>`).join('')}</div></div>
  <div id="ctable" hidden><table class="a-t"><thead><tr><th scope="col">Month</th><th scope="col" class="num">Premium confirmed</th></tr></thead><tbody>${tot.map((v,i)=>`<tr><td>${names[i]} 2026</td><td class="num" data-l="Premium">${naira(v)}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="a-card"><header><h2>Needs your attention</h2></header>${todo.length?`<div class="a-todo">${todo.map(t=>`<a href="#/${t[0]}"><span class="n">${t[1]}</span><span><b>${t[2]}</b><small>${t[3]}</small></span>${ico('chev')}</a>`).join('')}</div>`:'<div class="a-empty"><b>All clear</b>Nothing needs you right now.</div>'}</section></div>
 <section class="a-card"><header><h2>Latest policies</h2><a class="a-link" href="#/policies">See all policies</a></header>${table('policies',D.policies.slice(0,5))}</section>`;
 $('#tog').onclick=e=>{const o=$('#ctable').hidden;$('#ctable').hidden=!o;$('#chart').hidden=o;e.target.textContent=o?'Show as chart':'Show as table';e.target.setAttribute('aria-expanded',o)}};

/* notifications */
const notes=()=>{$('#view').innerHTML=`<section class="a-card"><header><p>Alerts about payments, checks, partners and tickets.</p><span style="display:flex;gap:18px;flex-wrap:wrap"><button class="a-link" id="allread" type="button">Mark all as read</button><a class="a-link" href="#/settings/notifications">Preferences</a></span></header><div class="a-feed">${D.notifications.map((n,i)=>`<button type="button" data-n="${i}" class="${n.un?'un':''}"><i></i><span><b>${esc(n.t)}</b><small>${n.un?'Unread':'Read'}</small></span><small>${day(n.d)}</small></button>`).join('')}</div></section>`;
 $('#allread').onclick=()=>{D.notifications.forEach(n=>n.un=false);nav();notes()};
 $$('[data-n]').forEach(b=>b.onclick=()=>{const n=D.notifications[b.dataset.n];n.un=false;location.hash='#/'+n.to})};

/* settings */
const TABS=[['profile','Profile'],['notifications','Notifications'],['security','Security'],['users','User Management'],['roles','Roles & Permissions'],['providers','Providers']];
const PREFS=[['New policy bookings','Get notified when a new policy is purchased'],['Payment confirmations','Get notified when payments are confirmed'],['Flagged transactions','Get notified when payments require manual review'],['Commission payouts','Get notified when commissions are ready to pay'],['System alerts','Insurers registering, and insurers slow to confirm paid policies'],['Website enquiries','Get notified when someone sends the contact form'],['Partner applications','Get notified when an organisation applies to partner with us'],['Career applications','Get notified when someone applies for a role'],['Support tickets','New tickets, and tickets past their 24-hour or 14-day deadline'],['Customer checks','Photos sent before payment, and customers who declared a public office']];
let prefs=PREFS.map(()=>true);try{const s=JSON.parse(localStorage.getItem('atoniaAdminPrefs'));if(Array.isArray(s)&&s.length===PREFS.length)prefs=s.map(Boolean)}catch(_){}
const fld=(id,l,v='',t='text',x='')=>`<div class="field"><label for="${id}">${l}</label><input id="${id}" type="${t}" value="${esc(v)}" ${x}></div>`;
const simple=(rows,cols,btn)=>`<table class="a-t"><thead><tr>${cols.map(c=>`<th scope="col">${c[0]}</th>`).join('')}<th scope="col"><span style="position:absolute;clip-path:inset(50%)">Action</span></th></tr></thead><tbody>${rows.map((r,i)=>`<tr>${cols.map((c,j)=>`<td data-l="${c[0]}">${c[2]==='st'?st(r[c[1]]):j?esc(r[c[1]]):`<b style="font-weight:600">${esc(r[c[1]])}</b>${c[2]?`<small>${esc(r[c[2]])}</small>`:''}`}</td>`).join('')}<td data-l="Action" class="num">${btn(r,i)}</td></tr>`).join('')}</tbody></table>`;
const settings=()=>{const tab=TABS.some(t=>t[0]===sub)?sub:'profile';
 const P={
 profile:()=>`<h2>Your profile</h2><p class="a-sub" style="margin-top:6px">How you appear to other people in the admin.</p><form id="pf"><div class="a-form">${fld('p1','Full name',D.me.name,'text','required')}${fld('p2','Role',D.me.role,'text','disabled')}${fld('p3','Email',D.me.email,'email','required')}${fld('p4','Phone',D.me.phone,'tel')}</div><div class="a-foot"><button class="btn navy">Save Profile</button></div></form>`,
 notifications:()=>`<h2>Notification Preferences</h2><p class="a-sub" style="margin-top:6px">Choose what notifications you receive.</p><form id="nf"><div class="a-prefs">${PREFS.map((p,i)=>`<label><input type="checkbox" ${prefs[i]?'checked':''}><span><b>${p[0]}</b><small>${p[1]}</small></span></label>`).join('')}</div><div class="a-foot"><button class="btn navy">Save Preferences</button></div></form>`,
 security:()=>`<h2>Password and sign-in</h2><p class="a-note">These controls switch on once a login is connected. Until then, nobody signs in to this page and there is no password to change.</p><div class="a-form">${fld('s1','Current password','','password','disabled')}<div></div>${fld('s2','New password','','password','disabled')}${fld('s3','Repeat new password','','password','disabled')}</div><div class="a-prefs"><label><input type="checkbox" disabled><span><b>Two-step verification</b><small>Ask for a code from your phone as well as your password</small></span></label></div><div class="a-foot"><button class="btn navy" disabled>Update Password</button></div>`,
 users:()=>`<header style="display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:18px"><div><h2>User Management</h2><p class="a-sub" style="margin-top:6px">People who can use this dashboard.</p></div><button class="btn navy" id="inv" type="button">Invite a user</button></header>${simple(D.users,[['Name','name','email'],['Role','role'],['Status','status','st']],(r,i)=>r.role==='Owner'?'<small>Cannot be removed</small>':`<button class="a-link" type="button" data-u="${i}">${r.status==='Suspended'?'Restore':r.status==='Invited'?'Cancel invite':'Suspend'}</button>`)}`,
 roles:()=>`<h2>Roles & Permissions</h2><p class="a-sub" style="margin:6px 0 18px">What each role can do. Owners always have full access.</p><form id="rf"><div class="a-scroll"><table class="a-t a-matrix"><thead><tr><th scope="col">Permission</th>${D.roles.names.map(n=>`<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${D.roles.perms.map((p,i)=>`<tr><td>${p[0]}</td>${p[1].map((v,j)=>`<td><input type="checkbox" data-p="${i},${j}" aria-label="${D.roles.names[j]}: ${p[0]}" ${v?'checked':''} ${j?'':'disabled'}></td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="a-foot"><button class="btn navy">Save Permissions</button></div></form>`,
 providers:()=>`<h2>Providers</h2><p class="a-sub" style="margin:6px 0 18px">Insurers you work with, and how quickly they reply.</p>${simple(D.providers,[['Insurer','name','contact'],['Usual reply time','reply'],['Status','status','st']],(r,i)=>`<button class="a-link" type="button" data-v="${i}">${r.status==='Active'?'Pause':r.status==='Paused'?'Resume':'Approve'}</button>`)}`};
 $('#view').innerHTML=`<nav class="a-tabs" aria-label="Settings">${TABS.map(t=>`<a href="#/settings/${t[0]}" ${t[0]===tab?'aria-current="page"':''}>${esc(t[1])}</a>`).join('')}</nav><section class="a-card">${P[tab]()}</section>`;
 const on=$('.a-tabs [aria-current]'),tb=$('.a-tabs');tb.scrollLeft=on.offsetLeft-tb.offsetLeft-20;
 const form=(id,fn)=>{const x=$(id);if(x)x.onsubmit=e=>{e.preventDefault();fn()}};
 form('#pf',()=>{D.me.name=$('#p1').value.trim()||D.me.name;D.me.email=$('#p3').value.trim();D.me.phone=$('#p4').value.trim();log('Updated profile','Settings');nav();toast('Profile saved for this preview')});
 form('#nf',()=>{prefs=$$('#nf input').map(x=>x.checked);try{localStorage.setItem('atoniaAdminPrefs',JSON.stringify(prefs))}catch(_){}log('Updated notification preferences','Settings');toast('Preferences saved on this device')});
 form('#rf',()=>{$$('[data-p]').forEach(x=>{const [i,j]=x.dataset.p.split(',');D.roles.perms[i][1][j]=x.checked?1:0});log('Updated permissions','Settings');toast('Permissions saved for this preview')});
 if($('#inv'))$('#inv').onclick=invite;
 $$('[data-u]').forEach(b=>b.onclick=()=>{const u=D.users[b.dataset.u],w=b.textContent;if(u.status==='Invited')D.users.splice(b.dataset.u,1);else u.status=u.status==='Suspended'?'Active':'Suspended';log(`${w}: ${u.name}`,'Settings');settings();toast(w==='Cancel invite'?`Invite for ${u.name} cancelled`:`${u.name} is now ${u.status.toLowerCase()}`)});
 $$('[data-v]').forEach(b=>b.onclick=()=>{const u=D.providers[b.dataset.v];u.status=u.status==='Active'?'Paused':'Active';log(`${b.textContent}: ${u.name}`,'Settings');settings();toast(`${u.name} is now ${u.status.toLowerCase()}`)})};
const invite=()=>{dlg.innerHTML=`<form id="if" style="display:contents"><header><div><h2 id="dtitle">Invite a user</h2><p class="a-sub">In this preview no email is sent.</p></div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body" style="display:grid;gap:16px;align-content:start">${fld('i1','Full name','','text','required')}${fld('i2','Email','','email','required')}<div class="field"><label for="i3">Role</label><select id="i3">${D.roles.names.slice(1).map(n=>`<option>${n}</option>`).join('')}</select></div></div><footer><button class="btn navy">Add user</button></footer></form>`;
 $('#if').onsubmit=e=>{e.preventDefault();const n=$('#i1').value.trim();if(!n)return;D.users.push({id:'USR-'+(D.users.length+1),name:n,email:$('#i2').value.trim(),role:$('#i3').value,status:'Invited'});log('Invited '+n,'Settings');dlg.close();settings();toast(n+' added to the list')};dlg.showModal()};

/* routing: #/section or #/settings/tab */
const side=o=>{$('#side').classList.toggle('open',o);$('#burger').setAttribute('aria-expanded',o);if(o)$('#sideclose').focus()};
$('#burger').onclick=()=>side(true);$('#sideclose').onclick=()=>{side(false);$('#burger').focus()};$('#scrim').onclick=()=>side(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')side(false)});
$('#nav').addEventListener('click',e=>{if(e.target.closest('a'))side(false)});
$('#view').addEventListener('click',e=>{const r=e.target.closest('tr[data-id]');if(r)openRow(r.dataset.view,r.dataset.id)});
const route=first=>{const [a,b]=location.hash.replace(/^#\/?/,'').split('/');const was=cur;cur=ORDER.includes(a)?a:'dashboard';sub=b||'';q='';f='';if(dlg.open)dlg.close();
 const t=cur==='settings'?'Settings':VIEWS[cur]?VIEWS[cur].t:'Dashboard';$('#title').textContent=t;document.title=t+' | Atonia admin';nav();
 if(cur==='dashboard')dash();else if(cur==='settings')settings();else if(cur==='notifications')notes();else list();
 const c=$('#nav [aria-current]');if(c)c.scrollIntoView({block:'nearest'});
 if(first!==true){scrollTo(0,0);if(was!==cur)$('#title').focus({preventScroll:true})}};
addEventListener('hashchange',e=>{if(location.hash==='#view'){$('#view').setAttribute('tabindex','-1');$('#view').focus();return}route()});route(true);
}
