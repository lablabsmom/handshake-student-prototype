// No network or persistent storage. Only opening the other perspective marks a reply read.
function markRead(messages,viewer,time){
 for(const m of messages)if(m.author!==viewer&&!m.read)m.read=time;
}
function react(message,viewer,emoji){
 if(message.reactions[viewer]===emoji)delete message.reactions[viewer];
 else message.reactions[viewer]=emoji;
}
const message=(author,text,time,read='',reactions={})=>({author,text,time,read,reactions});
const conversations=[
 {name:'Mira Chen',company:'Orbit Labs',initials:'MC',messages:[
  message('recruiter','Hi Jordan! We’re inviting students to our summer engineering open house. Are you considering internships in San Francisco?','9:12 AM','9:18 AM'),
  message('student','Hi Mira! Yes, I’m interested. Does the internship include both relocation assistance and a housing stipend?','9:20 AM','9:24 AM',{recruiter:'👍'}),
  message('recruiter','Yes! We reimburse up to $2,500 in moving costs and offer $1,800 a month for housing.','9:26 AM','9:28 AM',{student:'❤️'}),
  message('student','Thanks! Could you tell me when the first housing payment arrives?','9:31 AM')
 ]},
 {name:'Eli Park',company:'Forma Studio',initials:'EP',messages:[
  message('recruiter','Hi Jordan! Our portfolio review is open to students from all majors. Would you like to join us?','8:15 AM','8:22 AM'),
  message('student','Yes, please! Can I bring a mix of illustrations and editorial layouts?','8:24 AM','8:27 AM'),
  message('recruiter','Absolutely. Bring three pieces you’d like feedback on.','8:30 AM','8:34 AM')
 ]},
 {name:'Rae Ellis',company:'Trellis Energy',initials:'RE',messages:[
  message('recruiter','Hi Jordan, we’re hosting a cybersecurity Q&A in Austin. Do you have any questions for the team?','8:40 AM','8:46 AM'),
  message('student','I’d love to hear how interns work with incident response analysts.','8:50 AM','9:02 AM',{recruiter:'🙌'})
 ]}
];
function openInbox(){
 const el=id=>document.getElementById(id);
 const log=el('messages'),compose=el('compose'),input=compose.querySelector('textarea');
 const emojis=['👍','❤️','😂','🎉','🙌','😊'];
 let active=0,viewer='student',picker=-1;
 const clock=()=>new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
 const thread=()=>conversations[active];
 const draftKey=()=>active+viewer;
 const drafts={};
 function show(){
  const t=thread(),student=viewer==='student';
  markRead(t.messages,viewer,clock());
  el('threads').innerHTML=conversations.map((c,i)=>`<button data-thread="${i}" aria-pressed="${active===i}"><span class="face face${i}">${c.initials}</span><span>${c.name}<small>${c.company}</small></span></button>`).join('');
  el('person').innerHTML=`<span class="face face${student?active:3}">${student?t.initials:'JR'}</span><span>${student?t.name:'Jordan Reed'}<small>${student?'Recruiter · '+t.company:'Student · Demo account'}</small></span>`;
  el('student').setAttribute('aria-pressed',student);
  el('recruiter').setAttribute('aria-pressed',!student);
  el('hint').textContent=student?'Send a reply, then switch to Recruiter to mark it read and react. Switch back to see your receipt.':'You’re viewing this conversation as '+t.name+'. Opening it marks student replies as read.';
  input.placeholder=student?'Reply to '+t.name+'…':'Reply as '+t.name+'…';
  input.value=drafts[draftKey()]||'';
  compose.querySelector('button').disabled=!input.value.trim();
  draw();log.scrollTop=log.scrollHeight;
 }
 function draw(){
  const scroll=log.scrollTop;
  log.replaceChildren();
  thread().messages.forEach((m,i)=>{
   const mine=m.author===viewer;
   const row=document.createElement('div');
   row.className='message'+(mine?' mine':'');
   const receipts=mine?(m.read?' · Read at '+m.read:' · Sent'):'';
   row.innerHTML=`<div class="bubble"></div><div class="meta"><span>${m.time}${receipts}</span>
   <button class="addReaction" data-pick="${i}" aria-label="React to message ${i+1}" aria-expanded="${picker===i}"><svg viewBox="0 0 24 24"><circle cx="11" cy="12" r="9"/><path d="M7 14q4 5 8 0M8 9v1m6-1v1M20 2v6m-3-3h6"/></svg></button></div>`;
   row.querySelector('.bubble').textContent=m.text;
   const controls=row.querySelector('.meta');
   for(const [who,emoji] of Object.entries(m.reactions)){
    const chip=document.createElement('button');
    chip.textContent=emoji;chip.className='reaction';
    chip.title=(who==='student'?'Jordan Reed':thread().name)+' reacted '+emoji;
    chip.setAttribute('aria-label',chip.title+(who===viewer?' — remove':''));
    if(who===viewer){chip.dataset.reaction=emoji;chip.dataset.index=i}
    else chip.disabled=true;
    controls.append(chip);
   }
   if(picker===i){
    const choices=document.createElement('div');
    choices.className='choices';
    choices.innerHTML=emojis.map(emoji=>`<button data-index="${i}" data-reaction="${emoji}" aria-pressed="${m.reactions[viewer]===emoji}">${emoji}</button>`).join('');
    row.append(choices);
   }
   log.append(row);
  });
  log.scrollTop=scroll;
  log.querySelector('.choices')?.scrollIntoView({block:'nearest'});
 }
 function switchTo(i,who){
  drafts[draftKey()]=input.value;
  active=i;viewer=who;picker=-1;show();
 }
 el('threads').onclick=e=>{
  const button=e.target.closest('[data-thread]');
  if(button)switchTo(Number(button.dataset.thread),'student');
 };
 el('student').onclick=()=>switchTo(active,'student');
 el('recruiter').onclick=()=>switchTo(active,'recruiter');
 log.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.pick!==undefined){
   const index=Number(b.dataset.pick);
   picker=picker===index?-1:index;
  }else if(b.dataset.reaction){
   react(thread().messages[Number(b.dataset.index)],viewer,b.dataset.reaction);
   picker=-1;
  }
  draw();
  const idx=b.dataset.index??b.dataset.pick;
  (log.querySelector('.choices button')||log.querySelector('[data-pick="'+idx+'"]')).focus({preventScroll:true});
 };
 input.oninput=()=>compose.querySelector('button').disabled=!input.value.trim();
 input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();compose.requestSubmit()}
 };
 compose.onsubmit=e=>{
  e.preventDefault();
  if(!input.value.trim())return;
  thread().messages.push(message(viewer,input.value.trim(),clock()));
  drafts[draftKey()]='';picker=-1;show();input.focus();
 };
 show();
 openInbox=()=>switchTo(active,'student');
}
