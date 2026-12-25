{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const naira=n=>'₦'+Math.round(n).toLocaleString('en-GB');
const num=v=>{const n=parseFloat(String(v).replace(/[^0-9.]/g,''));return isFinite(n)?n:0};
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();
document.documentElement.classList.add('js');

/* mega menus */
const mis=$$('.mi');
const closeAll=()=>mis.forEach(m=>{m.classList.remove('open');const b=m.querySelector('button');if(b)b.setAttribute('aria-expanded','false')});
mis.forEach((m,k)=>{const b=m.querySelector('button');if(!b)return;
 b.type='button';const mg=m.querySelector('.mega');if(mg){mg.id='mega'+k;b.setAttribute('aria-controls',mg.id)}
 b.addEventListener('click',e=>{e.stopPropagation();const o=!m.classList.contains('open');closeAll();if(o){m.classList.add('open');b.setAttribute('aria-expanded','true')}});
 m.addEventListener('mouseenter',()=>{if(matchMedia('(hover:hover)').matches){closeAll();m.classList.add('open');b.setAttribute('aria-expanded','true')}});
 m.addEventListener('mouseleave',()=>{if(matchMedia('(hover:hover)').matches)closeAll()});
 m.addEventListener('focusout',e=>{if(!m.contains(e.relatedTarget)){m.classList.remove('open');b.setAttribute('aria-expanded','false')}});
 m.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('open')){e.stopPropagation();closeAll();b.focus()}});
});
document.addEventListener('click',e=>{if(!e.target.closest('.mi'))closeAll()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeAll();closeDrawer()}});

/* drawer */
const drawer=$('#drawer'),burger=$('#burger');
const focusables=()=>drawer?[...drawer.querySelectorAll('a[href],button,summary')].filter(el=>el.offsetParent!==null):[];
const closeDrawer=()=>{if(!drawer||!drawer.classList.contains('open'))return;drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');document.documentElement.classList.remove('drawer-open');if(burger){burger.setAttribute('aria-expanded','false');burger.focus()}};
if(burger)burger.addEventListener('click',()=>{drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');document.documentElement.classList.add('drawer-open');burger.setAttribute('aria-expanded','true');const c=drawer.querySelector('.close');if(c)c.focus()});
if(drawer){
 drawer.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeDrawer()});
 drawer.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=focusables();if(!f.length)return;const first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
 matchMedia('(min-width:1241px)').addEventListener('change',e=>{if(e.matches)closeDrawer()});
}

/* sticky phone bar: hidden over the hero and while typing */
const sticky=$('.sticky');
if(sticky){
 const typing=()=>{const a=document.activeElement;return a&&a.matches('input,textarea,select')};
 const upd=()=>sticky.classList.toggle('show',scrollY>innerHeight*.7&&!typing());
 addEventListener('scroll',upd,{passive:true});document.addEventListener('focusin',upd);document.addEventListener('focusout',()=>setTimeout(upd,0));upd();
}

/* tab keyboard support */
const tabKeys=(list,sel)=>list.addEventListener('keydown',e=>{const ts=[...list.querySelectorAll(sel)],i=ts.indexOf(document.activeElement);if(i<0)return;
 const n=e.key==='ArrowRight'||e.key==='ArrowDown'?i+1:e.key==='ArrowLeft'||e.key==='ArrowUp'?i-1:e.key==='Home'?0:e.key==='End'?ts.length-1:null;
 if(n===null)return;e.preventDefault();const t=ts[(n+ts.length)%ts.length];t.focus();t.click()});
const syncTabs=(list,sel)=>list.querySelectorAll(sel).forEach(t=>t.tabIndex=t.getAttribute('aria-selected')==='true'?0:-1);

/* hero carousel */
const slides=$$('.slide');
if(slides.length){
 const dots=$('#dots'),hero=$('#hero');let i=0,t=null;
 dots.innerHTML=slides.map((_,k)=>`<button class="dot" aria-label="Show slide ${k+1}"><i><b></b></i></button>`).join('');
 const db=[...dots.children];
 const go=k=>{i=(k+slides.length)%slides.length;slides.forEach((s,j)=>{s.classList.toggle('on',j===i);s.setAttribute('aria-hidden',j!==i)});db.forEach((d,j)=>{d.classList.remove('on');if(j===i){void d.offsetWidth;d.classList.add('on')}});clearTimeout(t);if(!hero.classList.contains('stopped')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)t=setTimeout(()=>{if(!hero.classList.contains('paused'))go(i+1);else go(i)},7000)};
 db.forEach((d,k)=>d.addEventListener('click',()=>go(k)));
 $('#prev').addEventListener('click',()=>go(i-1));$('#next').addEventListener('click',()=>go(i+1));
 const pb=document.createElement('button');pb.className='arrow pause';pb.type='button';
 const setStop=on=>{hero.classList.toggle('stopped',on);pb.setAttribute('aria-pressed',on);pb.setAttribute('aria-label',on?'Play slides':'Pause slides');pb.innerHTML=on?'<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>';if(!on)go(i);else clearTimeout(t)};
 $('#next').after(pb);pb.addEventListener('click',()=>setStop(!hero.classList.contains('stopped')));setStop(matchMedia('(prefers-reduced-motion: reduce)').matches);
 hero.addEventListener('focusin',()=>hero.classList.add('paused'));hero.addEventListener('focusout',e=>{if(!hero.contains(e.relatedTarget)){hero.classList.remove('paused');go(i)}});
 hero.addEventListener('mouseenter',()=>hero.classList.add('paused'));hero.addEventListener('mouseleave',()=>{hero.classList.remove('paused');go(i)});
 hero.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)});
 let sx=null;hero.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});hero.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)go(i+(dx<0?1:-1));sx=null});
 go(0);
}

/* product picker tabs */
const pt=$('#ptabs');
if(pt){
 $$('.ptab').forEach(b=>{b.type='button';b.id='tab-'+b.dataset.k;const g=$(`.tiles[data-k="${b.dataset.k}"]`);if(g){g.id='panel-'+b.dataset.k;g.setAttribute('role','tabpanel');g.setAttribute('aria-labelledby',b.id);b.setAttribute('aria-controls',g.id)}});
 pt.addEventListener('click',e=>{const b=e.target.closest('.ptab');if(!b)return;$$('.ptab').forEach(x=>x.setAttribute('aria-selected',x===b));$$('.tiles').forEach(g=>g.hidden=g.dataset.k!==b.dataset.k);syncTabs(pt,'.ptab')});
 tabKeys(pt,'.ptab');syncTabs(pt,'.ptab');
}

/* risk map */
const spots=$('#spots');
if(spots){
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 $('#stars').innerHTML=Array.from({length:46},()=>`<circle cx="${(rnd()*760).toFixed(1)}" cy="${(rnd()*200).toFixed(1)}" r="${(rnd()*1.3+.4).toFixed(2)}"/>`).join('');
 $('#racks').innerHTML=[0,1,2,3,4].map(i=>{const x=224+i*44;return `<rect x="${x}" y="166" width="30" height="60" rx="2" fill="#0f2341" stroke="#3b5d86"/>`+[0,1,2,3,4,5].map(j=>`<rect x="${x+5}" y="${172+j*9}" width="20" height="4" fill="#2f527c"/><circle cx="${x+23}" cy="${174+j*9}" r="1.6" fill="${(i+j)%3?'#6fd39c':'#c9a45c'}"/>`).join('')}).join('');
 $('#desks').innerHTML=[0,1,2,3].map(i=>{const x=222+i*58;return `<circle cx="${x+18}" cy="266" r="7" fill="#e8edf3"/><rect x="${x+9}" y="274" width="18" height="26" rx="6" fill="#e8edf3"/><rect x="${x}" y="286" width="48" height="6" fill="#c9a45c"/><rect x="${x+28}" y="268" width="18" height="14" rx="1.5" fill="#0f2341" stroke="#7d99bd"/><rect x="${x+6}" y="292" width="3" height="16" fill="#a9812f"/><rect x="${x+40}" y="292" width="3" height="16" fill="#a9812f"/>`}).join('');
 $('#boxes').innerHTML=[[214,436],[248,436],[282,436],[214,404],[248,404]].map(b=>`<rect x="${b[0]}" y="${b[1]}" width="32" height="32" fill="#a9812f"/><rect x="${b[0]}" y="${b[1]}" width="32" height="6" fill="#d4af6a"/><rect x="${b[0]+14}" y="${b[1]}" width="4" height="32" fill="#8a6825"/>`).join('')+'<rect x="208" y="466" width="116" height="4" fill="#6b5320"/>';
 $('#door').innerHTML=Array.from({length:8},(_,i)=>`<rect x="362" y="${408+i*8}" width="88" height="4"/>`).join('');
 $('#mast').innerHTML=Array.from({length:18},(_,i)=>`<line x1="638" y1="${110+i*20}" x2="648" y2="${120+i*20}"/>`).join('');
 const RISK=JSON.parse($('#riskdata').textContent);
 const keys=Object.keys(RISK);
 spots.innerHTML=keys.map(k=>{const r=RISK[k];return `<g class="hs" data-k="${k}" tabindex="0" role="button" aria-label="${esc(r.t)}"><circle class="ring" cx="${r.x}" cy="${r.y}" r="13"/><circle class="dot" cx="${r.x}" cy="${r.y}" r="13"/><text x="${r.x}" y="${r.y+4}">+</text></g>`}).join('');
 $('#chips').innerHTML=keys.map(k=>`<button class="chip" data-k="${k}" aria-pressed="false">${esc(RISK[k].n)}</button>`).join('');
 const show=k=>{const r=RISK[k];$$('.hs').forEach(g=>g.classList.toggle('on',g.dataset.k===k));$$('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
  $('#note').innerHTML=`<h3>${esc(r.t)}</h3><p>${esc(r.p)}</p><ul>${r.c.map(c=>`<li>${esc(c)}</li>`).join('')}</ul><p class="ask">${esc(r.a)}</p><a class="btn gold" href="${esc(r.href)}">Explore this cover <svg><use href="#i-arrow"/></svg></a>`};
 spots.addEventListener('click',e=>{const g=e.target.closest('.hs');if(g)show(g.dataset.k)});
 spots.addEventListener('keydown',e=>{const g=e.target.closest('.hs');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();show(g.dataset.k)}});
 $('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)show(b.dataset.k)});
 show('board');
}

/* cover check */
const qs=$('#qs');
if(qs){
 const Q=JSON.parse($('#checkdata').textContent);
 const ans=['y','u','n',null,null,null,null,null];
 qs.innerHTML=Q.map((x,i)=>`<div class="q"><p>${esc(x.q)}<small>${esc(x.s)}</small></p><div class="seg" role="group" aria-label="${esc(x.q)}">${[['y','Yes'],['u','Not sure'],['n','No']].map(o=>`<button type="button" data-i="${i}" data-v="${o[0]}" aria-pressed="false">${o[1]}</button>`).join('')}</div></div>`).join('');
 const arc=p=>{const a=Math.PI*(1-p),r=92;return [110+r*Math.cos(a),112-r*Math.sin(a)]};
 const render=()=>{
  $$('.seg button').forEach(b=>b.setAttribute('aria-pressed',ans[b.dataset.i]===b.dataset.v));
  const done=ans.filter(Boolean).length,sc=Math.round(Q.reduce((t,x,i)=>t+(ans[i]==='y'?x.w:ans[i]==='u'?x.w*.35:0),0));
  $('#score').textContent=done?sc:'–';
  const [ex,ey]=arc(Math.max(.001,Math.min(1,sc/100))),col=sc>=75?'#6fd39c':sc>=45?'#e9c46a':'#f08f7c';
  $('#gsv').innerHTML=`<path d="M18 112 A92 92 0 0 1 202 112" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="14" stroke-linecap="round"/>${done?`<path d="M18 112 A92 92 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round"/>`:''}`;
  $('#verdict').textContent=!done?'Answer the questions to see your score':done<Q.length?`${Q.length-done} question${Q.length-done===1?'':'s'} to go`:sc>=75?'Well protected, with a few things to confirm':sc>=45?'Some important gaps to close':'Significant gaps to address soon';
  const gaps=Q.map((x,i)=>({x,a:ans[i]})).filter(o=>o.a==='n'||o.a==='u').sort((a,b)=>(a.a==='n'?0:1)-(b.a==='n'?0:1)||b.x.w-a.x.w).slice(0,4);
  $('#gaps').innerHTML=gaps.length?gaps.map(o=>`<li><b>${esc(o.x.g)}</b><span>${o.a==='n'?'Gap':'To confirm'}: ${esc(o.x.c)}</span></li>`).join(''):'<li><b>No gaps flagged yet</b><span>Answer "No" or "Not sure" where it applies.</span></li>';
 };
 qs.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;ans[b.dataset.i]=b.dataset.v;$('#exmark').textContent='Your answers stay on this page unless you send them.';render()});
 render();
 $('#sendcheck').addEventListener('click',()=>{const lines=Q.map((x,i)=>`- ${x.q} ${ans[i]==='y'?'Yes':ans[i]==='u'?'Not sure':ans[i]==='n'?'No':'Not answered'}`).join('\n');try{sessionStorage.setItem('atoniaCheck',`Cover check score: ${$('#score').textContent}/100\n${lines}`)}catch(_){}});
}

/* calculators */
const bars=(rows,max)=>rows.map(r=>`<div class="bar"><span>${esc(r[0])}</span><i class="${r[2]||''}" style="width:${max?Math.max(1,r[1]/max*100):1}%"></i><b>${naira(r[1])}</b></div>`).join('');
if($('#si')){
 const calcU=()=>{const si=num($('#si').value),rv=num($('#rv').value),loss=num($('#loss').value),xs=num($('#xs').value);
  const ratio=rv>0?Math.min(1,si/rv):1,paid=Math.max(0,Math.min(loss*ratio,si)-xs),short=Math.max(0,loss-paid);
  $('#paid').textContent=naira(paid);$('#paid').className='big '+(ratio<1?'bad':'ok');
  $('#ubars').innerHTML=bars([['Your loss',loss,''],['Insurer pays',paid,'g'],['You bear',short,'r']],loss);
  $('#usum').innerHTML=rv>0&&ratio<1?`You are insured for <b>${Math.round(ratio*100)}%</b> of replacement value, so about <b>${naira(short)}</b> of this loss would fall on the business. Raising the sum insured to <b>${naira(rv)}</b> removes the average penalty.`:short>Math.min(xs,loss)?`Average would not apply, but this loss is bigger than your sum insured, so about <b>${naira(short)}</b> would fall on the business, including the excess.`:`Your sum insured meets the replacement value, so average would not apply. You bear only the excess of <b>${naira(Math.min(xs,loss))}</b>.`};
 const calcG=()=>{const st=num($('#staffn').value),em=num($('#emol').value),pay=st*em,gl=pay*3,ns=pay/12*.01;
  $('#glife').textContent=naira(gl);
  $('#gbars').innerHTML=bars([['Annual payroll',pay,''],['Group life minimum',gl,'g']],gl)+`<div class="bar"><span>NSITF a month</span><i class="r" style="width:${gl?Math.max(1,ns/gl*100):1}%"></i><b>${naira(ns)}</b></div>`;
  $('#gsum').innerHTML=st&&em?`For <b>${st.toLocaleString('en-GB')}</b> employees on an average of <b>${naira(em)}</b> a year, each employee needs life cover of at least <b>${naira(em*3)}</b>. Your NSITF contribution would be about <b>${naira(ns)}</b> a month (<b>${naira(ns*12)}</b> a year).`:'Enter your headcount and average emolument.'};
 $$('.money input,#staffn').forEach(el=>{el.addEventListener('input',()=>{calcU();calcG()});el.addEventListener('blur',()=>{const n=num(el.value);el.value=n?n.toLocaleString('en-GB'):''})});
 calcU();calcG();
}

/* claims centre */
const cs=$('#csteps');
if(cs){
 const C=JSON.parse($('#claimdata').textContent);
 cs.innerHTML=C.steps.map((s,i)=>`<button class="stepb" type="button" role="tab" id="stage${i}" aria-controls="cstep" data-i="${i}" aria-selected="false"><small>Stage ${i+1}</small><b>${esc(s[0])}</b></button>`).join('');
 const panel=$('#cstep');if(panel)panel.setAttribute('role','tabpanel');tabKeys(cs,'.stepb');
 const showS=i=>{$$('.stepb').forEach(b=>b.setAttribute('aria-selected',+b.dataset.i===i));syncTabs(cs,'.stepb');if(panel)panel.setAttribute('aria-labelledby','stage'+i);const s=C.steps[i];$('#cstep').innerHTML=`<div><h3>${esc(s[0])}</h3><p style="margin-top:10px">${esc(s[1])}</p></div><div><b>What you do</b><ul>${s[2].map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`};
 cs.addEventListener('click',e=>{const b=e.target.closest('.stepb');if(b)showS(+b.dataset.i)});showS(0);
 const saved=store.get('atoniaClaimList')||[];
 $('#clist').innerHTML=C.first.map((t,i)=>`<label><input type="checkbox" data-i="${i}" ${saved.includes(i)?'checked':''}><span>${esc(t)}</span></label>`).join('');
 const upd=()=>{const on=$$('#clist input').filter(x=>x.checked).map(x=>+x.dataset.i);store.set('atoniaClaimList',on);$('#cmeter').style.width=(on.length/C.first.length*100)+'%';$('#ccount').textContent=`${on.length} of ${C.first.length} done`};
 $('#clist').addEventListener('change',upd);upd();
 const sel=$('#ctype');sel.innerHTML=Object.keys(C.docs).map(k=>`<option>${esc(k)}</option>`).join('');
 const showD=()=>{$('#cdocT').textContent=sel.value;$('#cdoc').innerHTML=C.docs[sel.value].map(t=>`<li>${esc(t)}</li>`).join('')};sel.addEventListener('change',showD);showD();
}

/* contact form: saves to the Atonia backend, email stays as backup */
const form=$('#form');
if(form){
 const topics=JSON.parse($('#topicdata').textContent),sel=$('#ftopic');
 sel.innerHTML=topics.map(t=>`<option>${esc(t)}</option>`).join('');
 const want=new URLSearchParams(location.search).get('topic');if(want&&topics.includes(want))sel.value=want;
 try{const c=sessionStorage.getItem('atoniaCheck');if(c){$('#fmsg').value=c;sessionStorage.removeItem('atoniaCheck')}}catch(_){}
 // Same server in production; FastAPI on port 8001 while testing with Live Server.
 const API=window.ATONIA_API??(location.port==='5501'?'http://127.0.0.1:8001':null); // null: no backend yet, email only
 const btn=form.querySelector('button[type=submit]'),btnText=btn?btn.textContent:'';
 const busy=b=>{if(btn){btn.disabled=b;btn.textContent=b?'Sending…':btnText}};
 form.addEventListener('submit',async e=>{e.preventDefault();
  const n=$('#fname').value.trim(),em=$('#femail').value.trim(),co=$('#fco').value.trim(),ph=$('#fphone').value.trim(),rn=$('#frenew').value,msg=$('#fmsg').value.trim();
  const bad=[[!n,'#fname'],[!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em),'#femail'],[!$('#fconsent').checked,'#fconsent']];
  bad.forEach(([b,s])=>{const el=$(s);if(b){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','ferr')}else{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}});
  const first=bad.find(x=>x[0]);
  if(first){$('#ferr').textContent=first[1]==='#fconsent'?'Please tick the consent box so we can reply.':'Please add your name and a valid email address.';$(first[1]).focus();return}
  $('#ferr').textContent='';
  const body=`Name: ${n}\nCompany: ${co}\nEmail: ${em}\nPhone: ${ph}\nArea to review: ${sel.value}\nNext renewal: ${rn}\n\n${msg}`;
  $('#pre').textContent=body;
  $('#mailto').href='mailto:info@atoniabrokers.com?subject='+encodeURIComponent('Cover review request: '+(co||n))+'&body='+encodeURIComponent(body);
  const head=$('#sent b'),sub=$('#sent span');
  if(API===null){/* No enquiry API is live: offer the email draft, as before. */
   $('#pre').style.display='';const acts0=$('#sent div');if(acts0)acts0.style.display='flex';
   $('#sent').classList.add('show');$('#sent').scrollIntoView({block:'nearest'});$('#sent').focus({preventScroll:true});return}
  busy(true);let saved=false;
  try{const r=await fetch(API+'/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({name:n,company:co,email:em,phone:ph,topic:sel.value,renewal_month:rn,message:msg,consent:true,page:location.pathname,website:($('#fweb')||{}).value||''})});
   const j=await r.json().catch(()=>({}));
   if(r.ok){saved=true;head.textContent='Request received.';sub.textContent=j.message||'Thank you, an Atonia broker will be in touch.';form.reset();sel.value=want&&topics.includes(want)?want:topics[0]}
   else if(r.status===422||r.status===429){$('#ferr').textContent=j.detail||'Please check the form.';busy(false);return}
  }catch(_){/* server unreachable: fall back to email */}
  if(!saved){head.textContent='We could not send it automatically.';sub.textContent='Please open it in your email app, or copy it and send it to info@atoniabrokers.com.'}
  const acts=$('#sent div');if(acts)acts.style.display=saved?'none':'flex';$('#pre').style.display=saved?'none':'';
  busy(false);$('#sent').classList.add('show');$('#sent').scrollIntoView({block:'nearest'});$('#sent').focus({preventScroll:true});
 });
 $('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('To: info@atoniabrokers.com\n\n'+$('#pre').textContent);$('#copy').textContent='Copied'}catch(_){$('#copy').textContent='Select the text below to copy'}});
}

/* reveal on scroll */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'});
 $$('.rv').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('in');else{el.classList.add('pre');io.observe(el)}});
}
}
