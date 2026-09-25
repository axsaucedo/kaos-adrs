import assert from 'node:assert/strict';
import {slides} from '../src/data/slides.js';
import {createJourney} from '../src/journey.js';
// Critical audience content transcribed from the supplied source deck. Notes do
// not count: the first iteration incorrectly moved important details out of view.
const required={
 6:['Search & recommendations','Warehouse inventory','Conversational AI','Replenishment prediction','Pricing optimisation','Forecasting demand','Size & fit','Machine translation','Fraud detection','Virtual clothing try-on','Marketing intelligence','Competitive matching'],
 9:['order-of-magnitude','higher level of abstraction','commercial domain expertise','next generation of senior engineers'],
 10:['capturing and converting attention','hyper-personalised','net-new business value','Together AI','Cursor','Midjourney','WIZ','ElevenLabs','Mercor','Harvey','Sierra AI','Glean','Codeium','Bolt','Lovable'],
 14:['Code','Test','Operate','Monitor & debug','Humans','AI copilots'],
 16:['quality review','operations','maintenance','Verification','production','same workstream','non-deterministic','monitoring','reproducibility','orchestration','scheduling'],
 18:['Raw data','Cleaned data','Standard reports','Ad hoc reports','Self-service BI','Predictive analytics','Prescriptive analytics','Autonomous systems','CHASM','What happened?','Why did it happen?','What will happen?','Optimised actions','ML development speed'],
 19:['93.6%','19.2%','497','1,000+','1,500+','mid-2024','70%','67%','25%','shared agentic engineering platform','configuration','deterministic harnesses','permission gates','bounded, repeatable workflows','full software factory'],
 20:['95%','21%','5,000+','600+','70,000','2,100+','13,000+','60,000+','177','data context system','Human-curated semantics','procedural knowledge','pass-through permissions','visible evidence'],
 21:['Security','Observability','LangFuse','Elastic','Alertmanager','Hardware scheduling','Kueue','Volcano','MLOps orchestration','Ray','Airflow','Kubeflow','Guardrails','AI judge','prompt verification','Agent orchestration','Kagent','LangGraph','A2A / MCP marketplaces','Vector databases','Milvus','Postgres','Services','Files','resources','Cloud models','OpenAI','Anthropic','Gateway','Envoy AI','data-centric ecosystem','traditional MLOps'],
 22:['Garbage in = garbage out','standardisation','interoperability','Envoy','MCP','customer context','dimensions','access','MCP hosts','MCP clients','MCP server','Remote services','Enterprise data','Local resources']
};
const plain=h=>h.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').toLowerCase();
for(const [n,phrases] of Object.entries(required))for(const phrase of phrases)assert(plain(slides[n-1].html).includes(phrase.toLowerCase()),`Missing audience content on ${n}: ${phrase}`);
for(const i of [18,19])assert.equal((slides[i].html.match(/<li data-reveal>/g)||[]).length,5);
assert.equal((slides[20].html.match(/class="arch-/g)||[]).length,11);
for(const i of [9,17])assert(slides[i].html.includes('<svg')&&!slides[i].html.includes('<img'));
const journey=createJourney(slides);
const sequences=[[2,4,'laptop'],[5,7,'memory'],[8,9,'swarm'],[10,12,'sealed'],[13,15,'system'],[16,18,'engine'],[19,21,'assurance']];
for(const [start,end,kind] of sequences){
 const progress=[];
 for(let p=start;p<=end;p+=.0625){
  const state=journey.sample(p),shown=Object.entries(state.objects).filter(([,o])=>o.opacity>.001&&o.scale>0).map(([k])=>k);
  assert.deepEqual(shown,kind==='system'?[]:[kind],`Unexpected replacement inside a sequence at ${p}`);
  const obj=kind==='system'?state.system:state.objects[kind];assert.equal(kind==='system'?obj.strength:obj.opacity,1);
  assert(Math.abs(obj.x)<8&&Math.abs(obj.y)<5,'Persistent object leaves the scene');progress.push(start===5?obj.buildSequence:obj.progress);
 }
 assert(Math.max(...progress)-Math.min(...progress)>.4,`Insufficient assembly variation for ${kind} at ${start}`);
}
const visible=s=>({...Object.fromEntries(Object.entries(s.objects).filter(([,o])=>o.scale>0&&o.opacity>.001)),...(s.system.strength?{system:s.system}:{})});
for(const boundary of [1,4,7,9,12,15,18,21]){
 const start=visible(journey.sample(boundary)),end=visible(journey.sample(boundary+1));
 for(const fraction of [.001,.1,.25,.5,.75,.9,.999]){
  const state=journey.sample(boundary+fraction);
  for(const [kind,pose] of Object.entries(start)){
   const current=kind==='system'?state.system:state.objects[kind];
   assert.equal(current.scale,pose.scale);assert.equal(kind==='system'?current.strength:current.opacity,1);
   assert(current.x<=pose.x,'Outgoing object must move left');
   if(fraction>.99)assert(current.x< -20,'Outgoing assembly must fully clear the frame');
  }
  for(const [kind,pose] of Object.entries(end)){
   const current=kind==='system'?state.system:state.objects[kind];
   assert.equal(current.scale,pose.scale);assert.equal(kind==='system'?current.strength:current.opacity,1);
   assert(current.x>=pose.x,'Incoming object must arrive from the right');
   if(fraction<.01)assert(current.x>20,'Incoming assembly must start offscreen');
  }
 }
}
assert.equal(journey.shots[4].objects.laptop.progress,1);
assert.equal(journey.shots[5].objects.memory.assembly,0);
assert.equal(journey.shots[7].objects.memory.assembly,1);
assert.equal(journey.shots[7].objects.memory.progress,0);
console.log('PASS: complete source content, short assembly sequences, horizontal-to-assembled rack, and full-size opaque opposite-side handovers.');
