/* SAMPLE DATA for the insurer portal preview. Every company, person, policy, claim and
   amount here is invented, apart from the product names, which come from the site.
   To go live, replace this file with data loaded from the Atonia API for the
   signed-in insurer. */
window.ATONIA_PORTAL=(()=>{
const company={name:'Sample Insurer A',code:'SIA',licence:'NAICOM/SAMPLE/0001',address:'12 Sample Close, Victoria Island, Lagos',contact:'+234 800 000 0000 · partners@sample-insurer.example',claimsEmail:'claims@sample-insurer.example',status:'approved'};

const P=[["Directors' and officers' liability",'General','directors-officers'],['Cyber insurance','General','cyber'],['Property and business interruption','General','property'],['Group life assurance','Life','group-life'],['Group health and personal accident','Health','group-health'],['Goods in transit, cargo and fleet','Motor','transit-motor'],['Home buildings and contents','General','home'],['Professional indemnity','General','professional-indemnity']];
const products=P.map((p,i)=>({id:'LST-'+(101+i),name:p[0],category:p[1],provider:'SIA-'+p[2].toUpperCase().slice(0,6)+'-0'+(i+1),status:i===6?'In review':i===7?'Paused':'Published',track:i%3===2?'Assisted':'Managed',version:'v'+(1+i%3),page:p[2]+'.html'}));

const requests=[
 {id:'REQ-311',product:products[6].name,change:'New listing',by:'Kola Underwriter',date:'2026-12-16',status:'Awaiting Atonia'},
 {id:'REQ-310',product:products[1].name,change:'Base rate, Excess',by:'Kola Underwriter',date:'2026-12-14',status:'Awaiting company admin'},
 {id:'REQ-309',product:products[3].name,change:'Benefits wording',by:'Ngozi Sample',date:'2026-12-02',status:'Approved'},
 {id:'REQ-308',product:products[0].name,change:'Limit options',by:'Kola Underwriter',date:'2026-11-20',status:'Rejected'}];

const checks=products.filter(p=>p.status!=='In review').map((p,i)=>({id:p.id,product:p.name,code:p.provider,selfie:i%2===0,declaration:i!==3,photos:/Property|Home|transit/.test(p.name)}));

const C=[['Palmgrove Foods Ltd','ifeoma@palmgrove.example'],['Northbank Logistics','musa@northbank.example'],['Cedar & Stone Architects','tolu@cedarstone.example'],['Brightwell Clinics','ada@brightwell.example'],['Kestrel Payments','femi@kestrel.example'],['Oakline Construction','bayo@oakline.example'],['The Sample Family','sample.family@example.com'],['Mrs R. Example','r.example@example.com']];

const AS=['Submitted','Under Review','Additional Information Requested','Approved','Rejected','Expired'];
const applications=[[0,0,1,2450000,'2026-12-18'],[1,5,0,1860000,'2026-12-17'],[2,7,2,940000,'2026-12-15'],[3,4,1,3200000,'2026-12-12'],[4,1,3,1290000,'2026-12-09'],[5,2,3,1740000,'2026-12-03'],[6,6,4,295000,'2026-11-28'],[7,6,5,385000,'2026-11-10']].map((r,i)=>({id:'APP-'+(5201+i),ref:'SIA-A-'+(8800+i*7),customer:C[r[0]][0],email:C[r[0]][1],product:P[r[1]][0],status:AS[r[2]],premium:r[3],date:r[4],requests:r[2]===2?2:r[2]===1?1:0}));

const PS=['Active','Active','Active','Scheduled','Active','Expired','Active','Cancelled','Active','Active'];
const policies=[[0,0,2450000,'2026-07-08'],[1,5,1860000,'2026-07-21'],[2,7,940000,'2026-08-05'],[3,4,3200000,'2027-01-01'],[4,1,1290000,'2026-09-02'],[5,2,1740000,'2025-10-14'],[3,3,2360000,'2026-10-24'],[6,6,295000,'2026-06-11'],[7,6,385000,'2026-11-03'],[0,2,1120000,'2026-12-01']].map((r,i)=>{const y=+r[3].slice(0,4);return{id:'ATN-'+(1001+i),ref:'SIA/'+P[r[1]][2].slice(0,3).toUpperCase()+'/'+(40210+i*13),customer:C[r[0]][0],email:C[r[0]][1],product:P[r[1]][0],status:PS[i],premium:r[2],start:r[3],expiry:(y+1)+r[3].slice(4),version:'v'+(1+i%2)}});

const CS=['New','Under Review','Approved','Settled','Rejected','Closed','Disputed'];
const claims=[[0,'Stock damaged by flood',0,4200000,'2026-12-17','Managed'],[1,'Truck hijacked in transit',1,9800000,'2026-12-11','Managed'],[4,'Ransomware attack',1,15500000,'2026-12-06','Managed'],[6,'Hospital admission',3,640000,'2026-11-25','Managed'],[2,'Claim by a former client',2,6000000,'2026-11-19','Assisted'],[8,'Burglary at home',0,1150000,'2026-11-30','Assisted'],[9,'Fire in warehouse',6,22000000,'2026-12-14','Assisted'],[5,'Water leak',5,380000,'2026-10-02','Managed'],[3,'Lost luggage cover asked for',4,120000,'2026-09-18','Managed']].map((r,i)=>({id:'CLM-'+(7301+i),ref:i%3===0?'':'SIA-C-'+(5100+i*9),policy:policies[r[0]].id,customer:policies[r[0]].customer,incident:r[1],status:CS[r[2]],amount:r[3],date:r[4],track:r[5]}));

const imports=[
 {id:'IMP-41',file:'sia-motor-book-nov.csv',contents:'Policies',status:'Created',rows:148,date:'2026-11-28'},
 {id:'IMP-40',file:'sia-prices-2027.csv',contents:'Price list',status:'Not created yet',rows:24,date:'2026-11-26'},
 {id:'IMP-39',file:'old-book-test.csv',contents:'Policies',status:'Discarded',rows:12,date:'2026-11-02'}];

const reports=[
 {key:'reconciliation',title:'Reconciliation Report',about:'Premiums collected, commission split and amounts settled to you, policy by policy.',last:'2026-12-01'},
 {key:'commission',title:'Commission Statement',about:'Atonia’s commission on each policy, at the rate agreed when it was sold.',last:'2026-12-01'},
 {key:'premium_collection',title:'Premium Collection Report',about:'Every premium payment, with its method and the date it cleared.',last:'2026-11-15'},
 {key:'portfolio',title:'Policy Portfolio Report',about:'Your active, scheduled, expired and cancelled policies with their covers.',last:''},
 {key:'claims_experience',title:'Claims Experience Report',about:'Claims by product, with amounts claimed, paid and the time to decide.',last:'2026-10-31'}];
const schedules=[
 {id:'SCH-1',report:'Reconciliation Report',period:'Last month',freq:'Monthly, 1st',to:'finance@sample-insurer.example',status:'Active'},
 {id:'SCH-2',report:'Claims Experience Report',period:'This quarter',freq:'Weekly, Monday',to:'claims@sample-insurer.example',status:'Paused'}];

const team=[
 {id:'T1',name:'Ngozi Sample',email:'ngozi@sample-insurer.example',role:'Company Admin',status:'Active',invited:'2026-07-01',last:'2026-12-20 08:42'},
 {id:'T2',name:'Kola Underwriter',email:'kola@sample-insurer.example',role:'Underwriter',status:'Active',invited:'2026-07-03',last:'2026-12-19 16:10'},
 {id:'T3',name:'Halima Claims',email:'halima@sample-insurer.example',role:'Claims Officer',status:'Active',invited:'2026-07-03',last:'2026-12-18 11:05'},
 {id:'T4',name:'Segun Finance',email:'segun@sample-insurer.example',role:'Finance Officer',status:'Pending',invited:'2026-12-15',last:''}];

const payout={mode:'split',rate:'12.5% (General), 10% (Life and Health)',bank:'Sample Bank Plc',account:'0123456789',holder:'Sample Insurer A',status:'Approved'};
const keys=[
 {id:'K1',name:'Sandbox',key:'at_test_…4f2a',env:'Sandbox',created:'2026-07-02',used:'2026-12-19 14:20',status:'Active'},
 {id:'K2',name:'Production Server',key:'at_live_…91ce',env:'Live',created:'2026-09-14',used:'2026-12-20 07:55',status:'Active'}];
const hooks=[
 {id:'W1',url:'https://api.sample-insurer.example/atonia/events',env:'Live',events:'policy.issued, claim.filed, claim.updated',created:'2026-09-14',last:'2026-12-20 07:56',status:'Active'},
 {id:'W2',url:'https://staging.sample-insurer.example/hooks',env:'Sandbox',events:'All events',created:'2026-07-05',last:'2026-12-01 10:12',status:'Paused'}];

const activity=[
 ['claim_filed','Claim CLM-7301 filed on ATN-1001 · Palmgrove Foods Ltd','2026-12-17',4200000],
 ['policy_issued','Policy ATN-1010 issued · Palmgrove Foods Ltd','2026-12-01',1120000],
 ['claim_decided','Claim CLM-7303 approved · Kestrel Payments','2026-12-12',15500000],
 ['policy_updated','Policy ATN-1004 renewed for 2027 · Brightwell Clinics','2026-12-10',3200000],
 ['claim_settled','Claim CLM-7304 settled · Brightwell Clinics','2026-12-04',640000],
 ['policy_issued','Policy ATN-1009 issued · Mrs R. Example','2026-11-03',385000]];

const premium={months:['Jul','Aug','Sep','Oct','Nov','Dec'],values:[4310000,940000,1290000,2360000,385000,1120000]};

return{me:{name:'Ngozi Sample',email:'ngozi@sample-insurer.example',role:'Company Admin'},company,products,requests,checks,applications,policies,claims,imports,reports,schedules,team,payout,keys,hooks,activity,premium,
 stats:{sold:[10,12.5],open:[claims.filter(c=>['New','Under Review','Disputed'].includes(c.status)).length,-20],days:[2.4,-8.3],active:[policies.filter(p=>p.status==='Active').length,4.2]}};
})();
