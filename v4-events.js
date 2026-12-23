// Times use Eastern time for this winter 2027 demo. ISO strings sort chronologically.
const calendar=[
 ['Portfolio reviews for illustrators','Forma Studio','2027-01-14T16:00','2026-12-19','Virtual','Bring three pieces and a question about how to present your process. Small groups will exchange feedback with a working illustrator.','Bring three pieces for peer and illustrator feedback.'],
 ['Careers in museums and archives','Meridian Works','2027-01-08T11:00','2026-12-12','Chicago, IL','Meet collections staff and try cataloging a sample artifact. The session ends with a tour of the conservation studio.','Hands-on cataloging and a studio tour.'],
 ['Writing for games and interactive fiction','Forma Studio','2027-02-03T15:30','2026-12-23','Virtual','Draft a branching dialogue scene with a narrative designer. Bring a notebook or your preferred writing app. No coding experience required.','Write a dialogue scene without needing to code.'],
 ['Cybersecurity internship Q&A','Trellis Energy','2027-01-14T10:00','2026-12-22','Austin, TX','Meet the security team and ask about the interview process, summer projects and moving reimbursements.','Ask the team about interviews and relocation costs.'],
 ['A humanities degree in public policy','Trellis Energy','2027-01-26T14:00','2026-12-15','Virtual','Practice turning a historical source into a policy brief and explore research roles with two policy analysts.','Use close reading to build a policy brief.'],
 ['Designing with data','Peakline','2027-02-12T13:00','2026-12-17','Seattle, WA','Use a sample dataset to sketch an accessible infographic. Materials are provided.','Create an infographic with provided materials.'],
 ['Summer engineering open house','Orbit Labs','2027-01-20T17:00','2026-12-20','San Francisco, CA','See a demo of the mapping platform and meet engineers who mentor interns. Bring questions about the summer program.','Meet mentors and see a mapping demo.'],
 ['Freelance contracts for creatives','Brio Systems','2027-01-11T12:00','2026-12-21','Virtual','Walk through a sample project scope with a freelance editor and practice setting milestones for client feedback.','Practice defining a freelance project and review dates.']
].map(([title,host,start,posted,place,description,brief],id)=>({id,title,host,start,posted,place,description,brief}));

function findEvents({query='',from='',to='',format='',sort='soon'}){
 const key=['new','old'].includes(sort)?'posted':'start';
 const direction=['new','later'].includes(sort)?-1:1;
 return calendar.filter(e=>{
  const day=e.start.slice(0,10);
  return (!from||day>=from)&&(!to||day<=to)
    &&(!format||(e.place==='Virtual')===(format==='virtual'))
    && [e.title,e.host,e.place,e.description].join(' ').toLowerCase().includes(query.trim().toLowerCase());
 }).sort((a,b)=>direction*a[key].localeCompare(b[key])||a.start.localeCompare(b.start));
}

function setupEvents(){
 let format='',onEvents=false,registeredOnly=false;
 const signups=new Set();
 try{for(const id of JSON.parse(localStorage.getItem('demo-rsvps')||'[]'))signups.add(id)}catch{}
 $('#registeredOnly').onclick=()=>{registeredOnly=!registeredOnly;update()};
 $('#eventList').onclick=ev=>{
  const button=ev.target.closest('button[data-action]');
  if(!button)return;
  const id=Number(button.closest('details').dataset.event);
  if(button.dataset.action==='calendar')return showCalendars(calendar[id]);
  if(signups.has(id))signups.delete(id);else signups.add(id);
  try{localStorage.setItem('demo-rsvps',JSON.stringify([...signups]))}catch{}
  update();
  const next=document.querySelector('details[data-event="'+id+'"] button')||$('#registeredOnly');
  next.focus({preventScroll:true});
  next.scrollIntoView({block:'nearest'});
 };
 const date=(value,options)=>new Date(value.length===10?value+'T12:00':value).toLocaleDateString('en-US',options);
 function eventCard(e){
  const time=new Date(e.start).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const joined=signups.has(e.id);
  return `<details data-event="${e.id}">
  <summary><span class="day"><span>${date(e.start,{month:'short'})}</span>${e.start.slice(8,10)}</span>
  <span class="info"><b>${e.title}</b><span>${e.host} · ${e.place}</span>
  <span>${date(e.start,{weekday:'short',month:'short',day:'numeric',year:'numeric'})} · ${time} ET · 1 hour</span></span>
  ${joined?'<span class="joined">✓ Registered</span>':''}<span class="posted">Posted ${date(e.posted,{month:'short',day:'numeric',year:'numeric'})}</span>
  <span class="expand" aria-hidden="true"></span></summary>
  <div class="eventCopy">${summary(e.brief)}${e.description}
  <div class="signup">${joined?`<button class="primary" data-action="calendar">${icon('calendar')} Add to calendar</button><button class="link" data-action="cancel">Cancel registration</button>`:'<button class="primary" data-action="join">Register</button>'}</div>
  <p class="signupNote" role="status">${joined?'Registered in this demo. Calendar copies are separate and must be removed manually.':'Demo signup only. No information is sent to the host.'}</p></div></details>`;
 }
 function update(){
  const from=$('#fromDate').value,to=$('#toDate').value;
  const events=findEvents({from,to,format,query:$('#eventQuery').value,sort:$('#eventSort').value}).filter(e=>!registeredOnly||signups.has(e.id));
  $('#registeredOnly').setAttribute('aria-pressed',registeredOnly);
  $('#eventCount').textContent=events.length+(events.length===1?' event':' events');
  for(const k of ['virtual','local'])$('#'+k).setAttribute('aria-pressed',format===k);
  const open=Array.from(document.querySelectorAll('details[open]'),d=>d.dataset.event);
  $('#eventList').innerHTML=events.map(eventCard).join('')||
   '<p class="empty">'+(from&&to&&from>to?'Choose an end date on or after the start date.':'No matching events. Try another date or clear your filters.')+'</p>';
  document.querySelectorAll('details').forEach(d=>d.open=open.includes(d.dataset.event));
 }
 function changePage(events,inbox=false){
  $('#inbox').hidden=!inbox;
  $('nav').hidden=inbox;
  $('#inboxPage').classList.toggle('current',inbox);
  $('#mobileInbox').hidden=inbox;
  $('#jobs').hidden=events||inbox;
  onEvents=events;
  document.body.classList.remove('reading');

  $('#events').hidden=!events;
  $('h1').textContent=inbox?'Inbox':events?'Events':'Jobs';
  document.title=$('h1').textContent+' | Handshake student prototype';
  $('#jobsPage').classList.toggle('current',!events&&!inbox);
  $('#eventsPage').classList.toggle('current',events);
  $('#switchPage').textContent=events||inbox?'Jobs':'Events';
  $('#searchTab').textContent=events?'Explore':'Search';
  $('#savedTab').hidden=events;
  $('#searchTab').ariaPressed=String(events||!savedOnly);
  if(events)update();
 }
 $('#jobsPage').onclick=()=>changePage(false);
 $('#eventsPage').onclick=()=>changePage(true);
 $('#switchPage').onclick=()=>changePage($('#inbox').hidden&&!onEvents);
 $('#inboxPage').onclick=$('#mobileInbox').onclick=()=>{
   changePage(false,true);
   openInbox();
 };
 const searchJobs=$('#searchTab').onclick;
 $('#searchTab').onclick=()=>onEvents?$('#resetEvents').click():searchJobs();
 for(const id of ['eventQuery','fromDate','toDate','eventSort'])$('#'+id).oninput=update;
 for(const id of ['virtual','local'])$('#'+id).onclick=()=>{format=format===id?'':id;update()};
 $('#resetEvents').onclick=()=>{
  format='';registeredOnly=false;$('#eventQuery').value=$('#fromDate').value=$('#toDate').value='';
  $('#eventSort').value='soon';update();
 };
 function showPreference(){
  $('#ai').setAttribute('aria-checked',String(aiEnabled));
  $('#ai span').textContent=aiEnabled?'AI on':'AI off';
 }
 $('#ai').onclick=()=>{
  aiEnabled=!aiEnabled;
  try{localStorage.setItem('student-ai',aiEnabled?'on':'off')}catch{}
  showPreference();render();update();
  if(onEvents)$('#searchTab').ariaPressed='true';
 };
 showPreference();changePage(false);
}
if(typeof document!=='undefined')setupEvents();
