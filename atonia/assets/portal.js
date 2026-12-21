/* Insurer portal: the screens an insurer on Atonia's panel uses. Lists are described in
   VIEWS below and share one table, search, filter, export and details drawer; the
   dashboard, checks, imports, reports, settings and developer docs have their own screens.
   PREVIEW: sign-in is real (portal-auth.js), but every figure is sample data (portal-data.js). */
{
const D=window.ATONIA_PORTAL,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

/* The session comes from the Atonia API through portal-auth.js. The person and
   the company are real; everything else on these screens is still sample data. */
const AUTH=window.AtoniaPortalAuth,S=AUTH.load();
const toLogin=why=>location.replace('portal-login.html?'+new URLSearchParams({...(why?{why}:{}),next:'portal.html'+location.hash}));
if(!S||!S.user||!S.company){document.documentElement.style.visibility='hidden';toLogin()}
else{
const fromApi=(u,c)=>{D.me.name=u.full_name||u.email;D.me.email=u.email;D.me.role=AUTH.roleLabel(u.team_role);
 // portal-data.js calls an approved company 'approved'; the API calls it 'active'.
 Object.assign(D.company,{name:c.legal_name,code:c.code,licence:c.naicom_licence,address:c.registered_address,contact:c.contact_info,status:c.status==='active'?'approved':c.status})};
fromApi(S.user,S.company);

const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const naira=n=>'₦'+Math.round(n).toLocaleString('en-GB');
const short=n=>n>=1e6?'₦'+(n/1e6).toFixed(n%1e6?1:0)+'m':n>=1e3?'₦'+Math.round(n/1e3)+'k':'₦'+n;
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const day=d=>{if(!d)return 'Never';const [y,m,x]=d.slice(0,10).split('-');return +x+' '+MON[m-1]+' '+y+(d.length>10?' '+d.slice(11,16):'')};
const ico=n=>`<svg aria-hidden="true"><use href="#a-${n}"/></svg>`;
const TONE={ok:['Active','Approved','Published','Settled','Created','Shown'],warn:['New','Submitted','Under Review','In review','Additional Information Requested','Scheduled','Pending','Awaiting company admin','Awaiting Atonia','Not created yet','Paused'],bad:['Rejected','Expired','Cancelled','Disputed','Discarded','Needs fixing']};
const st=s=>`<span class="a-st ${Object.keys(TONE).find(k=>TONE[k].includes(s))||''}">${esc(s)}</span>`;
const plural=(n,one,many)=>`${n} ${n===1?one:many||(/[^aeiou]y$/.test(one)?one.slice(0,-1)+'ies':one+'s')}`;
const isAdmin=()=>D.me.role==='Company Admin';
const canPropose=()=>['Company Admin','Underwriter'].includes(D.me.role);
let toastT;
const toast=(msg,undo)=>{const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button type="button">Undo</button>':''}`;if(undo)t.querySelector('button').onclick=()=>{undo();t.classList.remove('show')};t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),6000)};
const download=(name,rows)=>{const cell=x=>{let s=String(x??'');if(/^[=+\-@\t\r]/.test(s)&&!/^[+-]?[\d\s.]+$/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
const fld=(id,l,v='',t='text',x='',help='')=>`<div class="field"><label for="${id}">${l}</label><input id="${id}" type="${t}" value="${esc(v)}" ${x}>${help?`<small class="p-help">${help}</small>`:''}</div>`;
const sel=(id,l,opts,v='')=>`<div class="field"><label for="${id}">${l}</label><select id="${id}">${opts.map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('')}</select></div>`;
const tabs=(base,list,on,label)=>`<nav class="a-tabs" aria-label="${label}">${list.map(t=>`<a href="#/${base}/${t[0]}" ${t[0]===on?'aria-current="page"':''}>${t[2]?t[2]+' ':''}${esc(t[1])}</a>`).join('')}</nav>`;

/* ---------- lists ---------- */
/* cols: [label, key, type, second line key]. type: main | money | date | st | num */
const VIEWS={
 products:{t:'Products',rows:()=>D.products,one:'listing',intro:'Products you list here go to Atonia for approval, then appear on the website for clients to compare.',search:'Search products…',
  cols:[['Product','name','main','category'],['Provider ID','provider'],['Claim Track','track'],['Version','version'],['Status','status','st']],more:[['Website page','page']],
  acts:[{label:'Pause listing',to:'Paused',from:['Published'],kind:'line',admin:1},{label:'Resume listing',to:'Published',from:['Paused'],admin:1},{label:'Propose a change',edit:1,from:['Published','Paused'],kind:'line',propose:1}],
  empty:['No listings yet','Create one and it goes to your Company Admin, then Atonia, for approval.']},
 requests:{t:'Listing Requests',rows:()=>D.requests,one:'listing request',intro:'New listings and changes to existing ones. Approved changes apply as soon as Atonia approves them.',search:'Search listing requests…',
  cols:[['Product','product','main','change'],['Proposed By','by'],['Sent','date','date'],['Status','status','st']],more:[],
  acts:[{label:'Approve and send to Atonia',to:'Awaiting Atonia',from:['Awaiting company admin'],admin:1},{label:'Reject',to:'Rejected',from:['Awaiting company admin'],kind:'line',admin:1}],
  empty:['No listing requests yet','Creating or editing a product sends one here.']},
 applications:{t:'Applications',rows:()=>D.applications,one:'application',intro:'Atonia application IDs and your insurer application IDs are shown side by side. They are different numbers.',search:'Search by application ID, your ref, email or product…',
  cols:[['Atonia Application ID','id','main'],['Insurer Application ID','ref'],['Customer','customer','','email'],['Product','product'],['Status','status','st'],['Premium','premium','money'],['Submitted','date','date'],['Requests','requests','num']],more:[['Email','email']],
  acts:[{label:'Start review',to:'Under Review',from:['Submitted']},{label:'Approve',to:'Approved',from:['Submitted','Under Review','Additional Information Requested']},{label:'Ask for more information',to:'Additional Information Requested',from:['Submitted','Under Review'],kind:'line'},{label:'Reject',to:'Rejected',from:['Submitted','Under Review','Additional Information Requested'],kind:'line'}],
  empty:['No applications yet','They appear here when a customer applies for a product that needs your approval.']},
 policies:{t:'Policies',rows:()=>D.policies,one:'policy',many:'policies',intro:'Atonia refs and your insurer refs are shown side by side. They are different numbers.',search:'Search by policy #, your policy #, email or product…',
  cols:[['Atonia Policy','id','main'],['Insurer Policy','ref'],['Customer','customer','','email'],['Product','product'],['Status','status','st'],['Premium','premium','money'],['Start Date','start','date'],['Expiry','expiry','date'],['Version','version']],more:[['Email','email']],
  acts:[{label:'Download schedule',file:1,from:['Active','Scheduled','Expired','Cancelled'],kind:'line'}],
  empty:['No policies yet','No policies have been placed with you yet.']},
 claims:{t:'Claims',rows:()=>D.claims.filter(c=>c.track===(sub==='assisted'?'Assisted':'Managed')),one:'claim',intro:'Atonia claim IDs and insurer claim refs are shown side by side.',search:'Search claims…',
  cols:[['Atonia Claim ID','id','main'],['Insurer Claim Ref','ref'],['Atonia Policy #','policy'],['Customer','customer'],['Incident Type','incident'],['Status','status','st'],['Claimed','amount','money'],['Reported','date','date']],more:[['Track','track']],
  acts:[{label:'Start review',to:'Under Review',from:['New']},{label:'Approve',to:'Approved',from:['New','Under Review','Disputed']},{label:'Mark as settled',to:'Settled',from:['Approved']},{label:'Reject',to:'Rejected',from:['New','Under Review'],kind:'line'},{label:'Close',to:'Closed',from:['Settled','Rejected'],kind:'line'}],
  empty:()=>[`No ${sub==='assisted'?'Assisted':'Managed'} claims yet`,`No ${sub==='assisted'?'Assisted':'Managed'} claims on your policies yet.`]}
};
const TRACKS={managed:'Atonia handles the claim with the customer and sends it to you for a decision.',assisted:'Your claims team takes the claim directly; Atonia helps the customer prepare it.'};
let cur='dashboard',sub='',q='',f='';
const value=(r,c)=>r[c[1]];
const show=(v,t)=>t==='money'?naira(v):t==='date'?day(v):v===''||v==null?'—':v;
const rowsFor=k=>VIEWS[k].rows().filter(r=>(!f||r.status===f)&&(!q||Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase())));
const table=(k,rows)=>{const v=VIEWS[k];
 if(!rows.length){const e=q||f?['No matches','Try a different search or filter.']:typeof v.empty==='function'?v.empty():v.empty;return `<div class="a-empty"><b>${esc(e[0])}</b>${esc(e[1])}</div>`}
 const num=c=>['money','num'].includes(c[2]);
 return `<div class="a-scroll"><table class="a-t"><thead><tr>${v.cols.map(c=>`<th scope="col" class="${num(c)?'num':''}">${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr data-id="${esc(r.id)}" data-view="${k}">${v.cols.map(c=>{const x=value(r,c);
  return `<td data-l="${c[0]}" class="${num(c)?'num':c[2]==='date'?'nw':''}">${c[2]==='main'?`<button class="open" type="button">${esc(x)}</button>${c[3]&&r[c[3]]?`<small>${esc(r[c[3]])}</small>`:''}`:c[2]==='st'?st(x):`${esc(show(x,c[2]))}${c[3]&&r[c[3]]?`<small>${esc(r[c[3]])}</small>`:''}`}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`};
const fill=k=>{const r=rowsFor(k),v=VIEWS[k];$('#list').innerHTML=table(k,r);$('#n').textContent=plural(r.length,v.one,v.many);$('#csv').disabled=!r.length};
const list=(k,head='')=>{const v=VIEWS[k],opts=[...new Set(v.rows().map(r=>r.status))];
 $('#view').innerHTML=`${head}<section class="a-card"><header><p>${esc(v.intro)}</p><span class="a-sub" id="n" aria-live="polite"></span></header><div class="a-tools"><label class="a-search">${ico('search')}<input type="search" id="q" placeholder="${esc(v.search)}" aria-label="Search ${v.t.toLowerCase()}" value="${esc(q)}"></label><select id="f" aria-label="Filter by status"><option value="">All statuses</option>${opts.map(o=>`<option ${o===f?'selected':''}>${esc(o)}</option>`).join('')}</select><button class="btn line" id="csv" type="button">${ico('down')}Export CSV</button></div><div id="list"></div></section>`;
 $('#q').oninput=e=>{q=e.target.value.trim();fill(k)};$('#f').onchange=e=>{f=e.target.value;fill(k)};
 $('#csv').onclick=()=>{const cols=[...v.cols,...v.more];download(`atonia-${k}-sample.csv`,[cols.map(c=>c[0]),...rowsFor(k).map(r=>cols.map(c=>value(r,c)))]);toast('CSV file exported')};fill(k)};

/* details drawer */
const dlg=$('#drawer');
const openRow=(k,id)=>{const v=VIEWS[k],r=v.rows().find(x=>x.id===id);if(!r)return;
 const acts=v.acts.filter(a=>a.from.includes(r.status)&&(!a.admin||isAdmin())&&(!a.propose||canPropose()));
 const line=c=>{const x=value(r,c);return x===''||x==null?'':`<div><dt>${c[0]}</dt><dd>${c[0]==='Email'?`<a href="mailto:${esc(x)}">${esc(x)}</a>`:c[0]==='Website page'?`<a href="${esc(x)}">${esc(x)}</a>`:esc(show(x,c[2]))}</dd></div>`};
 const extra=k==='claims'?`<p class="a-note" style="margin-top:20px">${esc(TRACKS[r.track.toLowerCase()])}${r.track==='Assisted'?` Your claims contact: ${esc(D.company.claimsEmail)}.`:''}</p>`:k==='applications'&&r.requests?`<p class="a-note" style="margin-top:20px">${plural(r.requests,'request')} for more information sent to the customer so far.</p>`:'';
 dlg.innerHTML=`<header><div><h2 id="dtitle">${esc(value(r,v.cols[0]))}</h2>${st(r.status)}</div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body"><dl>${v.cols.slice(1).filter(c=>c[2]!=='st').flatMap(c=>c[3]?[c,[c[3]==='email'?'Email':c[3][0].toUpperCase()+c[3].slice(1),c[3]]]:[c]).map(line).join('')}${v.more.filter(m=>!v.cols.some(c=>c[3]===m[1])).map(line).join('')}</dl>${extra}</div>${acts.length?`<footer>${acts.map((a,i)=>`<button class="btn ${a.kind||'navy'}" type="button" data-i="${i}">${a.label}</button>`).join('')}</footer>`:''}`;
 dlg.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const a=acts[b.dataset.i];
  if(a.file){download(`${r.id}-schedule-sample.csv`,[['Field','Value'],...[...v.cols,...v.more].map(c=>[c[0],show(value(r,c),c[2])])]);toast('Schedule downloaded (sample)');return}
  if(a.edit){dlg.close();proposeChange(r);return}
  const old=r.status;r.status=a.to;dlg.close();refresh();
  toast(`${value(r,v.cols[0])} is now ${a.to.toLowerCase()}`,()=>{r.status=old;refresh()})});
 dlg.showModal()};
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))dlg.close()});
$('#view').addEventListener('click',e=>{const r=e.target.closest('tr[data-id]');if(r)openRow(r.dataset.view,r.dataset.id)});

const proposeChange=p=>{const create=!p;
 dlg.innerHTML=`<form id="lf" style="display:contents"><header><div><h2 id="dtitle">${create?'Create listing':'Propose a change'}</h2><p class="a-sub">${create?'It goes to your Company Admin, then Atonia, for approval.':esc(p.name)}</p></div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body" style="display:grid;gap:16px;align-content:start">
 ${create?fld('l1','Product name','','text','required')+sel('l2','Category',['General','Life','Health','Motor','Travel'])+sel('l3','Claim track',['Managed','Assisted']):sel('l4','What changes',['Base rate','Excess','Limit options','Benefits wording','Exclusions'])}
 <div class="field"><label for="l5">${create?'Cover summary':'Describe the change'}</label><textarea id="l5" required></textarea></div></div><footer><button class="btn navy">Send for approval</button></footer></form>`;
 $('#lf').onsubmit=e=>{e.preventDefault();const name=create?$('#l1').value.trim():p.name;if(!name||!$('#l5').value.trim())return;
  D.requests.unshift({id:'REQ-'+(312+D.requests.length),product:name,change:create?'New listing':$('#l4').value,by:D.me.name,date:new Date().toISOString().slice(0,10),status:isAdmin()?'Awaiting Atonia':'Awaiting company admin'});
  dlg.close();location.hash='#/products/requests';toast(isAdmin()?'Sent to Atonia for approval':'Sent to your Company Admin')};dlg.showModal()};

/* ---------- dashboard ---------- */
const STATUS_COL={New:'#245f9e','Under Review':'#d08a1c',Approved:'#1d7a49',Settled:'#5aa87a',Rejected:'#b3392a',Closed:'#8b97a8',Disputed:'#9a5b13'};
const donut=()=>{const counts=Object.keys(STATUS_COL).map(s=>[s,D.claims.filter(c=>c.status===s).length]).filter(x=>x[1]),tot=counts.reduce((t,x)=>t+x[1],0),R=70,L=2*Math.PI*R;let off=0;
 return `<div class="p-donut"><svg viewBox="0 0 180 180" role="img" aria-label="Claims by status: ${counts.map(x=>x[1]+' '+x[0]).join(', ')}"><circle cx="90" cy="90" r="${R}" fill="none" stroke="var(--line)" stroke-width="22"/>${counts.map(x=>{const len=x[1]/tot*L,s=`<circle cx="90" cy="90" r="${R}" fill="none" stroke="${STATUS_COL[x[0]]}" stroke-width="22" stroke-dasharray="${len-2} ${L-len+2}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)"/>`;off+=len;return s}).join('')}<text x="90" y="86" text-anchor="middle" class="p-donut-n">${tot}</text><text x="90" y="108" text-anchor="middle" class="p-donut-l">claims</text></svg><ul>${counts.map(x=>`<li><i style="background:${STATUS_COL[x[0]]}"></i>${esc(x[0])}<b>${x[1]}</b></li>`).join('')}</ul></div>`};
const bars=()=>{const v=D.premium.values,top=Math.max(1e6,Math.ceil(Math.max(...v)/1e6)*1e6),H=innerWidth>1180?260:200;
 return `<div class="a-plot" style="height:${H}px"><div class="y">${[0,.5,1].map(x=>`<span style="bottom:${x*(H-20)}px">${short(top*x)}</span>`).join('')}</div><div class="area">${[.5,1].map(x=>`<i style="bottom:${x*(H-20)}px"></i>`).join('')}${v.map((n,i)=>{const h=n/top*(H-20);return `<button type="button" class="a-col" aria-label="${D.premium.months[i]}: ${naira(n)}"><b style="height:${h}px"></b><span style="bottom:${Math.min(h,H-64)}px">${D.premium.months[i]}<br><strong>${naira(n)}</strong></span></button>`}).join('')}</div></div><div class="a-x" aria-hidden="true">${D.premium.months.map(n=>`<span>${n}</span>`).join('')}</div>`};
const trend=(d,lower)=>{if(Math.abs(d)<.05)return '<small>No change from last month</small>';const good=lower?d<0:d>0;return `<small class="${good?'p-up':'p-down'}">${d>0?'+':''}${Math.abs(d)>=10?d.toFixed(0):d.toFixed(1)}% from last month</small>`};
const ACT_ICON={policy_issued:'policy',policy_updated:'note',claim_filed:'alert',claim_decided:'check',claim_settled:'coin'};
const dash=()=>{const s=D.stats,qa=[['claims','alert','Review Claims'],...(canPropose()?[['products','box','Add Product']]:[]),['applications','case','Review Applications'],['reports','clock','View Reports']];
 $('#view').innerHTML=`<details class="p-about"><summary>About this page</summary><div><p>Figures cover the policies placed with ${esc(D.company.name)} through Atonia and the claims on them, by Lagos time.</p><p>The cards and the status chart show your policies and claims. Applications waiting on you are on the Applications page.</p><p>Commission is Atonia’s, at the rate agreed for each product and fixed when each policy was sold.</p></div></details>
 <div class="a-kpis">
  <a class="a-kpi" href="#/policies"><span>Policies Sold ${ico('policy')}</span><b>${s.sold[0]}</b>${trend(s.sold[1])}</a>
  <a class="a-kpi" href="#/claims"><span>Claims Open ${ico('alert')}</span><b>${s.open[0]}</b>${trend(s.open[1],true)}</a>
  <a class="a-kpi" href="#/applications"><span>Avg Decision Time ${ico('clock')}</span><b>${s.days[0].toFixed(1)} days</b>${trend(s.days[1],true)}</a>
  <a class="a-kpi" href="#/policies"><span>Active Policies ${ico('check')}</span><b>${s.active[0]}</b>${trend(s.active[1])}</a></div>
 <div class="p-grid"><section class="a-card p-wide"><header><h2>Claim Status</h2><span class="a-sub">This month</span></header>${donut()}</section>
  <section class="a-card"><header><h2>Premium Volume</h2><span class="a-sub">Last 6 months · ${plural(D.policies.length,'policy','policies')}</span></header>${bars()}</section>
  <section class="a-card p-wide"><header><h2>Recent Activity</h2></header>${D.activity.length?`<ul class="p-activity">${D.activity.map(a=>`<li>${ico(ACT_ICON[a[0]]||'note')}<span><b>${esc(a[1])}</b><small>${day(a[2])}</small></span><strong>${short(a[3])}</strong></li>`).join('')}</ul>`:'<div class="a-empty"><b>Nothing yet</b>Policies and claims appear here as they come in.</div>'}</section>
  <section class="a-card"><header><h2>Quick Actions</h2></header><div class="p-quick">${qa.map(a=>`<a class="btn line" href="#/${a[0]}">${ico(a[1])}${a[2]}</a>`).join('')}</div></section></div>`};

/* ---------- customer checks ---------- */
const checksView=()=>{const edit=canPropose();
 $('#view').innerHTML=`<section class="a-card"><header><p>What each of your products asks of customers before they can pay. A NIN is always checked. The selfie match, the declaration and the photos are up to you. A change applies to quotes made after you save it.</p></header>${edit?'':'<p class="a-note">You can see these settings. Only your Company Admin and underwriters can change them.</p>'}
 ${D.checks.length?`<div class="p-checks">${D.checks.map((c,i)=>`<form class="p-check" data-c="${i}"><h3>${esc(c.product)}</h3><p class="a-sub">${esc(c.code)}</p><div class="a-prefs">
  <label><input type="checkbox" checked disabled><span><b>NIN check</b><small>Always on. The customer’s NIN is verified with NIMC.</small></span></label>
  <label><input type="checkbox" name="selfie" ${c.selfie?'checked':''} ${edit?'':'disabled'}><span><b>Selfie match</b><small>The customer takes a selfie that is matched to their NIN photo.</small></span></label>
  <label><input type="checkbox" name="declaration" ${c.declaration?'checked':''} ${edit?'':'disabled'}><span><b>Declaration</b><small>The customer confirms the facts you ask about, such as claims history or public office.</small></span></label>
  <label><input type="checkbox" name="photos" ${c.photos?'checked':''} ${edit?'':'disabled'}><span><b>Photos before payment</b><small>Photos of the property, vehicle or goods, for you to review.</small></span></label></div>
  ${edit?'<div class="a-foot"><button class="btn navy">Save</button></div>':''}</form>`).join('')}</div>`:'<div class="a-empty"><b>No products yet</b>Once Atonia publishes one of your listings, its checks are set here.</div>'}</section>`;
 $$('.p-check').forEach(fm=>fm.onsubmit=e=>{e.preventDefault();const c=D.checks[fm.dataset.c];['selfie','declaration','photos'].forEach(k=>c[k]=fm.elements[k].checked);toast(`Checks saved for ${c.product}`)})};

/* ---------- imports ---------- */
const COLS={policies:[['policy_number','Policy Number','Your policy number',1],['product_code','Product Code','Provider ID of the Atonia listing, e.g. '+(D.products[0]||{}).provider,1],['customer_name','Customer Name','',1],['customer_email','Customer Email','',1],['premium','Premium','In naira, numbers only',1],['start_date','Start Date','YYYY-MM-DD',1],['expiry_date','Expiry Date','YYYY-MM-DD',1]],
 prices:[['product_code','Product Code','Provider ID of the Atonia listing',1],['band','Band','For example, Sum insured up to ₦50m',1],['rate_percent','Rate %','Numbers only',1],['minimum_premium','Minimum Premium','In naira',0]]};
let preview=null;
const parseCSV=t=>{const rows=[];let row=[],cell='',qt=false;t=t.replace(/^\uFEFF/,'');for(let i=0;i<t.length;i++){const ch=t[i];
 if(qt){if(ch==='"'&&t[i+1]==='"'){cell+='"';i++}else if(ch==='"')qt=false;else cell+=ch}
 else if(ch==='"')qt=true;else if(ch===','){row.push(cell);cell=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=ch}
 if(cell||row.length){row.push(cell);rows.push(row)}return rows.filter(r=>r.some(c=>c.trim()))};
const check=(kind,rows)=>{const cols=COLS[kind],head=(rows[0]||[]).map(h=>h.trim().toLowerCase()),missing=cols.filter(c=>c[3]&&!head.includes(c[0]));
 if(!rows.length)return {error:'That file is empty.'};if(missing.length)return {error:`The header row is missing: ${missing.map(c=>c[0]).join(', ')}. Start from the template.`};
 const codes=D.products.map(p=>p.provider);
 return {rows:rows.slice(1).map((r,i)=>{const o={line:i+2,values:Object.fromEntries(cols.map(c=>[c[0],(r[head.indexOf(c[0])]||'').trim()]))},v=o.values,p=[];
  cols.forEach(c=>{if(c[3]&&!v[c[0]])p.push(`${c[1]} is empty`)});
  if(v.product_code&&!codes.includes(v.product_code))p.push('Product Code isn’t one of your listings');
  ['premium','rate_percent','minimum_premium'].forEach(k=>{if(v[k]&&!/^\d+(\.\d+)?$/.test(v[k].replace(/,/g,'')))p.push(`${k==='premium'?'Premium':k==='rate_percent'?'Rate %':'Minimum Premium'} must be a number`)});
  ['start_date','expiry_date'].forEach(k=>{if(v[k]&&!/^\d{4}-\d{2}-\d{2}$/.test(v[k]))p.push(`${k==='start_date'?'Start Date':'Expiry Date'} must look like 2026-12-31`)});
  if(v.customer_email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.customer_email))p.push('Customer Email isn’t an email address');
  o.problems=p;return o})}};
const importsView=()=>{const kind=sub==='prices'?'prices':'policies',cols=COLS[kind];
 if(!isAdmin()){$('#view').innerHTML=`<section class="a-card"><div class="a-empty"><b>Only your Company Admin can upload</b>An upload creates policies or prices in your name, so it is kept to the Company Admin.</div></section>`;return}
 const pv=preview&&preview.kind===kind?preview:null,bad=pv?pv.rows.filter(r=>r.problems.length).length:0,ok=pv?pv.rows.length-bad:0;
 $('#view').innerHTML=`${tabs('imports',[['policies','Policy book'],['prices','Price list']],kind,'Import type')}
 <section class="a-card"><header><div><h2>${kind==='policies'?'Import a policy book':'Import a price list'}</h2><p class="a-sub" style="margin-top:6px">${kind==='policies'?'Policies you already sold elsewhere. Each one is recorded against the Atonia product it matches, keeping your own policy number alongside ours.':'Rates for your listings, band by band. Atonia reviews a price list before customers see it.'}</p></div></header>
  <ol class="p-steps"><li>Download the template and fill it in.</li><li>Upload it. We read it back to you row by row before anything is created.</li><li>Fix what we flag, upload again, and create when the preview says what you expect.</li></ol>
  <label class="p-drop" id="drop"><input type="file" id="file" accept=".csv,text/csv"><b>Drop your ${kind==='policies'?'book':'price list'} here, or choose a file</b><small>CSV only. Uploading creates nothing. You see every row first.</small></label>
  <p class="a-err" id="ierr" role="alert"></p>
  <p style="margin-top:14px"><button class="a-link" type="button" id="tpl">Download the template</button></p>
  <details class="p-cols"><summary>What each column means</summary><table class="a-t"><thead><tr><th scope="col">Column</th><th scope="col">What to put</th><th scope="col">Required</th></tr></thead><tbody>${cols.map(c=>`<tr><td><code>${c[0]}</code></td><td>${esc(c[2]||c[1])}</td><td>${c[3]?'Yes':'No'}</td></tr>`).join('')}</tbody></table></details></section>
 ${pv?`<section class="a-card"><header><div><h2>${esc(pv.file)}</h2><p class="a-sub" style="margin-top:6px">${plural(pv.rows.length,'row')}: ${ok} ready, ${bad} to fix. The line numbers are the ones your spreadsheet shows, header included.</p></div><span style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn line" type="button" id="discard">Discard</button><button class="btn navy" type="button" id="commit" ${ok?'':'disabled'}>Create ${plural(ok,kind==='policies'?'policy':'price','policies')}</button></span></header>
  ${ok?'':'<p class="a-note">No row is ready yet. Fix the problems and upload the file again.</p>'}
  <div class="a-scroll"><table class="a-t"><thead><tr><th scope="col">Line</th>${cols.map(c=>`<th scope="col">${c[1]}</th>`).join('')}<th scope="col">Status</th></tr></thead><tbody>${pv.rows.map(r=>`<tr><td>${r.line}</td>${cols.map(c=>`<td data-l="${c[1]}">${esc(r.values[c[0]])||'—'}</td>`).join('')}<td data-l="Status">${r.problems.length?`${st('Needs fixing')}<small>${esc(r.problems.join('; '))}</small>`:st('Ready')}</td></tr>`).join('')}</tbody></table></div></section>`:''}
 <section class="a-card"><header><h2>Uploads</h2><span class="a-sub">${plural(D.imports.length,'upload')}</span></header><div class="a-scroll"><table class="a-t"><thead><tr><th scope="col">File</th><th scope="col">Contents</th><th scope="col">Status</th><th scope="col" class="num">Rows</th><th scope="col">Uploaded</th></tr></thead><tbody>${D.imports.map(i=>`<tr><td data-l="File"><b style="font-weight:600">${esc(i.file)}</b></td><td data-l="Contents">${esc(i.contents)}</td><td data-l="Status">${st(i.status)}</td><td data-l="Rows" class="num">${i.rows}</td><td data-l="Uploaded" class="nw">${day(i.date)}</td></tr>`).join('')}</tbody></table></div></section>`;
 $('#tpl').onclick=()=>{download(`atonia-${kind}-template.csv`,[cols.map(c=>c[0]),kind==='policies'?['SIA/POL/0001',(D.products[0]||{}).provider||'','Sample Customer Ltd','sample@example.com','250000','2026-01-01','2026-12-31']:[(D.products[0]||{}).provider||'','Sum insured up to ₦50m','0.35','150000']]);toast('Template downloaded')};
 const read=file=>{if(!file)return;$('#ierr').textContent='';if(!/\.csv$/i.test(file.name)){$('#ierr').textContent='Please choose a CSV file. In Excel, use Save As, then CSV.';return}
  if(file.size>2e6){$('#ierr').textContent='That file is over 2 MB. Split it into smaller files.';return}
  file.text().then(t=>{const r=check(kind,parseCSV(t));if(r.error){$('#ierr').textContent=r.error;return}if(!r.rows.length){$('#ierr').textContent='The file has a header row but no rows under it.';return}
   preview={kind,file:file.name,rows:r.rows};importsView()})};
 $('#file').onchange=e=>read(e.target.files[0]);
 const dz=$('#drop');dz.ondragover=e=>{e.preventDefault();dz.classList.add('on')};dz.ondragleave=()=>dz.classList.remove('on');dz.ondrop=e=>{e.preventDefault();dz.classList.remove('on');read(e.dataTransfer.files[0])};
 if(pv){$('#discard').onclick=()=>{D.imports.unshift({id:'IMP-'+(42+D.imports.length),file:pv.file,contents:kind==='policies'?'Policies':'Price list',status:'Discarded',rows:pv.rows.length,date:new Date().toISOString().slice(0,10)});preview=null;importsView();toast('Upload discarded')};
  $('#commit').onclick=()=>{const good=pv.rows.filter(r=>!r.problems.length);
   if(kind==='policies')good.forEach(r=>{const v=r.values,p=D.products.find(x=>x.provider===v.product_code);D.policies.unshift({id:'ATN-'+(1001+D.policies.length),ref:v.policy_number,customer:v.customer_name,email:v.customer_email,product:p?p.name:v.product_code,status:v.start_date>new Date().toISOString().slice(0,10)?'Scheduled':'Active',premium:+v.premium.replace(/,/g,''),start:v.start_date,expiry:v.expiry_date,version:'v1'})});
   D.imports.unshift({id:'IMP-'+(42+D.imports.length),file:pv.file,contents:kind==='policies'?'Policies':'Price list',status:'Created',rows:good.length,date:new Date().toISOString().slice(0,10)});
   preview=null;importsView();toast(`${plural(good.length,kind==='policies'?'policy':'price','policies')} created${bad?`; ${bad} skipped`:''}`)}}};

/* ---------- reports ---------- */
const PERIODS=['Last 7 days','Last 30 days','Last 90 days','This month','Last month','This quarter','Year to date'];
const reportRows=k=>{const P=D.policies,C=D.claims;
 if(k==='claims_experience')return [['Atonia Claim ID','Insurer Claim Ref','Atonia Policy #','Customer','Incident','Status','Claimed','Reported'],...C.map(c=>[c.id,c.ref,c.policy,c.customer,c.incident,c.status,c.amount,c.date])];
 if(k==='portfolio')return [['Atonia Policy','Insurer Policy','Customer','Product','Status','Premium','Start','Expiry'],...P.map(p=>[p.id,p.ref,p.customer,p.product,p.status,p.premium,p.start,p.expiry])];
 const rate=p=>/life|health/i.test(p.product)?.10:.125;
 return [['Atonia Policy','Insurer Policy','Customer','Product','Premium',...(k==='commission'||k==='reconciliation'?['Commission','Net to insurer']:['Collected on'])],...P.filter(p=>p.status!=='Cancelled').map(p=>[p.id,p.ref,p.customer,p.product,p.premium,...(k==='commission'||k==='reconciliation'?[Math.round(p.premium*rate(p)),Math.round(p.premium*(1-rate(p)))]:[p.start])])]};
const reportsView=()=>{const can=['Company Admin','Finance Officer'].includes(D.me.role);
 $('#view').innerHTML=`<p class="a-note" style="margin-bottom:18px">Every export includes both Atonia and insurer reference numbers for easy reconciliation.</p>
 <div class="p-reports">${D.reports.map((r,i)=>`<section class="a-card"><h2>${esc(r.title)}</h2><p class="a-sub" style="margin:6px 0 14px">${esc(r.about)}</p><p class="a-sub">Last generated: ${day(r.last)}</p><div class="p-gen">${sel('per'+i,'Period',PERIODS,'Last month')}<button class="btn navy" type="button" data-g="${i}">${ico('down')}Generate &amp; Download</button></div></section>`).join('')}</div>
 <section class="a-card"><header><div><h2>Scheduled Reports</h2><p class="a-sub" style="margin-top:6px">${can?'Sent by email on a schedule you set.':'Company Admins and Finance Officers set up scheduled reports.'}</p></div>${can?'<button class="btn navy" type="button" id="newsch">New Schedule</button>':''}</header>
  ${D.schedules.length?`<div class="a-scroll"><table class="a-t"><thead><tr><th scope="col">Report</th><th scope="col">Period</th><th scope="col">Frequency</th><th scope="col">Recipients</th><th scope="col">Status</th>${can?'<th scope="col"><span class="p-sr">Actions</span></th>':''}</tr></thead><tbody>${D.schedules.map((s,i)=>`<tr><td data-l="Report"><b style="font-weight:600">${esc(s.report)}</b></td><td data-l="Period">${esc(s.period)}</td><td data-l="Frequency">${esc(s.freq)}</td><td data-l="Recipients">${esc(s.to)}</td><td data-l="Status">${st(s.status)}</td>${can?`<td data-l="Actions" class="num nw"><button class="a-link" type="button" data-run="${i}">Run now</button> · <button class="a-link" type="button" data-p="${i}" aria-label="${s.status==='Active'?'Pause':'Resume'}: ${esc(s.report)}">${s.status==='Active'?'Pause':'Resume'}</button></td>`:''}</tr>`).join('')}</tbody></table></div>`:'<div class="a-empty"><b>No schedules yet</b>Set one up and the report arrives by email.</div>'}</section>`;
 $$('[data-g]').forEach(b=>b.onclick=()=>{const r=D.reports[b.dataset.g],per=$('#per'+b.dataset.g).value;b.disabled=true;b.lastChild.textContent='Generating…';
  setTimeout(()=>{download(`atonia-${r.key}-${per.toLowerCase().replace(/\s+/g,'-')}-sample.csv`,reportRows(r.key));r.last=new Date().toISOString().slice(0,10);reportsView();toast(`${r.title} downloaded`)},500)});
 $$('[data-run]').forEach(b=>b.onclick=()=>toast(`${D.schedules[b.dataset.run].report} sent to ${D.schedules[b.dataset.run].to} (preview: no email is sent)`));
 $$('[data-p]').forEach(b=>b.onclick=()=>{const s=D.schedules[b.dataset.p];s.status=s.status==='Active'?'Paused':'Active';reportsView();toast(`${s.report} schedule ${s.status==='Active'?'resumed':'paused'}`)});
 if($('#newsch'))$('#newsch').onclick=()=>{dlg.innerHTML=`<form id="sf" style="display:contents"><header><div><h2 id="dtitle">New Schedule</h2><p class="a-sub">The report is emailed on this schedule.</p></div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body" style="display:grid;gap:16px;align-content:start">${sel('s1','Report',D.reports.map(r=>r.title))}${sel('s2','Period',PERIODS,'Last month')}${sel('s3','Frequency',['Weekly, Monday','Monthly, 1st','Quarterly, 1st'])}${fld('s4','Send to','','email','required multiple placeholder="finance@your-company.com"')}</div><footer><button class="btn navy">Save schedule</button></footer></form>`;
  $('#sf').onsubmit=e=>{e.preventDefault();if(!$('#s4').checkValidity())return;D.schedules.push({id:'SCH-'+(D.schedules.length+1),report:$('#s1').value,period:$('#s2').value,freq:$('#s3').value,to:$('#s4').value,status:'Active'});dlg.close();reportsView();toast('Schedule saved')};dlg.showModal()}};

/* ---------- settings ---------- */
const ROLES=['Company Admin','Underwriter','Claims Officer','Finance Officer'];
const STABS=[['company','Company'],['team','Team'],['payouts','Payouts'],['api','API Credentials',1],['webhooks','Webhooks',1]];
const simple=(heads,rows)=>`<div class="a-scroll"><table class="a-t"><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${heads[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const settingsView=()=>{const list=STABS.filter(t=>!t[2]||isAdmin()),tab=list.some(t=>t[0]===sub)?sub:'company',C=D.company,A=isAdmin(),dis=A?'':'disabled';
 const P={
 company:()=>`<h2>Company Profile</h2><p class="a-sub" style="margin-top:6px">Manage your company information and licensing details.</p>
  <div class="p-logo"><span class="a-av" style="width:56px;height:56px;font-size:18px">${esc(C.code)}</span><div><b>Company logo</b><small class="p-help">Shown on your products. PNG or SVG, square.</small></div>${A?'<label class="btn line"><input type="file" accept="image/png,image/svg+xml" id="logo" hidden>Upload</label>':''}</div>
  <form id="cf"><div class="a-form">${fld('c1','Company Name',C.name,'text','disabled','Customers see this name on your products. Contact partners@atoniabrokers.com to change it.')}${fld('c2','License Number',C.licence,'text',dis)}${fld('c3','Address',C.address,'text',dis)}${fld('c4','Contact Information',C.contact,'text',dis)}${fld('c5','Claims Contact Email',C.claimsEmail,'email',dis,'Shown on Assisted claims as where your team takes them.')}</div>
  <div class="a-foot">${A?'<button class="btn navy">Save Changes</button>':'<p class="a-sub">Only a Company Admin can change these details.</p>'}</div></form>`,
 team:()=>`<header style="display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:18px"><div><h2>Team Management</h2><p class="a-sub" style="margin-top:6px">Invite seats by name, email and role. Invited teammates join with their seat on first sign-in.</p></div>${A?'<button class="btn navy" id="inv" type="button">Invite teammate</button>':''}</header>
  ${simple(['Member','Role','Status','Invited','Last Login',...(A?['<span class="p-sr">Actions</span>']:[])],D.team.map((m,i)=>[`<b style="font-weight:600">${esc(m.name)}</b><small>${esc(m.email)}</small>`,esc(m.role),st(m.status),day(m.invited),day(m.last),...(A?[m.email===D.me.email||m.role==='Company Admin'&&D.team.filter(x=>x.role==='Company Admin').length===1?'<small>You</small>':`<button class="a-link" type="button" data-role="${i}">Edit Role</button>`]:[])]))}
  <p class="a-sub" style="margin-top:16px">Underwriters review applications, Claims Officers settle claims, Finance Officers reconcile settlement.</p>`,
 payouts:()=>`<h2>How premiums reach you</h2><p class="a-sub" style="margin:6px 0 16px">${D.payout.status==='Approved'?'Customers’ premiums settle straight to your bank account. They never pass through Atonia.':'Once Atonia approves your settlement account, customers’ premiums settle straight to it and never pass through Atonia.'}</p>
  <dl class="p-dl"><div><dt>Commission</dt><dd>${D.payout.mode==='split'?'Atonia’s commission is split off at payment; you receive the premium less commission.':'You receive the whole premium. Atonia invoices its commission monthly from the Commission Statement.'}</dd></div><div><dt>Rate</dt><dd>${esc(D.payout.rate)}<small class="p-help">Agreed with Atonia. Contact Atonia to change it.</small></dd></div></dl>
  <h2 style="margin-top:28px">Settlement account</h2><p class="a-sub" style="margin:6px 0 16px">The account your premiums are paid into. Atonia approves every account before money is routed to it.</p>
  <div class="p-bank"><div><b>${esc(D.payout.bank)}</b><small>${esc(D.payout.holder)} · ${esc(D.payout.account)}</small></div>${st(D.payout.status)}${A?'<button class="btn line" type="button" id="acct">Change account</button>':''}</div>`,
 api:()=>`<header style="display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:18px"><div><h2>API Credentials</h2><p class="a-sub" style="margin-top:6px">Manage API keys for integrating with the Atonia platform.</p></div><a class="a-link" href="#/developers">Read the API reference</a></header>
  <form id="kf" class="p-inline">${fld('k1','Key name (e.g., Production Server)','','text','required')}${sel('k2','Environment',['Sandbox','Live'])}<button class="btn navy">Create Key</button></form>
  ${D.keys.length?simple(['Name','Key','Created','Last Used','Status','<span class="p-sr">Actions</span>'],D.keys.map((k,i)=>[`<b style="font-weight:600">${esc(k.name)}</b><small>${esc(k.env)}</small>`,`<code>${esc(k.key)}</code>`,day(k.created),day(k.used),st(k.status),k.status==='Active'?`<button class="a-link" type="button" data-rev="${i}">Revoke</button>`:'']) ):'<div class="a-empty"><b>No keys yet</b>Create a sandbox key to start building against the Partner API.</div>'}`,
 webhooks:()=>`<h2>Webhooks</h2><p class="a-sub" style="margin:6px 0 18px">Configure endpoints to receive real-time event notifications.</p>
  <form id="wf" class="p-inline">${fld('w1','Endpoint URL','','url','required placeholder="https://"')}${sel('w2','Environment',['Sandbox','Live'])}${sel('w3','Events',['All events','policy.issued, policy.updated','claim.filed, claim.updated','application.submitted'])}<button class="btn navy">Add endpoint</button></form>
  ${D.hooks.length?simple(['Endpoint','Environment','Events','Created','Last Triggered','Status','<span class="p-sr">Actions</span>'],D.hooks.map((h,i)=>[`<code style="word-break:break-all">${esc(h.url)}</code>`,esc(h.env),esc(h.events),day(h.created),day(h.last),st(h.status),`<button class="a-link" type="button" data-hk="${i}">${h.status==='Active'?'Pause':'Resume'}</button>`])):'<div class="a-empty"><b>No endpoints yet</b>Add one to receive events.</div>'}`};
 $('#view').innerHTML=`${tabs('settings',list,tab,'Settings')}<section class="a-card">${P[tab]()}</section>`;
 const form=(id,fn)=>{const x=$(id);if(x)x.onsubmit=e=>{e.preventDefault();fn(x)}};
 form('#cf',()=>{Object.assign(C,{licence:$('#c2').value.trim(),address:$('#c3').value.trim(),contact:$('#c4').value.trim(),claimsEmail:$('#c5').value.trim()});toast('Company details saved for this preview')});
 form('#kf',()=>{const n=$('#k1').value.trim();if(!n)return;const env=$('#k2').value,secret=(env==='Live'?'at_live_':'at_test_')+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
  D.keys.push({id:'K'+(D.keys.length+1),name:n,key:secret.slice(0,8)+'…'+secret.slice(-4),env,created:new Date().toISOString().slice(0,10),used:'',status:'Active'});
  dlg.innerHTML=`<header><div><h2 id="dtitle">Your new key</h2><p class="a-sub">It is shown once. Copy it somewhere safe now.</p></div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body"><p class="a-note">Preview: this sample key does not work against any server.</p><p style="margin-top:16px"><code class="p-secret">${secret}</code></p></div><footer><button class="btn navy" type="button" id="cp">Copy key</button></footer>`;
  $('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(secret);$('#cp').textContent='Copied'}catch(_){$('#cp').textContent='Select the key to copy'}};dlg.showModal();settingsView()});
 form('#wf',()=>{const u=$('#w1').value.trim();if(!/^https:\/\//.test(u)){toast('Use an https:// address');return}D.hooks.push({id:'W'+(D.hooks.length+1),url:u,env:$('#w2').value,events:$('#w3').value,created:new Date().toISOString().slice(0,10),last:'',status:'Active'});settingsView();toast('Endpoint added')});
 $$('[data-rev]').forEach(b=>b.onclick=()=>{const k=D.keys[b.dataset.rev];if(!confirm(`Revoke ${k.name}? Anything using it stops working at once.`))return;k.status='Revoked';settingsView();toast(`${k.name} revoked`)});
 $$('[data-hk]').forEach(b=>b.onclick=()=>{const h=D.hooks[b.dataset.hk];h.status=h.status==='Active'?'Paused':'Active';settingsView();toast(h.status==='Active'?'Deliveries resumed.':'Paused. Nothing is sent until you resume.')});
 if($('#logo'))$('#logo').onchange=()=>toast('Logo received (preview: not saved)');
 if($('#acct'))$('#acct').onclick=()=>{dlg.innerHTML=`<form id="af" style="display:contents"><header><div><h2 id="dtitle">Change settlement account</h2><p class="a-sub">Atonia checks the account before premiums are routed to it.</p></div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body" style="display:grid;gap:16px;align-content:start">${fld('a1','Bank','','text','required')}${fld('a2','Account number','','text','required inputmode="numeric" pattern="[0-9]{10}" maxlength="10"','10 digits (NUBAN).')}${fld('a3','Account name','','text','required')}</div><footer><button class="btn navy">Send for approval</button></footer></form>`;
  $('#af').onsubmit=e=>{e.preventDefault();if(!e.target.checkValidity())return;Object.assign(D.payout,{bank:$('#a1').value.trim(),account:$('#a2').value,holder:$('#a3').value.trim(),status:'Pending'});dlg.close();settingsView();toast('Account sent to Atonia for approval')};dlg.showModal()};
 if($('#inv'))$('#inv').onclick=()=>{dlg.innerHTML=`<form id="if" style="display:contents"><header><div><h2 id="dtitle">Invite a teammate</h2><p class="a-sub">They get an email to set their password. In this preview no email is sent.</p></div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body" style="display:grid;gap:16px;align-content:start">${fld('i1','Full name','','text','required')}${fld('i2','Email','','email','required')}${sel('i3','Role',ROLES.slice(1))}</div><footer><button class="btn navy">Invite</button></footer></form>`;
  $('#if').onsubmit=e=>{e.preventDefault();if(!e.target.checkValidity())return;const n=$('#i1').value.trim();D.team.push({id:'T'+(D.team.length+1),name:n,email:$('#i2').value.trim(),role:$('#i3').value,status:'Pending',invited:new Date().toISOString().slice(0,10),last:''});dlg.close();settingsView();toast(`${n} invited`)};dlg.showModal()};
 $$('[data-role]').forEach(b=>b.onclick=()=>{const m=D.team[b.dataset.role];dlg.innerHTML=`<form id="rf" style="display:contents"><header><div><h2 id="dtitle">Edit role</h2><p class="a-sub">${esc(m.name)}</p></div><button class="a-icon" type="button" data-x aria-label="Close">${ico('x')}</button></header><div class="body" style="display:grid;gap:16px;align-content:start">${sel('r1','Role',ROLES,m.role)}</div><footer><button class="btn line" type="button" id="rm">Remove from team</button><button class="btn navy">Save role</button></footer></form>`;
  $('#rf').onsubmit=e=>{e.preventDefault();m.role=$('#r1').value;dlg.close();settingsView();toast(`${m.name} is now ${m.role}`)};
  $('#rm').onclick=()=>{const i=D.team.indexOf(m);D.team.splice(i,1);dlg.close();settingsView();toast(`${m.name} removed`,()=>{D.team.splice(i,0,m);settingsView()})};dlg.showModal()})};

/* ---------- developer docs (placeholder) ---------- */
const DOCS=[['overview','Overview'],['authentication','Authentication'],['lifecycle','Policy lifecycle'],['webhooks','Webhooks'],['imports','Imports'],['errors','Errors'],['reference','API reference'],['changelog','Changelog']];
const code=t=>`<pre class="p-code"><code>${esc(t)}</code></pre>`;
const DOC={
 overview:()=>`<h2>Connect your company to Atonia</h2><p>The Partner API lets your systems receive applications, issue policies and handle claims for business Atonia places with you, without retyping anything. You get signed webhooks when something happens, and a REST API to answer.</p><ol class="p-steps"><li>Create a sandbox key in <a href="#/settings/api">Settings → API Credentials</a>.</li><li>Add a webhook endpoint in <a href="#/settings/webhooks">Settings → Webhooks</a>.</li><li>Answer a test application, issue a policy and settle a test claim in the sandbox.</li><li>Ask Atonia to switch you to live keys.</li></ol>`,
 authentication:()=>`<h2>Authentication</h2><p>Send your key as a bearer token on every request. Sandbox keys start <code>at_test_</code> and live keys <code>at_live_</code>. Keep keys on your server; never put one in a browser or mobile app.</p>${code('curl https://api.atoniabrokers.com/partner/v1/applications \\\n  -H "Authorization: Bearer at_test_…"')}`,
 lifecycle:()=>`<h2>Policy lifecycle</h2><p>An application moves from <b>Submitted</b> to <b>Under Review</b>, then to <b>Approved</b> or <b>Rejected</b>; you can ask for more information on the way. An approved application becomes a policy when the customer pays. A policy is <b>Scheduled</b> until its start date, then <b>Active</b> until it expires or is cancelled.</p>`,
 webhooks:()=>`<h2>Webhooks</h2><p>Atonia sends a POST with a JSON body to each endpoint you add. Every request carries an <code>Atonia-Signature</code> header: an HMAC-SHA256 of the raw body with your endpoint’s secret. Check it before you trust the body. Answer with a 2xx within 10 seconds; failed deliveries are retried with back-off for 24 hours.</p>${code('{\n  "id": "evt_…",\n  "type": "claim.filed",\n  "created_at": "2026-12-17T09:12:00Z",\n  "data": { "claim_id": "CLM-7301", "policy_id": "ATN-1001" }\n}')}`,
 imports:()=>`<h2>Imports</h2><p>Use <a href="#/imports">Imports</a> to bring in a policy book or a price list from a CSV file. The API version takes the same columns as JSON and returns the same row-by-row preview before you commit.</p>`,
 errors:()=>`<h2>Errors</h2><p>Errors come back as JSON with a status, a title and a detail written for people. Validation errors name the field.</p>${code('{\n  "status": 400,\n  "title": "Bad Request",\n  "detail": "premium must be a number",\n  "field": "premium"\n}')}`,
 reference:()=>`<h2>API reference</h2><p class="a-note">Placeholder: the endpoint reference is published once the Atonia Partner API is live.</p><div class="a-scroll"><table class="a-t"><thead><tr><th scope="col">Endpoint</th><th scope="col">What it does</th></tr></thead><tbody>${[['GET /applications','Applications waiting on you'],['POST /applications/{id}/decision','Approve, reject or ask for information'],['POST /policies','Issue a policy for an approved application'],['GET /claims','Claims on your policies'],['POST /claims/{id}/decision','Decide or settle a claim'],['POST /imports','Upload a policy book or price list']].map(r=>`<tr><td><code>${r[0]}</code></td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`,
 changelog:()=>`<h2>Changelog</h2><ul class="p-log"><li><b>${day('2026-12-20')}</b> Insurer portal preview published.</li></ul>`};
const docsView=()=>{const tab=DOCS.some(d=>d[0]===sub)?sub:'overview';$('#view').innerHTML=`${tabs('developers',DOCS,tab,'Documentation')}<article class="a-card p-doc">${DOC[tab]()}<p class="a-sub" style="margin-top:28px">Preview documentation. The Partner API is not live yet.</p></article>`};

/* ---------- shell ---------- */
const NAV=[['dashboard','Dashboard','home'],['products','Products','box'],['checks','Customer checks','check'],['applications','Applications','case'],['policies','Policies','policy'],['claims','Claims','alert'],['imports','Imports','down',1],['reports','Reports','clock'],['settings','Settings','gear'],['developers','Developers','note']];
const count={applications:()=>D.applications.filter(a=>['Submitted','Under Review'].includes(a.status)).length,claims:()=>D.claims.filter(c=>['New','Disputed'].includes(c.status)).length,products:()=>isAdmin()?D.requests.filter(r=>r.status==='Awaiting company admin').length:0};
const ini=n=>n.split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const nav=()=>{$('#nav').innerHTML=NAV.filter(n=>!n[3]||isAdmin()).map(n=>{const c=count[n[0]]?count[n[0]]():0;return `<a href="#/${n[0]}" ${n[0]===cur?'aria-current="page"':''}>${ico(n[2])}${n[1]}${c?`<em aria-label="${c} need attention">${c}</em>`:''}</a>`}).join('')+`<a href="index.html">${ico('out')}Atonia website</a>`;
 $$('[data-initials]').forEach(e=>e.textContent=ini(D.me.name));$$('[data-name]').forEach(e=>e.textContent=D.me.name);$$('[data-email]').forEach(e=>e.textContent=D.me.email);$$('[data-myrole]').forEach(e=>e.textContent=D.me.role);
 $$('[data-company]').forEach(e=>e.textContent=D.company.name);$$('[data-code]').forEach(e=>e.textContent=D.company.code);
 $('#review').hidden=D.company.status==='approved'};
const TITLES={dashboard:'Dashboard',checks:'Customer checks',imports:'Imports',reports:'Reports',settings:'Settings',developers:'Developers'};
const draw=()=>{
 if(cur==='dashboard')dash();
 else if(cur==='products'){const t=sub==='requests'?'requests':'products',head=`<div class="p-head">${tabs('products',[['products','Products'],['requests','Listing Requests']],t,'Products')}${canPropose()?'<button class="btn navy" type="button" id="newl">Create listing</button>':''}</div>`;list(t,head);if($('#newl'))$('#newl').onclick=()=>proposeChange()}
 else if(cur==='claims')list('claims',tabs('claims',[['managed','Managed'],['assisted','Assisted']],sub==='assisted'?'assisted':'managed','Claims tracks'));
 else if(VIEWS[cur])list(cur);
 else({checks:checksView,imports:importsView,reports:reportsView,settings:settingsView,developers:docsView})[cur]()};
const refresh=()=>{nav();draw()};
const side=o=>{$('#side').classList.toggle('open',o);$('#burger').setAttribute('aria-expanded',o);if(o)$('#sideclose').focus()};
$('#burger').onclick=()=>side(true);$('#sideclose').onclick=()=>{side(false);$('#burger').focus()};$('#scrim').onclick=()=>side(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){side(false);$('#acct-menu').hidden=true}});
$('#nav').addEventListener('click',e=>{if(e.target.closest('a'))side(false)});
$('#me-btn').onclick=e=>{e.stopPropagation();const m=$('#acct-menu');m.hidden=!m.hidden;$('#me-btn').setAttribute('aria-expanded',!m.hidden)};
document.addEventListener('click',e=>{if(!e.target.closest('#acct-menu'))$('#acct-menu').hidden=true});
$$('[data-signout]').forEach(b=>b.onclick=async()=>{b.disabled=true;await AUTH.signOut();location.replace('portal-login.html?why=out')});
// Confirm the session with the API, and pick up changes since sign-in (a review
// decided, a role changed). A removed account or suspended company goes back to sign-in.
AUTH.call('/v1/partner/me').then(j=>{if(!j)return;const x=AUTH.load();if(x){x.user=j.user;x.company=j.company;AUTH.save(x)}fromApi(j.user,j.company);refresh()})
 .catch(e=>{if(e.status===401||e.status===403){AUTH.save(null);toLogin('expired')}});
const route=first=>{const [a,b]=location.hash.replace(/^#\/?/,'').split('/'),was=cur,wasSub=sub;cur=NAV.some(n=>n[0]===a&&(!n[3]||isAdmin()))?a:'dashboard';sub=b||'';if(cur!==was||sub!==wasSub){q='';f=''}if(dlg.open)dlg.close();
 const t=TITLES[cur]||(cur==='products'&&sub==='requests'?'Listing Requests':VIEWS[cur].t);$('#title').textContent=t;document.title=t+' | Atonia Insurer Portal';refresh();
 if(first!==true){scrollTo(0,0);if(was!==cur)$('#title').focus({preventScroll:true})}};
addEventListener('hashchange',e=>{if(location.hash==='#view'){$('#view').setAttribute('tabindex','-1');$('#view').focus();return}route()});route(true);
}
}
