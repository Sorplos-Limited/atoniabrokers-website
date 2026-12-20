/* Partner application form.
   Sends to the same backend as the contact form (/api/enquiries). The text of the
   message starts with "PARTNER APPLICATION" so it is easy to pick out.
   If the server cannot be reached, the visitor can send it by email instead. */
{
const $=s=>document.querySelector(s);
const form=$('#pform');
if(form){
 const val=id=>$(id).value.trim();
 document.querySelectorAll('[data-ptype]').forEach(a=>a.addEventListener('click',()=>{$('#ptype').value=a.dataset.ptype}));
 const API=window.ATONIA_API??(location.port==='5501'?'http://127.0.0.1:8001':'');
 const btn=form.querySelector('button[type=submit]'),btnText=btn.textContent;
 const busy=b=>{btn.disabled=b;btn.textContent=b?'Sending…':btnText};
 const fail=(msg,id)=>{$('#perr').textContent=msg;form.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));if(id){$(id).setAttribute('aria-invalid','true');$(id).focus()}};
 form.addEventListener('submit',async e=>{
  e.preventDefault();$('#psent').classList.remove('show');
  if(!val('#porg'))return fail('Please add your organisation\'s name.','#porg');
  if(!$('#ptype').value)return fail('Please choose the type of partner.','#ptype');
  if(!val('#pname'))return fail('Please add your name.','#pname');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('#pemail')))return fail('Please add a valid email address.','#pemail');
  if(!val('#pmsg'))return fail('Please tell us briefly how you would like to work together.','#pmsg');
  if(!$('#pconsent').checked)return fail('Please tick the consent box so we can reply.','#pconsent');
  fail('');
  const detail=`PARTNER APPLICATION\nType: ${$('#ptype').value}\nRole: ${val('#prole')||'Not given'}\nWebsite: ${val('#psite')||'Not given'}\nRC or licence number: ${val('#preg')||'Not given'}\n\n${val('#pmsg')}`;
  const text=`Organisation: ${val('#porg')}\nName: ${val('#pname')}\nEmail: ${val('#pemail')}\nPhone: ${val('#pphone')||'Not given'}\n\n${detail}`;
  $('#ppre').textContent=text;
  $('#pmailto').href='mailto:info@atoniabrokers.com?subject='+encodeURIComponent('Partner application: '+val('#porg'))+'&body='+encodeURIComponent(text);
  busy(true);let saved=false;const head=$('#psent b'),sub=$('#psent span');
  try{
   const r=await fetch(API+'/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({name:val('#pname'),company:val('#porg'),email:val('#pemail'),phone:val('#pphone'),topic:'Something else',renewal_month:'',message:detail,consent:true,page:location.pathname,website:$('#pweb').value})});
   const j=await r.json().catch(()=>({}));
   if(r.ok){saved=true;head.textContent='Application received.';sub.textContent='Thank you. An Atonia broker will read it and reply to you.';form.reset()}
   else if(r.status===422||r.status===429){fail(typeof j.detail==='string'?j.detail:'Please check the form and try again.');busy(false);return}
  }catch(_){/* server unreachable: fall back to email */}
  if(!saved){head.textContent='We could not send it automatically.';sub.textContent='Please open it in your email app, or copy it and send it to info@atoniabrokers.com.'}
  $('#pacts').style.display=saved?'none':'flex';$('#ppre').style.display=saved?'none':'';
  busy(false);$('#psent').classList.add('show');$('#psent').scrollIntoView({block:'nearest'});
 });
 $('#pcopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('To: info@atoniabrokers.com\n\n'+$('#ppre').textContent);$('#pcopy').textContent='Copied'}catch(_){$('#pcopy').textContent='Select the text below to copy'}});
}
}
