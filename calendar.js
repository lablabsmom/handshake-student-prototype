// The sample schedule falls entirely in Eastern Standard Time (Jan–Feb 2027).
function eventTimes(e){
 const start=new Date(e.start+':00-05:00');
 return [start,new Date(start.getTime()+3600000)];
}
const iso=d=>d.toISOString().replace('.000','');
const compact=d=>iso(d).replace(/[-:]/g,'');
function localStamp(d){
 return compact(new Date(d.getTime()-d.getTimezoneOffset()*60000)).slice(0,-1);
}
const eventNotes=e=>'Student prototype · Fictional event hosted by '+e.host+'\n'+e.description;
function calendarURLs(e){
 const [a,b]=eventTimes(e);
 const link=(base,params)=>base+'?'+new URLSearchParams(params).toString().replace(/\+/g,'%20');
 const outlook=host=>link('https://outlook.'+host+'.com/calendar/deeplink/compose',{
  path:'/calendar/action/compose',rru:'addevent',startdt:iso(a),enddt:iso(b),
  subject:e.title,body:eventNotes(e),location:e.place
 });
 return {
  google:link('https://calendar.google.com/calendar/render',{action:'TEMPLATE',text:e.title,dates:compact(a)+'/'+compact(b),details:eventNotes(e),location:e.place}),
  outlook:outlook('live'),school:outlook('office'),
  yahoo:link('https://calendar.yahoo.com/',{v:60,TITLE:e.title,ST:localStamp(a),ET:localStamp(b),DESC:eventNotes(e),in_loc:e.place})
 };
}
function icsText(s){
 return s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c);
}
// Fold content lines at 75 UTF-8 octets without splitting a character.
function foldLine(line){
 const encoder=new TextEncoder();
 let bytes=0,out='';
 for(const ch of line){
  const size=encoder.encode(ch).length;
  if(bytes+size>75){out+='\r\n ';bytes=1}
  out+=ch;bytes+=size;
 }
 return out;
}
function makeICS(e){
 const [a,b]=eventTimes(e);
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Student Prototype//Event Export//EN','CALSCALE:GREGORIAN',
  'BEGIN:VEVENT','UID:student-event-'+e.id+'-'+compact(a)+'@student-move-support.helng.chatgpt.site',
  'DTSTAMP:'+compact(new Date()),'DTSTART:'+compact(a),'DTEND:'+compact(b),
  'SUMMARY:'+icsText(e.title),'LOCATION:'+icsText(e.place),'DESCRIPTION:'+icsText(eventNotes(e)),
  'END:VEVENT','END:VCALENDAR',''].map(foldLine).join('\r\n');
}
function showCalendars(e){
 const dialog=document.getElementById('calendarDialog');
 const url=calendarURLs(e);
 const file=URL.createObjectURL(new Blob([makeICS(e)],{type:'text/calendar;charset=utf-8'}));
 const name=e.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.ics';
 const download='href="'+file+'" download="'+name+'"';
 const external='target="_blank" rel="noopener noreferrer"';
 const options=[['google','G','Google Calendar'],['outlook','O','Outlook.com'],['school','M','Outlook for school or work'],['yahoo','Y!','Yahoo Calendar']];
 dialog.innerHTML=`<div class="row"><h2 id="calTitle">Add to calendar</h2><button aria-label="Close calendar menu">×</button></div>
 <p class="eventName">${e.title}</p><p>${eventTimes(e)[0].toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})} ET · 1 hour</p>
 <a class="fileLink" ${download}>${icon('calendar')} Download .ics file</a>
 <p>Open a calendar draft, then review and save it.</p>
 ${options.map(([key,badge,label])=>`<a class="provider" ${external} href="${url[key]}"><b class="${key}">${badge}</b>${label}</a>`).join('')}
 <p class="importNote">Import a file</p>
 <a class="provider" ${download}><b class="apple">A</b>Apple Calendar · Download .ics</a>
 <p>On Mac, open the file in Calendar and choose a calendar.</p>
 <a class="provider" ${download}><b class="proton">P</b>Proton Calendar · Download .ics</a>
 <p>In <a href="https://calendar.proton.me/" ${external}>Proton Calendar</a>, go to Settings → All settings → Import/export → Import from ICS.</p>`;
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclose=()=>URL.revokeObjectURL(file);
 dialog.showModal();
 dialog.scrollTop=0;
}
