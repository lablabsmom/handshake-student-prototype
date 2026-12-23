// Run with node test.cjs. No third-party dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {listings,matches}=vm.runInNewContext(fs.readFileSync(__dirname+'/v3-jobs.js','utf8')+'\n;({listings,matches})');
const base={query:'',city:'',pay:0,intern:false,full:false};
const both={move:true,rent:true};
const cases=[
 [{},18], [{move:true},11], [{rent:true},10], [both,8],
 [{...both,intern:true},4], [{...both,full:true},2],
 [{...both,intern:true,full:true},6], [{...both,intern:true,pay:35},3],
 [{...both,city:'austin',query:'CYBER'},1], [{...both,city:'Atlanta'},0],
 [{...both,pay:49},1], [{...both,pay:50},0], [{part:true},2], [{contract:true},2], [{remote:true},4], [{remote:true,part:true},1], [{remote:true,contract:true},1], [{remote:true,intern:true},1], [{remote:true,full:true},1]
];
for(const [filter, expected] of cases){
 assert.equal(listings.filter(job=>matches(job,{...base,...filter})).length,expected,JSON.stringify(filter));
}
console.log(cases.length+' filter checks passed.');
const findEvents=vm.runInNewContext(fs.readFileSync(__dirname+'/v4-events.js','utf8')+'\n;findEvents');
for (const [sort,id] of [['soon',1],['later',5],['new',2],['old',1]]) {
 assert.equal(findEvents({sort})[0].id,id);
}
assert.equal(findEvents({from:'2027-01-14',to:'2027-01-14'}).length,2);
assert.equal(findEvents({from:'2027-01-14',to:'2027-01-14'})[0].start,'2027-01-14T10:00');
assert.equal(findEvents({from:'2027-02-01',to:'2027-01-14'}).length,0);
assert.equal(findEvents({format:'virtual'}).length,4);
assert.equal(findEvents({query:'humanities'}).length,1);
console.log('9 event checks passed.');
const {markRead,react,message}=vm.runInNewContext(fs.readFileSync(__dirname+'/v3-inbox.js','utf8')+'\n;({markRead,react,message})');
const reply=message('student','Hello','10:00');
markRead([reply],'student','10:01');
assert.equal(reply.read,'');
markRead([reply],'recruiter','10:02');
assert.equal(reply.read,'10:02');
markRead([reply],'recruiter','10:03');
assert.equal(reply.read,'10:02');
react(reply,'recruiter','👍');
react(reply,'student','😊');
assert.equal(reply.reactions.recruiter,'👍');
react(reply,'recruiter','🎉');
assert.equal(reply.reactions.recruiter,'🎉');
react(reply,'recruiter','🎉');
assert.equal(reply.reactions.recruiter,undefined);
assert.equal(reply.reactions.student,'😊');
console.log('7 inbox checks passed.');
const {makeICS,calendarURLs}=vm.runInNewContext(fs.readFileSync(__dirname+'/calendar.js','utf8')+'\n;({makeICS,calendarURLs})',{URLSearchParams,TextEncoder});
const winter=findEvents({});
for(const e of winter){
 const file=makeICS(e);
 assert.ok(file.endsWith('END:VCALENDAR\r\n'));
 assert.ok(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
 const links=calendarURLs(e);
 assert.equal(new URL(links.google).searchParams.get('text'),e.title);
 assert.equal(new URL(links.outlook).searchParams.get('subject'),e.title);
 assert.equal(new URL(links.school).searchParams.get('location'),e.place);
 assert.equal(new URL(links.yahoo).searchParams.get('TITLE'),e.title);
}
assert.ok(makeICS(winter[0]).includes('DTSTART:20270108T160000Z\r\nDTEND:20270108T170000Z'));
assert.ok(makeICS(winter[0]).includes('LOCATION:Chicago\\, IL'));
console.log('Calendar checks passed for all eight events.');
