// Fictional employer disclosures. null means unreported, zero means unavailable.
const listings = [
  ['Orbit Labs','Software Engineering Intern','San Francisco, CA',49,2500,1800,2,'Build tools that help research teams visualize satellite data. You’ll work with a mentor to design, test, and ship a new feature for our mapping platform.'],
  ['Trellis Energy','Cybersecurity Intern','Austin, TX',38,1500,1200,5,'Investigate security alerts, document findings, and help automate access reviews for our clean energy teams.'],
  ['Forma Studio','Product Design Intern','New York, NY',42,2000,2000,8,'Interview students, prototype new study tools, and test your designs with a product team.'],
  ['Peakline','Data Analyst','Seattle, WA',46,3000,1500,12,'Use SQL and Python to understand shipping delays and build dashboards for our operations teams.'],
  ['Brio Systems','Network Engineer','Denver, CO',44,3500,1250,4,'Monitor network performance and help plan upgrades across our regional offices.'],
  ['Meridian Works','Operations Intern','Chicago, IL',29,1000,900,21,'Map production workflows and work with engineers to improve inventory planning.'],
  ['Orbit Labs','Cloud Security Engineer','San Francisco, CA',58,4500,null,1,'Review cloud permissions and help engineering teams improve secure deployment practices.'],
  ['Forma Studio','UX Research Intern','Boston, MA',36,null,1400,10,'Conduct usability studies and share findings with designers.'],
  ['Trellis Energy','Systems Analyst','Houston, TX',39,2000,0,18,'Support business systems and document changes to internal tools.'],
  ['Peakline','IT Support Intern','Atlanta, GA',26,0,0,23,'Troubleshoot devices, manage support tickets, and update onboarding guides.'],
  ['Meridian Works','Data Engineering Intern','Chicago, IL',35,1500,null,9,'Build data quality checks and maintain reporting pipelines.'],
  ['Brio Systems','Software Engineer','Denver, CO',52,null,1100,6,'Build accessible interfaces for our network monitoring software.'],
  ['Forma Studio','Editorial Assistant','Remote, US',24,0,0,7,'Edit short features, fact-check interviews and help curate a weekly arts newsletter.','part'],
  ['Meridian Works','Exhibition Assistant','Chicago, IL',25,1000,850,13,'Prepare gallery labels and help visiting artists install work for a summer exhibition.','part'],
  ['Brio Systems','Technical Writer','Remote, US',46,0,0,3,'Turn engineering notes into accessible setup guides and illustrated tutorials.','contract'],
  ['Orbit Labs','Motion Designer','Los Angeles, CA',48,1800,1500,11,'Animate diagrams and create short films for a science festival.','contract'],
  ['Peakline','Data Visualization Intern','Remote, US',32,0,0,6,'Design interactive charts with our editorial data team.'],
  ['Trellis Energy','Energy Policy Researcher','Remote, US',41,0,0,9,'Analyze public energy policy and write accessible research briefs.']
].map(([company,title,city,pay,move,rent,hours,description,type],id)=>({
  id,company,title,city,pay,move,rent,hours,description,remote:city.startsWith('Remote'),
  type:type || (title.endsWith(' Intern')?'intern':'full')
}));

const types={intern:'Internship',full:'Full-time',part:'Part-time',contract:'Contract'};
function matches(job, filters) {
  const {move,rent,remote,pay,query,city} = filters;
  const selectedTypes=Object.keys(types).filter(key=>filters[key]);
  const words = [job.company,job.title,job.description,types[job.type],job.remote?'Remote':'On-site'].join(' ').toLowerCase();
  return (!move || job.move>0) && (!rent || job.rent>0)
    && (!selectedTypes.length || selectedTypes.includes(job.type)) && (!remote || job.remote) && job.pay>=pay
    && job.city.toLowerCase().includes(city.toLowerCase())
    && query.toLowerCase().split(/\s+/).every(word=>words.includes(word));
}
