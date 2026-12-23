const $ = s=>document.querySelector(s);
const paths={
 home:'M3 10l9-7 9 7v11H3z M9 21v-7h6v7',
 bag:'M2 7h20v14H2z M8 7V4h8v3M2 12q10 4 20 0M12 13v3',
 mail:'M2 5h20v14H2z M2 6l10 8 10-8',
 calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
 people:'M2 21v-3q5-7 12 0v3M8 4a4 4 0 1 1 0 8 4 4 0 1 1 0-8M16 5q7 3 0 7m1 3q5 1 5 6',
 building:'M4 21V3h11v18m0-11h5v11M2 21h20M8 7h3m-3 4h3m-3 4h3',
 school:'M1 9l11-6 11 6-11 6zM5 12v5q7 6 14 0v-5M22 10v7',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0q0 4-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 truck:'M2 17V5h13v12H8M15 9h4l3 5v3h-1m-13 1a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m13 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 save:'M5 3h14v18l-7-5-7 5z',check:'M4 13l5 5L20 6',
 cash:'M2 5h20v14H2zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
};
paths.house=paths.home;
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const marks=[
 '<ellipse rx="17" ry="7" transform="rotate(-37)" stroke="white" stroke-width="3" fill="none"/><circle r="7" fill="#fff"/>',
 '<path d="M0 14Q-23-8-1-15Q7-6 0 14M3 15Q3-7 16-6Q19 10 3 15" fill="#cafa73"/>',
 '<path d="M-13 14V-14H14A14 14 0 0 1 0 0H5A14 14 0 0 1-9 14" fill="white"/>',
 '<path d="M-16 11L-3-13H6L-6 11M-1 11L9-7L17 11" fill="white"/>',
 '<circle r="14" fill="#142b53"/><circle cx="6" cy="-4" r="7" fill="#6cd8ff"/>',
 '<path d="M-14 13V-13L0 0L14-13V13" fill="#fff"/>'
];
function logo(j){
 const n=j.id<6?j.id:listings.findIndex(x=>x.company===j.company);
 return '<svg class="logo l'+n+'" aria-hidden="true" viewBox="-23 -23 46 46">'+marks[n]+'</svg>';
}
let aiEnabled=false;
try{aiEnabled=localStorage.getItem('student-ai')==='on'}catch{}
const summary=text=>aiEnabled?'<div class="summary"><b>AI summary · Simulated</b>'+text+'</div>':'';
const schedules={intern:'Summer 2027 · 12 weeks',full:'40 hours a week',part:'20 hours a week',contract:'6 months'};
const defaults={move:false,rent:false,intern:false,full:false,part:false,remote:false,contract:false,pay:0};
let state={...defaults}, selected=0, savedOnly=false;
let saved = new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('move-saved-v1')||'[]'))}catch{}
const toggles=['move','rent','intern','full','part','contract','remote'];
const dialog=$('dialog'),form=$('#options');
const dollars=n=>'$'+n.toLocaleString('en-US');
function results(filters){
 return listings.filter(j=>(!savedOnly||saved.has(j.id))&&matches(j,{
 ...filters,query:$('#query').value.trim(),city:$('#locationField').value.trim()
 })).sort((a,b)=>[a.id-b.id,a.hours-b.hours,b.pay-a.pay][$('#sort').selectedIndex]);
}
function saveButton(j,long=false){
 const active=saved.has(j.id);
 return `<button class="save ${long?'primary':''}" data-save="${j.id}" aria-label="Save ${j.title}" aria-pressed="${active}">${icon('save')}${long?(active?'Saved':'Save job'):''}</button>`;
}
function card(j){
 return `<div class="card ${j.id===selected?'selected':''}">
 <button class="open" data-id="${j.id}" aria-current="${j.id===selected}">
 <span class="company">${logo(j)}${j.company}</span>
 <strong>${j.title}</strong>
 <span>${j.city} · ${types[j.type]} · $${j.pay}/hr</span>
 <span class="tags">${j.move?'<i>Relocation assistance</i>':''}${j.rent?'<i>Housing stipend</i>':''}</span>
 <span class="age">${j.hours}h ago</span></button>${saveButton(j)}</div>`;
}
function benefit(value,moving){
 if(value===null)return 'Not listed';
 if(!value)return 'Not offered';
 return moving?'Up to '+dollars(value)+' in moving expenses':dollars(value)+' per month';
}
function detail(j){
 return `<button class="back link">‹ Back to results</button>
 <div class="row"><div class="company">${logo(j)}<b>${j.company}</b></div>${saveButton(j,true)}</div>
 <h2>${j.title}</h2><span class="age">Posted ${j.hours} hour${j.hours===1?"":"s"} ago · Apply by March 15, 2027</span>
 ${summary((j.remote?'Remote':j.city)+' · '+schedules[j.type]+'. '+(j.move&&j.rent?'Both moving expenses and housing are covered up to the listed limits.':j.move?'Moving assistance is available.':j.rent?'A monthly housing stipend is available.':'Neither benefit is confirmed.'))}
 <section class="glance"><h3>At a glance</h3>
 <p>${icon('cash')}<b>$${j.pay}/hr</b></p>
 <p>${icon('pin')}${j.remote?'Remote within the US':'On-site in '+j.city}</p>
 <p>${icon('bag')}${types[j.type]} · ${schedules[j.type]}</p></section>
 <section class="support"><h3>Relocation & housing</h3>
 <p>${icon('truck')}<span><b>Relocation assistance</b>${benefit(j.move,true)}</span></p>
 <p>${icon('house')}<span><b>Housing stipend</b>${benefit(j.rent,false)}</span></p>
 <img src="move.svg" alt=""></section>
 <h3>About the role</h3><div class="copy">${j.description}</div>
 <h3>Benefit details</h3><div class="copy">${j.move?'Submit moving receipts within 30 days of starting for reimbursement. ':''}${j.rent?'The housing stipend is paid monthly for the first three months. ':''}${j.move===null||j.rent===null?'Ask the employer about any unlisted benefits.':''}${j.move===0&&j.rent===0?'This position does not include moving or housing assistance.':''}</div>`;
}
function render(){
 const jobs=results(state);
 if(!jobs.some(j=>j.id===selected))selected=jobs[0]?.id;
 $('#count').textContent=jobs.length+(jobs.length===1?' job':' jobs');
 $('#searchTab').ariaPressed=String(!savedOnly);
 $('#savedTab').ariaPressed=String(savedOnly);
 $('#savedTab').textContent='Saved'+(saved.size?' ('+saved.size+')':'');
 toggles.forEach(k=>$('#'+k).setAttribute('aria-pressed',state[k]));
 $('#all').innerHTML=icon('sliders')+'All filters'+(state.pay?' · $'+state.pay+'+/hr':'');
 $('#list').innerHTML=jobs.map(card).join('')||'<div class="empty"><h3>No matching jobs</h3><p>'+(savedOnly&&!saved.size?'Save jobs to see them here.':'Try removing a filter or changing your search.')+'</p><button class="primary" id="again">'+(savedOnly?'Search all jobs':'Clear all')+'</button></div>';
 $('#details').innerHTML=jobs.length?detail(listings[selected]):'';
 if(!jobs.length)document.body.classList.remove('reading');
}
function refresh(){document.body.classList.remove("reading");selected=null;render();$('#list').scrollTop=0;$('#details').scrollTop=0}
function clearAll(){
 state={...defaults};
 $('#query').value=$('#locationField').value='';
 refresh();
}
toggles.forEach(k=>$('#'+k).onclick=()=>{state[k]=!state[k];refresh()});
$('#reset').onclick=clearAll;
$('#searchTab').onclick=()=>{savedOnly=false;refresh()};
$('#savedTab').onclick=()=>{savedOnly=true;clearAll()};
$('#query').oninput=$('#locationField').oninput=$('#sort').onchange=refresh;
document.addEventListener('click',event=>{
 const btn=event.target.closest('button');
 if(!btn)return;
 if(btn.id==='again'){savedOnly=false;clearAll()}
 if(btn.matches('.back'))document.body.classList.remove('reading');
 if(btn.dataset.id){
  selected=Number(btn.dataset.id);render();$('#details').scrollTop=0;
  if(matchMedia('(max-width:760px)').matches)document.body.classList.add('reading');
  $('#list [aria-current=true]').focus({preventScroll:true});
 }
 if(btn.dataset.save){
  const id=Number(btn.dataset.save);
  saved.has(id)?saved.delete(id):saved.add(id);
  try{localStorage.setItem('move-saved-v1',JSON.stringify([...saved]))}catch{}
  const parent=btn.closest('article')?'#details':'#list';
  render();$(parent+' [data-save="'+id+'"]')?.focus({preventScroll:true});
 }
});
function draft(){
 return {...Object.fromEntries(toggles.map(k=>[k,form.elements[k].checked])),pay:Number(form.elements.pay.value)};
}
function previewCount(){
 const n=results(draft()).length;
 $('#apply').textContent='Show '+n+(n===1?' job':' jobs');
}
function fill(filters){
 toggles.forEach(k=>form.elements[k].checked=filters[k]);
 form.elements.pay.value=filters.pay||'';previewCount();
}
$('#all').onclick=()=>{fill(state);dialog.showModal()};
$('#close').onclick=()=>dialog.close();
$('#clearDialog').onclick=()=>fill(defaults);
form.oninput=previewCount;
form.onsubmit=e=>{e.preventDefault();state=draft();dialog.close();refresh()};
render();
