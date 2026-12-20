/* SAMPLE DATA for the admin dashboard preview. Every person, company, insurer, policy and
   amount here is invented, apart from the product and article names, which come from the site.
   To go live, replace this file with data loaded from your own secured server. */
window.ATONIA_ADMIN=(()=>{
const products=[["Directors' and officers' liability","Boards and governance","directors-officers.html"],["Crime and fidelity","Boards and governance","crime-fidelity.html"],["Cyber insurance","Financial services and technology","cyber.html"],["Professional indemnity","Financial services and technology","professional-indemnity.html"],["Public, products and employers' liability","Professional firms","liability.html"],["Property and business interruption","Property and assets","property.html"],["Contractors' all risks and plant","Property and assets","construction.html"],["Goods in transit, cargo and fleet","Property and assets","transit-motor.html"],["Group life assurance","People and benefits","group-life.html"],["Group health and personal accident","People and benefits","group-health.html"],["Key person cover","People and benefits","key-person.html"],["Home buildings and contents","Private clients","home.html"],["Landlords insurance","Private clients","landlords.html"],["Jewellery, art and valuables","Private clients","valuables.html"],["Life and family protection","Private clients","family-protection.html"]]
 .map((p,i)=>({id:'PRD-'+String(i+1).padStart(2,'0'),name:p[0],group:p[1],page:p[2],status:'Shown'}));
const customers=[["Palmgrove Foods Ltd","Business","Ifeoma Sample"],["Northbank Logistics","Business","Musa Example"],["Cedar & Stone Architects","Business","Tola Sample"],["Brightwell Clinics","Business","Dr Ada Example"],["Kestrel Payments","Business","Femi Sample"],["Oakline Construction","Business","Bala Example"],["Harbour Textiles","Business","Ngozi Sample"],["Mrs R. Example","Private","R. Example"],["Mr T. Sample","Private","T. Sample"],["The Sample Family","Private","J. Sample"]]
 .map((c,i)=>({id:'CUS-'+(101+i),name:c[0],type:c[1],contact:c[2],email:`customer${i+1}@example.com`,phone:'+234 800 000 0'+(101+i),since:`2026-0${(i%6)+3}-1${i%9}`,status:i===6?'Inactive':'Active'}));
const marketers=[['Amaka Sample','AT-01'],['Yusuf Example','AT-02'],['Kemi Sample','AT-03'],['David Example','AT-04']].map((m,i)=>({id:'MKT-0'+(i+1),name:m[0],code:m[1],email:`marketer${i+1}@example.com`,joined:`2026-0${i+5}-04`,status:i===3?'Awaiting approval':'Active'}));
const insurers=['Sample Insurer A','Sample Insurer B','Sample Insurer C'];
/* customer, product, insurer, premium, date, marketer, policy status, payment status, reason */
const raw=[[0,5,0,2450000,'2026-07-08',0,'Active','Confirmed'],[1,7,1,1860000,'2026-07-21',1,'Active','Confirmed'],[2,3,0,940000,'2026-08-05',0,'Active','Confirmed'],[7,11,2,310000,'2026-08-12',2,'Active','Confirmed'],[3,9,1,3120000,'2026-08-27',1,'Active','Confirmed'],[4,2,0,2780000,'2026-09-09',0,'Active','Confirmed'],[5,6,2,1950000,'2026-09-18',2,'Active','Confirmed'],[8,13,1,265000,'2026-09-30',2,'Cancelled','Refunded'],[6,5,0,1480000,'2026-10-06',1,'Active','Confirmed'],[0,8,1,2240000,'2026-10-15',0,'Active','Confirmed'],[9,14,2,420000,'2026-10-28',2,'Active','Confirmed'],[1,4,0,1130000,'2026-11-04',1,'Active','Confirmed'],[4,1,1,1675000,'2026-11-13',0,'Active','Confirmed'],[3,8,2,2360000,'2026-11-24',1,'Active','Confirmed'],[2,2,0,1290000,'2026-12-02',0,'Active','Confirmed'],[5,4,1,1740000,'2026-12-07',2,'Awaiting insurer','Confirmed'],[7,12,2,385000,'2026-12-09',2,'Awaiting insurer','Confirmed'],[0,10,0,890000,'2026-12-11',0,'Awaiting payment','Flagged','Paid by a name that does not match the customer'],[9,11,1,295000,'2026-12-14',2,'Awaiting payment','Flagged','Amount paid is ₦20,000 less than the premium'],[1,0,0,1560000,'2026-12-15',1,'Awaiting payment','Pending']];
const policies=raw.map((r,i)=>({id:'ATN-'+(1001+i),customer:customers[r[0]].name,product:products[r[1]].name,insurer:insurers[r[2]],premium:r[3],date:r[4],marketer:marketers[r[5]].name,status:r[6]})).reverse();
const payments=raw.map((r,i)=>({id:'PAY-'+(5001+i),policy:'ATN-'+(1001+i),customer:customers[r[0]].name,amount:i===18?r[3]-20000:r[3],method:i%3?'Bank transfer':'Card',date:r[4],status:r[7],reason:r[8]||''})).reverse();
const commissions=raw.map((r,i)=>({id:'COM-'+(301+i),policy:'ATN-'+(1001+i),marketer:marketers[r[5]].name,amount:Math.round(r[3]*.05),date:r[4],s:r[7],status:i<11?'Paid':'Ready to pay'})).filter(c=>c.s==='Confirmed').reverse();
const L=(p,n,keys,rows)=>rows.map((r,i)=>Object.assign({id:p+'-'+(n+i)},Object.fromEntries(keys.map((k,j)=>[k,r[j]]))));
return {
 me:{name:'Atonia Admin',role:'Owner',email:'info@atoniabrokers.com',phone:'+234 806 688 5857'},
 products,customers,marketers,policies,payments,commissions,
 enquiries:L('ENQ',801,['name','company','email','topic','source','date','status','message'],[
  ['Chidi Sample','Lakeview Schools','enquiry1@example.com','Group life and staff benefits','Contact form','2026-12-15','New','We have 64 staff and our group life renews in February. Could you look at our schedule?'],
  ['Halima Example','Savannah Agro','enquiry2@example.com','Property and business interruption','Cover check','2026-12-14','New','Cover check score: 42/100. Please call me about the gaps.'],
  ['Peter Sample','','enquiry3@example.com','Home, landlord or private client','Contact form','2026-12-13','New','I own two flats in Ikeja and rent one out.'],
  ['Bisi Example','Meridian Legal','enquiry4@example.com','Professional indemnity and liability','Contact form','2026-12-10','Replied','Our client contract asks for professional indemnity.'],
  ['Uche Sample','Delta Haulage','enquiry5@example.com','Goods in transit and motor fleet','Cover check','2026-12-08','Closed','Fleet of 12 trucks.']]),
 checks:L('CHK',401,['customer','kind','date','status','detail'],[
  ['Mrs R. Example','Photos before payment','2026-12-14','Awaiting review','6 photos of the property, front, back and interior'],
  ['The Sample Family','Public office declared','2026-12-13','Awaiting review','Customer declared that a relative holds a public office'],
  ['Oakline Construction','Photos before payment','2026-12-07','Approved','9 photos of plant and equipment'],
  ['Mr T. Sample','Photos before payment','2026-09-28','Rejected','Photos were too dark to read serial numbers']]),
 partners:L('PTR',201,['org','type','contact','email','date','status','message'],[
  ['Sample Insurer D','Insurer or underwriter','Grace Example','partner1@example.com','2026-12-14','New','We would like to introduce our property and engineering appetite.'],
  ['Example & Partners LP','Professional firm','Segun Sample','partner2@example.com','2026-12-12','New','Commercial law firm. Our clients often ask about insurance clauses.'],
  ['Sample Traders Association','Association or employer group','Zainab Example','partner3@example.com','2026-12-05','In review','Guidance sessions for about 300 members.'],
  ['Example Cyber Labs','Technology or service provider','Tunde Sample','partner4@example.com','2026-11-20','Approved','Security testing for small businesses.']]),
 tickets:L('TKT',601,['subject','customer','date','deadline','status','detail'],[
  ['Certificate not received','Oakline Construction','2026-12-15','24-hour reply','Open','Paid on 7 December and still waiting for the certificate.'],
  ['Complaint about claim delay','Northbank Logistics','2026-11-29','14-day resolution','Overdue','Claim reported in October with no update from the insurer.'],
  ['Change of address','Mrs R. Example','2026-12-11','24-hour reply','Resolved','New address recorded.']]),
 careers:L('JOB',701,['name','role','email','date','status'],[
  ['Sade Sample','Client service associate','applicant1@example.com','2026-12-12','New'],
  ['Emeka Example','Claims adviser','applicant2@example.com','2026-12-03','In review']]),
 posts:["Why a naira-era sum insured can halve your claim","Group life: three questions HR should answer this quarter","The five-minute fraud that cyber policies are built for","What D&O cover is, and what it is not","The first 24 hours after a loss","Read the insurance clause before you sign"].map((t,i)=>({id:'INS-0'+(i+1),title:t,status:'Published',page:'insights.html'})),
 audit:L('LOG',901,['when','who','action','area'],[
  ['2026-12-15 16:20','Atonia Admin','Signed in','Security'],['2026-12-14 11:05','Kemi Sample','Submitted photos for Mrs R. Example','Checks'],['2026-12-11 09:42','System','Flagged payment PAY-5018','Payments'],['2026-12-10 15:30','Atonia Admin','Replied to Bisi Example','Enquiries'],['2026-12-07 10:12','Atonia Admin','Approved check CHK-403','Checks']]),
 notifications:[
  {t:'Payment PAY-5019 needs manual review',d:'2026-12-14',to:'flagged',un:true},{t:'New partner application from Sample Insurer D',d:'2026-12-14',to:'partners',un:true},{t:'Mrs R. Example sent photos for checking',d:'2026-12-14',to:'checks',un:true},{t:'Ticket TKT-602 has passed its 14-day deadline',d:'2026-12-13',to:'support',un:true},{t:'Insurer has not yet confirmed ATN-1016',d:'2026-12-11',to:'policies',un:false},{t:'Commission is ready to pay on ATN-1015',d:'2026-12-03',to:'commissions',un:false}],
 users:L('USR',1,['name','email','role','status'],[['Atonia Admin','info@atoniabrokers.com','Owner','Active'],['Lara Example','staff1@example.com','Broker','Active'],['Obi Sample','staff2@example.com','Finance','Active'],['Hauwa Example','staff3@example.com','Support','Invited']]),
 roles:{names:['Owner','Broker','Finance','Support'],perms:[['View customers and policies',[1,1,1,1]],['Edit policies',[1,1,0,0]],['Approve customer checks',[1,1,0,0]],['Review flagged payments',[1,0,1,0]],['Pay commissions',[1,0,1,0]],['Answer enquiries and tickets',[1,1,0,1]],['Approve partners',[1,0,0,0]],['Manage users and settings',[1,0,0,0]]]},
 providers:[...insurers,'Sample Insurer D'].map((n,i)=>({id:'INR-0'+(i+1),name:n,contact:`insurer${i+1}@example.com`,reply:['1 working day','2 working days','3 working days','Not known yet'][i],status:i===3?'Awaiting approval':'Active'}))
};
})();
