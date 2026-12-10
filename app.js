const exercises = {
  'Ball control': [
    ['Stationary Ball Touches','Alternate feet on top of the ball. Keep touches light and your knees soft.'],
    ['Cone Dribbling','Weave through five markers. Use the inside and outside of both feet and look up between touches.', 'Cones or flat markers'],
    ['First-Touch Practice','Pass against a wall and cushion each return into space with your first touch.', 'A sturdy wall or rebound board']
  ],
  Passing: [
    ['Wall Passing','Pick a spot on a wall. Plant your non-kicking foot beside the ball and pass with the inside of your foot.', 'A sturdy wall or rebound board'],
    ['Receive and Turn','Receive the rebound across your body, then turn into open space. Alternate sides.', 'A sturdy wall or rebound board'],
    ['Target Passing','Set out two markers as a gate and pass through it. Move farther back as your accuracy improves.', 'Cones or flat markers']
  ],
  Shooting: [
    ['Set and Strike','Roll the ball forward, plant beside it, and strike through the center toward a safe target.', 'A goal or a safe shooting target'],
    ['Corner Targets','Aim low toward alternating corners. Reset after each shot and focus on placement.', 'A goal or a safe shooting target'],
    ['First-Touch Finish','Take a settling touch into space and shoot with your next touch. Switch feet each round.', 'A goal or a safe shooting target']
  ],
  Goalkeeping: [
    ['Footwork','Shuffle between two markers and return to a balanced ready position at each end.', 'Cones or flat markers'],
    ['Reaction Drills','Throw a ball gently against a wall and catch the rebound with both hands. Vary the angle.', 'A sturdy wall or rebound board'],
    ['Goalkeeper Movement','Move across an imaginary goal line, pause in your set position, and secure a low rolling ball.']
  ]
};
const standard = [
  {id:'ball',name:'Ball Control Basics',level:'Beginner',focus:'Ball control',duration:20},
  {id:'pass',name:'Passing Fundamentals',level:'Beginner',focus:'Passing',duration:25},
  {id:'shot',name:'Shooting Practice',level:'Intermediate',focus:'Shooting',duration:25},
  {id:'keeper',name:'Goalkeeper Footwork',level:'Returning',focus:'Goalkeeping',duration:20}
];
function structuredWorkout(details,sequence){
 return {
  ...details,
  focuses:[...new Set(sequence.map(([focus])=>focus))],
  duration:sequence.reduce((minutes,[,,length])=>minutes+length,0),
  sequence
 };
}
const featuredWorkouts=[
 structuredWorkout({
  id:'workout-touch-turn-finish',name:'Touch, Turn & Finish',level:'Intermediate',
  description:'Practice receiving into space, turning upfield, and finishing from your first touch.'
 },[['Ball control',2,5],['Passing',1,6],['Shooting',0,6],['Shooting',2,8]]),
 structuredWorkout({
  id:'workout-match-prep',name:'Match Prep Circuit',level:'Advanced',
  description:'Build from close control to accurate passing and low finishes at a match-like pace.'
 },[['Ball control',0,4],['Ball control',1,7],['Passing',2,8],['Shooting',1,11]]),
 structuredWorkout({
  id:'workout-keeper-prep',name:'Keeper Match Prep',level:'Returning',
  description:'Practice getting set, reacting to rebounds, collecting low balls, and distributing accurately.'
 },[['Goalkeeping',0,5],['Goalkeeping',1,5],['Goalkeeping',2,6],['Passing',2,8]])
];
const drillLibrary=Object.entries(exercises).flatMap(([focus,items])=>items.map(([name],index)=>{
 const duration=[4,6,5][index];
 return {
  id:`drill-${focus.toLowerCase().replaceAll(' ','-')}-${index+1}`,
  kind:'drill',name,focus,duration,sequence:[[focus,index,duration]]
 };
}));
const isDrill=(training)=>training?.kind==='drill';
const libraryPage=(training)=>isDrill(training)?'drills':'plans';
const defaultSettings={
 position:'Any position',weeklyGoal:5,skillLevel:'Beginner',trainingFocus:'Ball control',
 workoutLength:20,fullscreenTimer:true,timerSound:false
};
const initial = {plans:[], customDrills:[], history:[], active:null, name:'', planStates:{}, planSort:'Default', customFocusOptions:[]};
let savedData;
try { savedData=JSON.parse(localStorage.getItem('soccerstar-v1')||'{}'); } catch { savedData={}; }
let data={...initial,...savedData,settings:{...defaultSettings,...savedData?.settings}};
const signedIn=()=>data.signedIn??Boolean(data.name||data.plans.length||data.customDrills.length||data.history.length||data.active||Object.keys(data.planStates).length);
let page=signedIn()?'home':'welcome', selected='ball', filter='All levels', notice='', draft=null, editing=null;
const libraryFocuses={drills:new Set(),plans:new Set()};
const app=document.querySelector('#app');
const fullscreenTimer=document.querySelector('#fullscreen-timer');
const experimentVersion=document.documentElement.dataset.experimentVersion;
function trackWorkoutTest(event){
 if(experimentVersion)window.clarity?.('event',event);
}
function trackWorkoutCompletion(plan,completedAt){
 const elapsed=completedAt-plan.creationStartedAt;
 if(Number.isFinite(plan.creationStartedAt)&&elapsed>=0){
  let bucket='60s+';
  if(elapsed<10000)bucket='0-10s';
  else if(elapsed<30000)bucket='10-30s';
  else if(elapsed<60000)bucket='30-60s';
  window.clarity?.('set','time_to_complete',bucket);
 }
 trackWorkoutTest('completed');
}
const safe=(x)=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const save=()=>localStorage.setItem('soccerstar-v1',JSON.stringify(data));
const all=()=>[...data.plans,...featuredWorkouts,...standard];
const activePlans=()=>all().filter(plan=>!data.planStates[plan.id]);
const additionalDrills=(plan)=>plan.additionalDrills??[];
const plannedSeconds=(plan)=>drills(plan).reduce((total,drill)=>total+drill.durationSeconds,0);
const planSorts={
 Default:null,
 'Name (A–Z)':(a,b)=>a.name.localeCompare(b.name),
 'Shortest first':(a,b)=>plannedSeconds(a)-plannedSeconds(b),
 'Longest first':(a,b)=>plannedSeconds(b)-plannedSeconds(a),
 'Skill level':(a,b)=>skillLevels.indexOf(a.level)-skillLevels.indexOf(b.level)
};
const skillLevels=['Beginner','Returning','Intermediate','Advanced'];
const workoutLengths=[10,15,20,25,30];
const positions=['Any position','Goalkeeper','Defender','Midfielder','Forward'];
function sortPlans(plans){
 const compare=planSorts[data.planSort];
 return compare?[...plans].sort(compare):plans;
}
const allDrills=()=>[...data.customDrills,...drillLibrary];
const get=()=>all().find(p=>p.id===selected)??allDrills().find(drill=>drill.id===selected);
const uid=()=>globalThis.crypto?.randomUUID?.() ?? String(Date.now());
const icons={drills:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',check:'<path d="m4.5 12 5 5 10-10"/>',home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',plans:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2m6 2V2M9 10h6m-6 5h6"/>',training:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',progress:'<path d="M4 3v17h17M8 15l4-5 4 2 5-7"/>'};
const mark=(name)=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
const button=(name,action,cls='',id='')=>`<button type="button" class="${cls}" data-go="${action}" ${id?`data-id="${safe(id)}"`:''}>${name}</button>`;
const createButton=(label,action)=>`<button type="button" class="primary create-plan-button" data-go="${action}" aria-label="${label}" title="${label}"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>`;
const intro=(tag,title,desc='')=>`<div class="intro">${tag?`<span class="tag">${tag}</span>`: ''}<h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>`;
const planFocuses=(plan)=>plan.focuses??(plan.focus?[plan.focus]:[]);
const planCustomFocuses=(plan)=>plan.customFocuses??(plan.customFocus?[plan.customFocus]:[]);
const defaultFocuses=Object.keys(exercises);
const focusKey=(name)=>name.trim().toLowerCase();
const uniqueFocusNames=(names)=>Array.from(new Map(names.map(name=>[focusKey(name),name])).values());
const planFocusNames=(plan)=>uniqueFocusNames(drills(plan).map(drill=>drill.focus));
const defaultFocusKeys=new Set(defaultFocuses.map(focusKey));
data.customFocusOptions=uniqueFocusNames([
 ...data.customDrills.map(drill=>drill.focus),
 ...data.plans.flatMap(planCustomFocuses),
 ...data.customFocusOptions
]).filter(name=>!defaultFocusKeys.has(focusKey(name)));
const focusNames=()=>[...defaultFocuses,...data.customFocusOptions];
function registerTrainingFocus(name){
 const existing=focusNames().find(focus=>focusKey(focus)===focusKey(name));
 if(existing)return existing;
 data.customFocusOptions.push(name);
 return name;
}
const focusLabel=(plan)=>safe(planFocusNames(plan).join(', '));
function builtInDrill(focus,index,durationSeconds){
 const [name,tip,equipment]=exercises[focus][index];
 return {name,focus,tip,durationSeconds,equipment,demo:focus.toLowerCase().replaceAll(' ','-')+'-'+(index+1)};
}
const suggestionKey=(drill)=>drill.demo?`drill-${drill.demo}`:`custom-focus-${focusKey(drill.focus)}`;
function drills(plan){
 if(plan.sequence)return plan.sequence.map(([focus,index,minutes])=>builtInDrill(focus,index,minutes*60));
 if(isDrill(plan))return [{name:plan.name,focus:plan.focus,tip:plan.instructions,durationSeconds:plan.duration*60,equipment:plan.equipment}];
 const omitted=new Set(plan.omittedSuggestedDrills);
 const suggestions=generatedDrills(plan).filter(drill=>!omitted.has(suggestionKey(drill)));
 return [...suggestions,...additionalDrills(plan).flatMap(drills)];
}
function generatedDrills(plan){
 const focuses=planFocuses(plan),customFocuses=planCustomFocuses(plan);
 if(focuses.length===1&&!customFocuses.length){
  const side=Math.floor(plan.duration/4);
  return exercises[focuses[0]].map((_,index)=>builtInDrill(focuses[0],index,(index===1?plan.duration-side*2:side)*60));
 }
 const count=focuses.length+customFocuses.length;
 const unit=count<=plan.duration?60:1;
 const total=plan.duration*60/unit;
 const duration=(index)=>(Math.floor(total/count)+Number(index<total%count))*unit;
 return [
  ...focuses.map((focus,index)=>builtInDrill(focus,0,duration(index))),
  ...customFocuses.map((name,index)=>({
   name,
   focus:name,
   tip:'Choose a drill for this focus and use the timer to practice it at your own pace.',
   durationSeconds:duration(focuses.length+index)
  }))
 ];
}
const drillLength=(seconds)=>seconds%60?`${seconds} sec`:`${seconds/60} min`;
function workoutLengthLabel(plan){
 const seconds=plannedSeconds(plan);
 const minutes=Math.floor(seconds/60);
 const remainder=seconds%60;
 if(!minutes)return `${remainder} sec`;
 return `${minutes} min${remainder?` ${remainder} sec`:''}`;
}
function planDrillChoices(plan){
 const choices=new Map(allDrills().filter(drill=>!data.planStates[drill.id]).map(drill=>[drill.id,drill]));
 for(const drill of additionalDrills(plan))choices.set(drill.id,drill);
 return choices;
}
function workoutDrillSummary(plan){
 const count=drills(plan).length;
 return count?`${count} ${count===1?'drill':'drills'} · ${workoutLengthLabel(plan)}`:'No drills selected';
}
function workoutDrillOptions(plan){
 const suggestions=generatedDrills(plan);
 const suggestedKeys=new Set(suggestions.map(suggestionKey));
 const omitted=new Set(plan.omittedSuggestedDrills);
 const added=new Set(additionalDrills(plan).map(drill=>drill.id));
 const library=[...planDrillChoices(plan).values()].filter(drill=>added.has(drill.id)||!suggestedKeys.has(drill.id));
 const option=(drill,name,id,duration,checked)=>`<label>
  <input type="checkbox" name="${name}" value="${safe(id)}"${checked?' checked':''}>
  <span>${safe(drill.name)}<span class="meta workout-drill-meta">${safe(drill.focus)} · ${duration}</span></span>
 </label>`;
 const group=(label,options)=>`<fieldset><legend>${label}</legend><div class="focus-options">${options}</div></fieldset>`;
 const suggestedOptions=suggestions.map(drill=>option(drill,'suggestedDrills',suggestionKey(drill),drillLength(drill.durationSeconds),!omitted.has(suggestionKey(drill)))).join('');
 const libraryOptions=(items)=>items.map(drill=>option(drill,'additionalDrills',drill.id,`${drill.duration} min`,added.has(drill.id))).join('');
 const builtIn=libraryOptions(library.filter(drill=>drill.sequence));
 const custom=libraryOptions(library.filter(drill=>!drill.sequence));
 const groups=(suggestedOptions?group('Suggested from your focuses',suggestedOptions):'')+
  (builtIn?group('More built-in drills',builtIn):'')+(custom?group('Custom drills',custom):'');
 return groups||'<p>Select a training focus to get suggested drills.</p>';
}
function workoutDrillPicker(plan){
 return `<details class="focus-picker" id="workout-drill-picker">
  <summary><span>Choose drills</span><span class="meta" id="workout-drill-count" aria-live="polite">${workoutDrillSummary(plan)}</span></summary>
  <div class="focus-picker-panel">
   <p>Keep the suggested drills you want, then choose any extras. Added drills go after the suggestions.</p>
   <div class="workout-drill-options" id="workout-drill-options">${workoutDrillOptions(plan)}</div>
   <p class="focus-error" id="workout-drill-error" role="alert" hidden>Choose at least one drill.</p>
  </div>
 </details>`;
}
function readWorkoutPlan(fields){
 const choices=planDrillChoices(draft);
 return {
  name:fields.get('name').trim(),level:fields.get('level'),duration:Number(fields.get('duration')),
  focuses:fields.getAll('focuses'),customFocuses:fields.getAll('customFocuses'),days:fields.getAll('days'),
  createdInVersion:draft.createdInVersion,creationStartedAt:draft.creationStartedAt,
  omittedSuggestedDrills:draft.omittedSuggestedDrills??[],
  additionalDrills:fields.getAll('additionalDrills').map(id=>choices.get(id)).filter(Boolean)
 };
}
function updateWorkoutDrillPicker(form,rebuildOptions=false){
 const plan=readWorkoutPlan(new FormData(form));
 if(rebuildOptions)form.querySelector('#workout-drill-options').innerHTML=workoutDrillOptions(plan);
 form.querySelector('#workout-drill-count').textContent=workoutDrillSummary(plan);
 if(drills(plan).length)form.querySelector('#workout-drill-error').hidden=true;
}
const focusOption=(name,group,checked)=>`<label><input type="checkbox" name="${group}" value="${safe(name)}"${checked?' checked':''}><span>${safe(name)}</span></label>`;
const focusSelectionCount=(count)=>count?`${count} selected`:'Select focuses';
function trainingFocusPicker(plan){
 const defaults=planFocuses(plan),custom=planCustomFocuses(plan);
 const selectedCustom=new Set(custom.map(focusKey));
 return `<details class="focus-picker" id="focus-picker">
  <summary><span>Training focuses</span><span class="meta" id="focus-selection-count" aria-live="polite">${focusSelectionCount(defaults.length+custom.length)}</span></summary>
  <div class="focus-picker-panel">
   <fieldset><legend>Default focuses</legend><div class="focus-options">${defaultFocuses.map(name=>focusOption(name,'focuses',defaults.includes(name))).join('')}</div></fieldset>
   <fieldset><legend>Custom focuses</legend><div class="focus-options" id="custom-focus-options">${data.customFocusOptions.map(name=>focusOption(name,'customFocuses',selectedCustom.has(focusKey(name)))).join('')}</div>
   <div class="add-custom-focus"><label>Add a custom focus<input id="new-custom-focus" maxlength="45" placeholder="e.g. Weak-foot control"></label>${button('Add','add-custom-focus')}</div></fieldset>
  </div>
 </details>`;
}
function updateFocusPicker(picker){
 const count=picker.querySelectorAll('input:checked').length;
 picker.querySelector('#focus-selection-count').textContent=focusSelectionCount(count);
 updateWorkoutDrillPicker(picker.closest('form'),true);
}
function addCustomFocus(picker){
 const input=picker.querySelector('#new-custom-focus');
 const name=input.value.trim();
 if(!name)return;
 const existing=Array.from(picker.querySelectorAll('input[type="checkbox"]')).find(option=>focusKey(option.value)===focusKey(name));
 if(existing)existing.checked=true;
 else{
  const focus=registerTrainingFocus(name);
  save();
  picker.querySelector('#custom-focus-options').insertAdjacentHTML('beforeend',focusOption(focus,'customFocuses',true));
 }
 input.value='';
 updateFocusPicker(picker);
}
const equipmentButton='<button type="button" class="equipment-button" data-go="equipment" aria-haspopup="dialog">Equipment</button>';
function showEquipment(plan){
 const items=new Map();
 for(const {equipment,name} of drills(plan)){
  if(!equipment)continue;
  if(!items.has(equipment))items.set(equipment,[]);
  items.get(equipment).push(name);
 }
 document.querySelector('#equipment-plan').textContent=plan.name;
 document.querySelector('#equipment-list').innerHTML=items.size
  ?`<ul>${Array.from(items,([item,names])=>`<li><strong>${safe(item)}</strong><span class="meta">${safe(names.join(', '))}</span></li>`).join('')}</ul>`
  :`<p>No extra equipment is listed for this ${isDrill(plan)?'drill':'workout plan'}.</p>`;
 document.querySelector('#equipment-dialog').showModal();
}
const seconds=(a)=>Math.max(0,a.until?Math.ceil((a.until-Date.now())/1000):a.remaining);
const time=(n)=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
const pause=()=>{const a=data.active;if(a&&a.until){a.remaining=seconds(a);a.until=null;save();}};
const weekStart=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return +d;};
const weekly=()=>data.history.filter(h=>h.at>=weekStart());
const completedThisWeek=()=>new Set(weekly().map(session=>session.plan.id));
function prioritizeUntrained(plans,completed){
 return [...plans].sort((a,b)=>Number(completed.has(a.id))-Number(completed.has(b.id)));
}
function showTrainingCompletion(plan,reachedWeeklyGoal){
 document.querySelector('#training-completion-message').textContent=`You finished ${plan.name}.`;
 document.querySelector('#weekly-goal-message').hidden=!reachedWeeklyGoal;
 document.querySelector('#training-completion-dialog').showModal();
}
const sessionCount=(count)=>`${count} ${count===1?'session':'sessions'}`;
function weeklyEncouragement(count,goal){
 const remaining=goal-count;
 if(remaining<0)return ['Weekly goal exceeded',`You logged ${-remaining} extra ${remaining===-1?'session':'sessions'} this week. Nice work!`];
 if(remaining===0)return ['Weekly goal complete',`${sessionCount(count)} done. Take a moment to notice what improved this week.`];
 if(count===0)return ['Start with one session','Pick a drill you want to get better at and find a few minutes to practice.'];
 if(remaining===1)return ['One session to go','Finish the week with a drill you enjoy.'];
 if(count===1)return ['First session in the books','Keep it going by picking a day for your next session.'];
 if(count*2>=goal)return [count*2===goal?'Halfway there':'Past the halfway mark',`${sessionCount(remaining)} to go. Focus on a skill you want to improve.`];
 return ['You’re building a rhythm','Pick a different skill to work on in your next session.'];
}
function weeklyMessage(count){
 const [title,message]=weeklyEncouragement(count,data.settings.weeklyGoal);
 return `<strong class="weekly-message-title">${title}</strong><span>${message}</span>`;
}
const stat=(value,label)=>`<div class="card stat"><strong>${value}</strong><span>${label}</span></div>`;
const stats=(sessions=weekly())=>`<div class="stats">${stat(sessions.length+' / '+data.settings.weeklyGoal,'Sessions')}${stat(Math.round(sessions.reduce((n,h)=>n+plannedSeconds(h.plan),0)/6)/10,'Estimated minutes')}${stat(sessions.reduce((n,h)=>n+drills(h.plan).length,0),'Drills completed')}</div>`;
function weeklyFocusProgress(sessions){
 const names=new Map(focusNames().map(name=>[focusKey(name),name]));
 const totals=new Map(defaultFocuses.map(name=>[focusKey(name),0]));
 for(const {plan} of sessions){
  for(const {focus} of drills(plan)){
   if(!focus)continue;
   const key=focusKey(focus);
   if(!names.has(key))names.set(key,focus);
   totals.set(key,(totals.get(key)??0)+1);
  }
 }
 const ranked=[...totals].sort((a,b)=>b[1]-a[1]);
 const maxCount=ranked[0][1];
 const breakdown=maxCount?`<ul class="card focus-progress">${ranked.map(([key,count])=>`<li>
  <div class="row"><strong>${safe(names.get(key))}</strong><span class="meta">${count} ${count===1?'drill':'drills'}</span></div>
  <div class="track" aria-hidden="true"><span style="width:${count/maxCount*100}%"></span></div></li>`).join('')}</ul>`
  :'<p class="card empty focus-progress">Log a session to see which skills you practiced this week.</p>';
 return `<section class="section"><h2>Drills by focus</h2>${breakdown}</section>`;
}
const trainingThumbnails={'Ball control':'ball-control',Passing:'passing',Shooting:'shooting',Goalkeeping:'goalkeeping'};
const trainingThumbnail=(plan)=>{
 const focus=planFocusNames(plan)[0];
 const image=Object.hasOwn(trainingThumbnails,focus)?trainingThumbnails[focus]:'custom';
 return `<img class="training-thumb" src="thumbnails/${image}.webp" alt="" width="72" height="48" loading="lazy" decoding="async" draggable="false">`;
};
const focusGoals={
 'Ball control':'keep the ball close while dribbling and improve your first touch',
 Passing:'pass more accurately and receive the ball cleanly',
 Shooting:'place your shots more accurately and finish after a first touch',
 Goalkeeping:'improve your footwork, reactions, and handling'
};
const goalList=new Intl.ListFormat('en',{style:'long',type:'conjunction'});
function planOverview(plan){
 if(isDrill(plan))return drills(plan)[0].tip;
 if(plan.description)return plan.description;
 const focuses=planFocusNames(plan);
 const goals=focuses.filter(focus=>Object.hasOwn(focusGoals,focus)).map(focus=>focusGoals[focus]);
 const builtIn=goals.length?`Work to ${goalList.format(goals)}.`:'';
 const customFocuses=focuses.filter(focus=>!Object.hasOwn(focusGoals,focus));
 const custom=customFocuses.length?`Practice ${goalList.format(customFocuses)}.`:'';
 return [builtIn,custom].filter(Boolean).join(' ');
}
const skillBadge=(level)=>`<span class="skill-badge" data-level="${safe(level)}">${safe(level)}</span>`;
function planRow(plan,showThumbnail=false,completed=false){
 const isIndividual=isDrill(plan);
 const library=libraryPage(plan);
 const icon=completed&&page===library?'check':library;
 const preview=showThumbnail?trainingThumbnail(plan):`<span class="icon">${mark(icon)}</span>`;
 const category=isIndividual?focusLabel(plan):skillBadge(plan.level);
 const count=isIndividual?0:drills(plan).length;
 const timeLabel=workoutLengthLabel(plan);
 const countLabel=count?`${count} ${count===1?'drill':'drills'}`:'';
 const metadata=page==='plans'?[countLabel,timeLabel]:[timeLabel,countLabel];
 return `<article class="card plan${completed?' trained-this-week':''}">
  ${preview}
  <div>
   <details class="plan-overview"><summary><span>${safe(plan.name)}${completed?'<span class="plan-week-status">, completed this week</span>':''}</span></summary>
   <p>${safe(planOverview(plan))}</p></details>
   <div class="meta plan-meta">${category}<span>${metadata.filter(Boolean).join(' · ')}${plan.days?.length?' · '+safe(plan.days.join(', ')):''}</span></div>
  </div>
  ${button(isIndividual?'View drill':'View plan','detail','view-plan-button',plan.id)}
 </article>`;
}
const libraryPrefix=(library)=>library==='drills'?'drill':'plan';
const libraryFocusLabel=(chosen)=>chosen.size?focusSelectionCount(chosen.size):'All focuses';
function libraryFocusPicker(library){
 const prefix=libraryPrefix(library);
 const chosen=libraryFocuses[library];
 const groups=[['Default focuses',defaultFocuses],['Custom focuses',data.customFocusOptions]];
 return `<details class="focus-picker library-focus-filter" id="${prefix}-focus-filter" data-library-focus="${library}">
  <summary><span>Training focuses</span><span class="meta" id="${prefix}-focus-count" aria-live="polite">${libraryFocusLabel(chosen)}</span></summary>
  <div class="focus-picker-panel">
   ${groups.filter(([,names])=>names.length).map(([label,names])=>`<fieldset><legend>${label}</legend>
    <div class="focus-options">${names.map(name=>focusOption(name,'focusFilter',chosen.has(focusKey(name)))).join('')}</div>
   </fieldset>`).join('')}
   ${button(library==='drills'?'Show all drills':'Clear focus filter','clear-library-focus','text')}
  </div>
 </details>`;
}
function libraryResults(library,completed){
 const chosen=libraryFocuses[library];
 const individual=library==='drills';
 const entries=individual?allDrills().filter(drill=>!data.planStates[drill.id])
  :sortPlans(activePlans().filter(plan=>filter==='All levels'||plan.level===filter));
 const matching=entries.filter(entry=>!chosen.size||planFocusNames(entry).some(name=>chosen.has(focusKey(name))));
 if(!matching.length){
  const message=individual?(chosen.size?'No active drills match these focuses.':'No active drills.')
   :'No active workout plans match these filters.';
  return `<p class="card">${message}</p>`;
 }
 return libraryRows(prioritizeUntrained(matching,completed),completed,library);
}
function updateLibraryFocus(picker){
 const library=picker.dataset.libraryFocus;
 const prefix=libraryPrefix(library);
 const chosen=new Set(Array.from(picker.querySelectorAll('input:checked'),input=>focusKey(input.value)));
 libraryFocuses[library]=chosen;
 picker.querySelector('#'+prefix+'-focus-count').textContent=libraryFocusLabel(chosen);
 app.querySelector('#'+prefix+'-results').innerHTML=libraryResults(library,completedThisWeek());
}
const timerButton=(a,ex)=>a.until?button('Pause timer','pause'):seconds(a)?button(a.remaining===ex.durationSeconds?'Start timer':'Resume timer','timer','primary'):button('Restart timer','timer');
function updateTimer(){
 const a=data.active,ex=drills(a.plan)[a.index];
 const remaining=seconds(a);
 document.querySelector('#clock').textContent=time(remaining);
 document.querySelector('#timer-controls').innerHTML=timerButton(a,ex)+(a.until?button('Full screen','show-timer'):'');
 if(fullscreenTimer.open){
  document.querySelector('#fullscreen-clock').textContent=time(remaining);
  document.querySelector('#fullscreen-status').textContent=remaining?(a.until?'Time remaining':'Paused'):'Time is up';
  document.querySelector('#fullscreen-controls').innerHTML=timerButton(a,ex);
 }
}
let timerAudio;
function prepareTimerSound(){
 const AudioContext=window.AudioContext||window.webkitAudioContext;
 if(!data.settings.timerSound||!AudioContext)return;
 try{
  timerAudio??=new AudioContext();
  timerAudio.resume().catch(()=>{});
 }catch{}
}
function playTimerSound(){
 if(!data.settings.timerSound||timerAudio?.state!=='running')return;
 const start=timerAudio.currentTime;
 const tone=timerAudio.createOscillator(),volume=timerAudio.createGain();
 tone.frequency.value=660;
 volume.gain.setValueAtTime(.16,start);
 volume.gain.exponentialRampToValueAtTime(.001,start+.28);
 tone.connect(volume);
 volume.connect(timerAudio.destination);
 tone.start(start);
 tone.stop(start+.28);
}
function showFullscreenTimer(){
 document.querySelector('#fullscreen-drill').textContent=drills(data.active.plan)[data.active.index].name;
 fullscreenTimer.showModal();
}
fullscreenTimer.addEventListener('close',()=>{
 if(page==='session')document.querySelector('#timer-controls button').focus({preventScroll:true});
});
const demoVideo=(id,name)=>`<video class="drill-demo" controls playsinline preload="none" width="640" height="360" poster="demos/${id}.webp" aria-label="${safe(name)} video demonstration"><source src="demos/${id}.mp4" type="video/mp4"><a href="demos/${id}.mp4">Watch the demonstration</a></video>`;
const warmupSection=()=>`<details class="card warmup"><summary>Optional warm-up <span class="meta">2 min</span></summary>
<ol>
 <li><strong>Easy jog · 60 sec.</strong> Take short, relaxed steps.</li>
 <li><strong>Side shuffles · 30 sec.</strong> Stay low, keep your feet apart, and switch directions.</li>
 <li><strong>Knee-lift march · 30 sec.</strong> Stand tall and lift one knee at a time.</li>
</ol>
${demoVideo('warmup','Two-minute warm-up')}
</details>`;
const options=(values,current)=>values.map(v=>`<option ${String(v)===String(current)?'selected':''}>${safe(v)}</option>`).join('');
const sortControl=()=>`<label>Sort by<select id="plan-sort">${options(Object.keys(planSorts),data.planSort)}</select></label>`;
const restorePlan=(plan)=>button(isDrill(plan)?'Restore drill':'Restore workout plan','restore-plan','',plan.id);
const swipeHint='<p class="meta swipe-hint">Swipe or drag left on a card for actions.</p>';
const swipePlan=(plan,showThumbnail,completed)=>`<div class="swipe-plan">
 <div class="swipe-actions" id="actions-${safe(plan.id)}" inert>
  ${button('Mark complete','complete-plan','swipe-complete',plan.id)}
  ${button('Remove','remove-plan','swipe-remove',plan.id)}
 </div>
 ${planRow(plan,showThumbnail,completed)}
 <button type="button" class="swipe-toggle" aria-label="Actions for ${safe(plan.name)}" aria-expanded="false" aria-controls="actions-${safe(plan.id)}">${isDrill(plan)?'Drill actions':'Workout plan actions'}</button>
</div>`;
function libraryRows(items,completed,library){
 const {trainingFocus,skillLevel,workoutLength}=data.settings;
 const preferred=focusKey(trainingFocus);
 const score=(item)=>2*Number(planFocusNames(item).some(name=>focusKey(name)===preferred))+Number(item.level===skillLevel);
 const lengthDifference=(item)=>library==='plans'?Math.abs(plannedSeconds(item)-workoutLength*60):0;
 const suggestions=items.filter(item=>!completed.has(item.id))
  .sort((a,b)=>score(b)-score(a)||lengthDifference(a)-lengthDifference(b))
  .slice(0,2);
 const suggestedIds=new Set(suggestions.map(item=>item.id));
 const rows=(group)=>`<div class="list">${group.map(item=>swipePlan(item,false,completed.has(item.id))).join('')}</div>`;
 if(!suggestions.length)return swipeHint+rows(items);
 const additional=items.filter(item=>!suggestedIds.has(item.id));
 return swipeHint+
  `<section class="recommended-training"><h2>Recommended ${library}</h2>${rows(items.filter(item=>suggestedIds.has(item.id)))}</section>`+
  (additional.length?`<section><h2>More ${library}</h2>${rows(additional)}</section>`:'');
}
function archivedTraining(items,id,label){
 const inactive=sortPlans(items.filter(plan=>data.planStates[plan.id]));
 if(!inactive.length)return '';
 return `<section class="section"><details id="${id}" class="card warmup training-archive"><summary>Completed and removed ${label} <span class="meta">${inactive.length}</span></summary>
 <div class="list">${inactive.map(plan=>`<div><p class="meta plan-state">${data.planStates[plan.id]==='complete'?'Completed':'Removed'}</p>${planRow(plan,true)}<div class="plan-management">${restorePlan(plan)}</div></div>`).join('')}</div></details></section>`;
}
const history=(showThumbnail=false)=>data.history.length?`<div class="list">${data.history.map(h=>`<article class="card ${showThumbnail?'training-summary':''}">${showThumbnail?trainingThumbnail(h.plan):''}<div><div class="row"><h3>${safe(h.plan.name)}</h3><span class="meta">${new Date(h.at).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span></div><p>${workoutLengthLabel(h.plan)} estimated · ${safe(h.difficulty)}</p>${h.notes?`<p>${safe(h.notes)}</p>`:''}</div></article>`).join('')}</div>`:'<p class="card empty">Your completed sessions will appear here.</p>';
const avatarInitials=()=>data.name?Array.from(data.name).slice(0,2).join('').toUpperCase():'SS';
const settingsSaveButton=(label)=>`<div class="settings-actions"><button class="primary">${label}</button><p class="settings-saved" role="status"></p></div>`;
function accountSettings(){
 const settings=data.settings;
 const theme=document.documentElement.dataset.theme==='light'?'Light':'Dark';
 return intro('','Account settings','Your profile and training data are saved in this browser.')+
 `<div class="settings-list">
  <form id="profile-form" class="card settings-card">
   <h2>Profile</h2>
   <div class="settings-fields">
    <label>Display name<input name="name" maxlength="30" value="${safe(data.name)}" autocomplete="nickname"></label>
    <label>Preferred position<select name="position">${options(positions,settings.position)}</select></label>
   </div>
   ${settingsSaveButton('Save profile')}
  </form>
  <form id="training-settings-form" class="card settings-card">
   <h2>Training preferences</h2>
   <div class="settings-fields">
    <label>Weekly session goal<input type="number" name="weeklyGoal" min="1" step="1" required value="${settings.weeklyGoal}"></label>
    <label>Skill level<select name="skillLevel">${options(skillLevels,settings.skillLevel)}</select></label>
    <label>Preferred focus<select name="trainingFocus"><optgroup label="Default focuses">${options(defaultFocuses,settings.trainingFocus)}</optgroup>${data.customFocusOptions.length?`<optgroup label="Custom focuses">${options(data.customFocusOptions,settings.trainingFocus)}</optgroup>`:''}</select></label>
    <label>Preferred workout length (minutes)<select name="workoutLength">${options(workoutLengths,settings.workoutLength)}</select></label>
   </div>
   <p class="meta">Skill level, focus, and length guide recommendations and set defaults for new workout plans.</p>
   ${settingsSaveButton('Save training preferences')}
  </form>
  <form id="timer-settings-form" class="card settings-card">
   <h2>Drill timer</h2>
   <label class="settings-check"><input type="checkbox" name="fullscreenTimer"${settings.fullscreenTimer?' checked':''}>Open in full screen when the timer starts</label>
   <label class="settings-check"><input type="checkbox" name="timerSound"${settings.timerSound?' checked':''}>Play a sound when time runs out</label>
   ${settingsSaveButton('Save timer settings')}
  </form>
  <section class="card settings-card">
   <h2>Appearance</h2>
   <label class="settings-theme-field">Theme<select id="settings-theme">${options(['Dark','Light'],theme)}</select></label>
  </section>
  <section class="card settings-card">
   <h2>Training data</h2>
   <p>Download a copy of your settings, saved drills, workout plans, and session history.</p>
   <div class="settings-actions">${button('Download training data','export-training')}</div>
  </section>
  <div class="settings-actions">${button('Log out','log-out')}</div>
  <details class="card warmup developer-mode"><summary>Developer Mode</summary>
   <a class="developer-gallery-link" href="./gallery/">Screenshot gallery</a>
   <p>Clear your session history, weekly progress, and any saved session in this browser. Completed and removed drills and workout plans return to their lists.</p>
   <div class="actions">${button('Reset training progress','reset-progress','danger')}</div>
  </details>
 </div>`;
}
function downloadTrainingData(){
 const {signedIn,...records}=data;
 const contents=JSON.stringify({version:1,exportedAt:new Date().toISOString(),theme:document.documentElement.dataset.theme,...records},null,2);
 const url=URL.createObjectURL(new Blob([contents],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;
 link.download='soccerstar-training-data.json';
 document.body.append(link);
 link.click();
 link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function render(focus=false){
 const a=data.active,p=get();
 const completed=completedThisWeek();
 const tab={detail:libraryPage(p),'create-drill':'drills','edit-drill':'drills',create:'plans',review:'plans',session:'training',results:'training',history:'progress'}[page]||page;
 document.querySelector('#nav').innerHTML=[['home','Home'],['drills','Drills'],['plans','Plans'],['training','Training'],['progress','Progress']].map(([key,label])=>`<button data-go="${key}" ${key===tab?'aria-current="page"':''}>${mark(key)}${label}</button>`).join('');
 document.querySelector('nav').hidden=!signedIn();
 document.querySelector('.avatar').hidden=!signedIn();
 document.querySelector('.avatar').textContent=avatarInitials();
 let view='';
 switch(page){
 case 'welcome':
  view=intro('','Welcome to SoccerStar')+
  `<section class="hero"><div><h2>Train at your own pace</h2><p>Sign in to your profile in this browser to save workout plans and track progress.</p>${button('Sign in','sign-in','primary')}</div></section>`;break;
 case 'home': {
  const active=prioritizeUntrained(activePlans(),completed);
  const featured=a?.plan||active[0];
  const sub=a?(a.index===drills(a.plan).length?'Ready to log results':`Paused · Drill ${a.index+1} of ${drills(a.plan).length}`):featured?`${featured.level?featured.level+' · ':''}${workoutLengthLabel(featured)} · ${focusLabel(featured)}`:'Create a workout plan or restore one in Training.';
  view=intro('Training dashboard',data.name?'Ready, '+safe(data.name)+'?':'Ready to train?',weeklyMessage(weekly().length))+
  `<section class="hero"><div><span class="tag">${a?'Continue training':'Next session'}</span><h2>${featured?safe(featured.name):'No active workout plans'}</h2><p>${sub}</p>${featured?button(a?'Resume session':'Start session',a?'resume':'start','primary',featured.id):createButton('Create workout plan','create')}</div></section>
  <section class="section"><div class="row"><h2>This week</h2>${button('View progress','progress','text')}</div>${stats()}</section>
  <section class="section"><div class="row"><h2>Workout Plans</h2>${button('All plans','plans','text')}</div><div class="list">${active.length?active.slice(0,2).map(p=>planRow(p,false,completed.has(p.id))).join(''):'<p class="card">No active workout plans yet.</p>'}</div></section>`;
  break;}
 case 'drills':
  view=`<div class="intro"><div class="row plans-intro"><h1>Drills</h1>${createButton('Create drill','create-drill')}</div>
  <p class="library-description">A drill is one short exercise for a specific skill.</p></div>`+
  libraryFocusPicker('drills')+`<div class="library-results" id="drill-results">${libraryResults('drills',completed)}</div>`;break;
 case 'create-drill':
 case 'edit-drill': {
  const drill=page==='edit-drill'?p:null;
  const focuses=focusNames();
  view=button('Back to drills','drills','text crumb')+intro('',drill?'Edit drill':'Create a drill')+
   `<form class="card" id="drill-form">
   <label>Drill name<input name="name" required maxlength="45" value="${safe(drill?.name)}"></label>
   <label>Training focus<input name="focus" list="drill-focus-options" required maxlength="45" placeholder="Choose or type a focus" value="${safe(drill?.focus)}"></label>
   <datalist id="drill-focus-options">${focuses.map(focus=>`<option value="${safe(focus)}"></option>`).join('')}</datalist>
   <label>Duration (minutes)<input name="duration" type="number" min="1" step="1" required value="${drill?.duration??5}"></label>
   <label>Instructions<textarea name="instructions" required>${safe(drill?.instructions)}</textarea></label>
   <label>Equipment (optional)<input name="equipment" value="${safe(drill?.equipment)}" placeholder="e.g. Four cones"></label>
   <button class="primary">Save drill</button>
   </form>`;break;}
 case 'plans':
  view=`<div class="intro"><div class="row plans-intro"><h1>Workout Plans</h1>${createButton('Create workout plan','create')}</div>
  <p class="library-description">A workout plan combines timed drills into one guided session.</p></div>`+
  `<div class="plan-filters"><label>Skill level<select id="filter">${options(['All levels',...skillLevels],filter)}</select></label>${sortControl()}${libraryFocusPicker('plans')}</div>
  <div class="library-results" id="plan-results">${libraryResults('plans',completed)}</div>`;break;
 case 'detail':
  if(isDrill(p)){
   const drill=drills(p)[0];
   view=button('Back to drills','drills','text crumb')+intro(focusLabel(p),safe(p.name),`${p.duration} min`)+
   `<article class="card"><h2>How to do it</h2>${drill.demo?demoVideo(drill.demo,drill.name):''}<p class="drill-instructions">${safe(drill.tip)}</p></article>
   <div class="actions">${drill.equipment?equipmentButton:''}${a?.plan.id===p.id
    ?button('Resume session','resume','primary',p.id)
    :data.planStates[p.id]?'':button('Start drill','start','primary',p.id)}${data.customDrills.some(item=>item.id===p.id)?button('Edit drill','edit-drill','',p.id):''}</div>
   ${data.planStates[p.id]?`<div class="plan-management">${restorePlan(p)}</div>`:''}`;
   break;
  }
  view=button('Back to workout plans','plans','text crumb')+intro(focusLabel(p),safe(p.name),`${skillBadge(p.level)} · ${workoutLengthLabel(p)}${p.days?.length?' · '+safe(p.days.join(', ')):''}`)+
  (p.description?`<p class="workout-description">${safe(p.description)}</p>`:'')+
  `<div class="actions workout-actions">${a?.plan.id===p.id?button('Resume session','resume','primary',p.id):data.planStates[p.id]?'':button('Start session','start','primary',p.id)}${data.plans.some(x=>x.id===p.id)?button('Edit workout plan','edit','',p.id):''}</div>`+
  warmupSection()+`<div class="row"><h2>Workout sequence</h2>${equipmentButton}</div><div class="list">${drills(p).map((d,index)=>`<article class="card workout-step"><span class="step-number" aria-label="Drill ${index+1}">${index+1}</span><div class="step-copy"><div class="row"><h3>${safe(d.name)}</h3><span class="meta">${drillLength(d.durationSeconds)}</span></div><p class="drill-instructions">${safe(d.tip)}</p></div></article>`).join('')}</div>
  ${data.planStates[p.id]?`<div class="plan-management">${restorePlan(p)}</div>`: ''}`;break;
 case 'create': {
  const settings=data.settings;
  const defaultFocus=defaultFocuses.includes(settings.trainingFocus);
  const d=draft??={
   name:'',level:settings.skillLevel,duration:settings.workoutLength,days:[],
   createdInVersion:experimentVersion,creationStartedAt:Date.now(),
   focuses:defaultFocus?[settings.trainingFocus]:[],
   customFocuses:defaultFocus?[]:[settings.trainingFocus]
  };
  view=button('Back to workout plans','plans','text crumb')+intro('',editing?'Edit workout plan':'Create a workout plan')+
  `<form id="plan-form" class="card"><label>Workout plan name<input name="name" required maxlength="45" placeholder="e.g. My return to soccer" value="${safe(d.name)}"></label>
  <label>Skill level<select name="level">${options(skillLevels,d.level)}</select></label>
  ${trainingFocusPicker(d)}
  <label>Generated workout length (minutes)<select name="duration">${options(workoutLengths,d.duration)}</select></label>
  ${workoutDrillPicker(d)}
  <fieldset><legend>Preferred days (optional)</legend><div class="checks">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>`<label><input type="checkbox" name="days" value="${day}" ${d.days?.includes(day)?'checked':''}>${day}</label>`).join('')}</div></fieldset>
  <button class="primary">Review plan</button></form>`;break;}
 case 'review':
  view=intro('Workout plan preview',safe(draft.name),`${skillBadge(draft.level)} · ${focusLabel(draft)} · ${workoutLengthLabel(draft)}${draft.days.length?' · '+draft.days.join(', '):''}`)+
  warmupSection()+`<div class="row"><h2>Workout sequence</h2>${equipmentButton}</div><div class="list">`+drills(draft).map(d=>`<article class="card row"><h3>${safe(d.name)}</h3><span>${drillLength(d.durationSeconds)}</span></article>`).join('')+
  '</div><div class="actions">'+button('Adjust plan','adjust')+button('Save plan','save-plan','primary')+'</div>';break;
 case 'training': {
  const active=prioritizeUntrained(sortPlans(activePlans()),completed);
  view=intro('','Training')+
  (a?`<div class="card"><span class="tag">Saved session</span><div class="training-summary">${trainingThumbnail(a.plan)}<div><h2>${safe(a.plan.name)}</h2><p>${a.index===drills(a.plan).length?'Ready to log results':`Drill ${a.index+1} of ${drills(a.plan).length} · ${time(seconds(a))} remaining`}</p></div></div><div class="actions">${button('Resume session','resume','primary')}</div></div>`:'<p class="card empty">No session in progress.</p>')+
  `<section class="section"><h2>Active workout plans</h2><div class="plan-filters">${sortControl()}</div><div class="list">${active.length?swipeHint+active.map(plan=>swipePlan(plan,true,completed.has(plan.id))).join(''):'<p class="card">No active workout plans yet.</p>'}</div></section>
  ${archivedTraining(all(),'archived-plans','workout plans')}
  ${archivedTraining(allDrills(),'archived-drills','drills')}
  <section class="section"><h2>Completed sessions</h2>${history(true)}</section>`;break;}
 case 'session': {
  const ds=drills(a.plan), ex=ds[a.index], remaining=seconds(a);
  const individual=isDrill(a.plan);
  const completeAboveTimer=experimentVersion==='B'&&!individual;
  const completeDrillButton=button('Complete drill','complete','primary');
  view=intro(individual?focusLabel(a.plan):'Guided workout',safe(a.plan.name),individual?'':`Drill ${a.index+1} of ${ds.length}`)+
  (!individual&&a.index===0?warmupSection():'')+`
  <article class="card">${individual?'':`<h2>${safe(ex.name)}</h2>`}
  ${ex.demo?demoVideo(ex.demo,ex.name):''}<p class="drill-instructions">${safe(ex.tip)}</p></article>
  <div class="track" role="progressbar" aria-label="Drills completed" aria-valuenow="${a.index}" aria-valuemax="${ds.length}"><span style="width:${a.index/ds.length*100}%"></span></div>
  ${completeAboveTimer?`<div class="actions">${completeDrillButton}</div>`:''}
  <article class="card timer section"><span class="tag">Time remaining</span><div class="clock" id="clock">${time(remaining)}</div><div class="actions" id="timer-controls">${timerButton(a,ex)}${a.until?button('Full screen','show-timer'):''}</div></article>
  <div class="actions">${button('Save and exit','exit')}${completeAboveTimer?'':completeDrillButton}</div>`;break;}
 case 'results':
  view=intro('',isDrill(a.plan)?'Drill complete':'Workout complete',safe(a.plan.name))+
  `<form id="result-form" class="card"><label>How difficult was the session?<select name="difficulty">${options(['Easy','Just right','Challenging'],'Just right')}</select></label>
  <label>What will you work on next? (optional)<textarea name="notes" maxlength="350"></textarea></label><button class="primary">Log session</button>${button('Save and exit','exit')}</form>`;break;
 case 'progress': {
  const goal=data.settings.weeklyGoal;
  const sessions=weekly();
  const goalProgress=Math.min(sessions.length,goal);
  view=`<div class="intro row progress-intro"><h1>My progress</h1>${isDrill(data.history[0]?.plan)?button('Back to drills','drills','primary'):button('Back to plans','plans','primary')}</div>`+
  `<h2>This week</h2>${stats(sessions)}<div class="track" role="progressbar" aria-label="Weekly session goal" aria-valuenow="${goalProgress}" aria-valuemax="${goal}"><span style="width:${goalProgress/goal*100}%"></span></div><p>Weekly goal · ${sessionCount(goal)}</p>
  ${weeklyFocusProgress(sessions)}
  <section class="section"><div class="row"><h2>Recent activity</h2>${data.history.length?button('Full history','history','text'):''}</div>${data.history.length?`<div class="list">${data.history.slice(0,3).map(h=>`<article class="card"><h3>${safe(h.plan.name)}</h3><p>${new Date(h.at).toLocaleDateString()} · ${safe(h.difficulty)}</p>${h.notes?`<p>${safe(h.notes)}</p>`:''}</article>`).join('')}</div>`:`<div class="list">${history()}</div>`}</section>`;break;}
 case 'history':
  view=button('Back to progress','progress','text crumb')+intro('','Training history')+history();break;
 case 'account':
  view=accountSettings();break;
 case 'conflict':
  view=intro('','Session in progress',`You have a saved session for ${safe(a.plan.name)}. Starting ${safe(p.name)} will replace it.`)+
  `<div class="actions">${button(isDrill(p)?'Back to drill':'Back to workout plan','detail','',p.id)}${button('Resume saved session','resume','primary')}${button('Replace saved session','replace','',p.id)}</div>`;break;
 }
 app.innerHTML=(notice?`<p class="notice" role="status">${safe(notice)}</p>`:'')+view;
 if(focus){window.scrollTo(0,0);const heading=app.querySelector('h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}}
}
function refreshPlanView(focusSelector,source){
 const scrollY=window.scrollY;
 const archive=source?.closest('.training-archive[open]')??app.querySelector('.training-archive[open]');
 const archiveTop=archive?.getBoundingClientRect().top;
 const openDetails=Array.from(app.querySelectorAll('.training-archive[open], [data-library-focus][open]'),details=>details.id);
 render();
 for(const id of openDetails){
  const details=document.getElementById(id);
  if(details)details.open=true;
 }
 const refreshedArchive=archive&&document.getElementById(archive.id);
 const shift=refreshedArchive?window.scrollY-scrollY+refreshedArchive.getBoundingClientRect().top-archiveTop:0;
 window.scrollTo(0,scrollY+shift);
 const target=(focusSelector&&app.querySelector(focusSelector))
  ||refreshedArchive?.querySelector('summary')
  ||app.querySelector('[role="status"]');
 if(target){
  if(target.matches('[role="status"]'))target.tabIndex=-1;
  target.focus({preventScroll:true});
 }
}
function launch(plan){data.active={plan,index:0,remaining:drills(plan)[0].durationSeconds,until:null};save();page='session';}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]');if(!b)return;
 const action=b.dataset.go;
 if(!signedIn()&&action!=='sign-in'){
  if(action==='home')render(true);
  return;
 }
 if(b.dataset.id)selected=b.dataset.id;
 notice='';
 const a=data.active;
 if(page==='session'&&!['timer','pause','show-timer','complete'].includes(action))pause();
 switch(action){
 case 'sign-in':data.signedIn=true;save();page='home';break;
 case 'log-out':
  if(page!=='account')return;
  pause();
  data.signedIn=false;
  save();
  page='welcome';
  break;
 case 'export-training':
  if(page==='account')downloadTrainingData();
  return;
 case 'reset-progress':
  if(page!=='account'||!window.confirm('Clear all training progress and saved sessions in this browser? This cannot be undone.'))return;
  data={...data,history:[],active:null,planStates:{}};
  save();
  page='home';notice='Training progress reset.';break;
 case 'clear-library-focus': {
  const picker=b.closest('[data-library-focus]');
  for(const option of picker.querySelectorAll('input:checked'))option.checked=false;
  updateLibraryFocus(picker);
  return;
 }
 case 'edit-drill':
  if(!data.customDrills.some(drill=>drill.id===selected))return;
  page='edit-drill';break;
 case 'create':draft=null;editing=null;page='create';break;
 case 'edit':draft={...get()};editing=selected;page='create';break;
 case 'adjust':page='create';break;
 case 'add-custom-focus': {
  const picker=b.closest('#focus-picker');
  addCustomFocus(picker);
  picker.querySelector('#new-custom-focus').focus();
  return;
 }
 case 'save-plan': {
  const plan={...draft,id:editing||uid()};
  data.plans=editing?data.plans.map(p=>p.id===editing?plan:p):[plan,...data.plans];
  selected=plan.id;save();page='detail';notice='Workout plan saved.';
  if(!editing)trackWorkoutTest('workout_plan_created');
  break;}
 case 'complete-plan':
 case 'remove-plan':
 case 'restore-plan': {
  const item=get();
  if(!item)break;
  const label=isDrill(item)?'Drill':'Workout plan';
  if(action==='restore-plan'){
   delete data.planStates[selected];
   notice=`${label} restored to the active list.`;
  }else{
   data.planStates[selected]=action==='complete-plan'?'complete':'removed';
   notice=action==='complete-plan'?`${label} marked complete.`:`${label} removed from the active list.`;
  }
  save();refreshPlanView(null,b);return;}
 case 'equipment':
  if(page==='detail'||page==='review')showEquipment(page==='review'?draft:get());
  return;
 case 'start':
  if(a){page=a.plan.id===selected?(a.index===drills(a.plan).length?'results':'session'):'conflict';}
  else launch(get());break;
 case 'replace':launch(get());break;
 case 'resume':if(a)page=a.index===drills(a.plan).length?'results':'session';break;
 case 'show-timer':
 case 'timer':
  if(page!=='session'||!a)return;
  if(action==='show-timer')break;
  prepareTimerSound();
  if(!a.remaining)a.remaining=drills(a.plan)[a.index].durationSeconds;
  a.until=Date.now()+a.remaining*1000;save();break;
 case 'pause':pause();break;
 case 'complete': {
  const ds=drills(a.plan);a.index++;a.until=null;a.remaining=ds[a.index]?.durationSeconds??0;save();
  if(a.index===ds.length)page='results';break;}
 case 'exit':pause();page='training';notice='Session saved for later.';break;
 default:page=action;
 }
 if(['timer','pause','show-timer'].includes(action)){
  if(!fullscreenTimer.open&&(action==='show-timer'||action==='timer'&&data.settings.fullscreenTimer))showFullscreenTimer();
  updateTimer();
  document.querySelector(fullscreenTimer.open?'#fullscreen-controls button':'#timer-controls button').focus({preventScroll:true});
 }else render(true);
});
let swipeGesture=null;
let ignoreSwipeClick=false;
function revealPlanActions(row,open){
 row.classList.toggle('is-open',open);
 row.querySelector('.swipe-actions').inert=!open;
 row.querySelector('.swipe-toggle').setAttribute('aria-expanded',String(open));
 row.querySelector('.plan button').tabIndex=open?-1:0;
 row.querySelector('.plan-overview summary').tabIndex=open?-1:0;
}
function closeOtherPlanActions(row){
 for(const open of app.querySelectorAll('.swipe-plan.is-open')){
  if(open!==row)revealPlanActions(open,false);
 }
}
app.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 ignoreSwipeClick=false;
 const row=e.target.closest('.swipe-plan');
 closeOtherPlanActions(row);
 if(!row||e.target.closest('.swipe-actions, .swipe-toggle'))return;
 swipeGesture={row,id:e.pointerId,x:e.clientX,y:e.clientY,open:row.classList.contains('is-open'),dragging:false};
});
app.addEventListener('pointermove',e=>{
 const g=swipeGesture;
 if(!g||g.id!==e.pointerId)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.dragging){
  if(Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){swipeGesture=null;return;}
  if(Math.abs(dx)<10||Math.abs(dx)<=Math.abs(dy)||(!g.open&&dx>0))return;
  g.dragging=true;
  g.width=g.row.querySelector('.swipe-actions').offsetWidth;
  g.row.setPointerCapture(e.pointerId);
  g.row.classList.add('is-dragging');
 }
 const offset=(g.open?-g.width:0)+dx;
 g.row.style.setProperty('--drag-offset',Math.max(-g.width,Math.min(0,offset))+'px');
});
function finishPlanSwipe(e){
 const g=swipeGesture;
 if(!g||g.id!==e.pointerId)return;
 swipeGesture=null;
 if(!g.dragging)return;
 g.row.classList.remove('is-dragging');
 g.row.style.removeProperty('--drag-offset');
 if(e.type==='pointerup'){
  const dx=e.clientX-g.x;
  revealPlanActions(g.row,g.open?dx<40:dx<=-40);
  ignoreSwipeClick=true;
 }
}
document.addEventListener('pointerup',finishPlanSwipe);
document.addEventListener('pointercancel',finishPlanSwipe);
document.addEventListener('pointerdown',e=>{
 if(e.isPrimary){
  ignoreSwipeClick=false;
  if(!app.contains(e.target))closeOtherPlanActions(null);
 }
},true);
app.addEventListener('click',e=>{
 if(ignoreSwipeClick&&e.detail){
  ignoreSwipeClick=false;
  e.preventDefault();
  e.stopPropagation();
  return;
 }
 const toggle=e.target.closest('.swipe-toggle');
 if(toggle){
  const row=toggle.closest('.swipe-plan');
  closeOtherPlanActions(row);
  const open=!row.classList.contains('is-open');
  revealPlanActions(row,open);
  if(open)row.querySelector('.swipe-actions button').focus();
 }
});
app.addEventListener('keydown',e=>{
 const picker=e.target.closest('.focus-picker');
 if(picker&&e.key==='Enter'&&e.target.id==='new-custom-focus'&&!e.isComposing){
  e.preventDefault();
  addCustomFocus(picker);
  return;
 }
 if(e.key!=='Escape')return;
 if(picker?.open){
  picker.open=false;
  picker.querySelector('summary').focus();
  return;
 }
 const row=e.target.closest('.swipe-plan.is-open');
 if(row){
  revealPlanActions(row,false);
  row.querySelector('.swipe-toggle').focus();
 }
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 const workoutForm=e.target.closest('#plan-form');
 if(workoutForm&&e.target.name==='suggestedDrills'){
  const omitted=new Set(draft.omittedSuggestedDrills);
  if(e.target.checked)omitted.delete(value);
  else omitted.add(value);
  draft.omittedSuggestedDrills=[...omitted];
 }
 if(workoutForm&&['suggestedDrills','additionalDrills','duration'].includes(e.target.name)){
  updateWorkoutDrillPicker(workoutForm,e.target.name==='duration');
  return;
 }
 const libraryPicker=e.target.closest('[data-library-focus]');
 if(libraryPicker&&e.target.type==='checkbox'){updateLibraryFocus(libraryPicker);return;}
 const picker=e.target.closest('#focus-picker');
 if(picker&&e.target.type==='checkbox'){updateFocusPicker(picker);return;}
 if(id==='filter')filter=value;
 else if(id==='plan-sort'){data.planSort=value;save();}
 else return;
 refreshPlanView('#'+id);
});
function saveCustomDrill(form,fields){
 const name=fields.get('name').trim();
 const requestedFocus=fields.get('focus').trim();
 const duration=Number(fields.get('duration'));
 const instructions=fields.get('instructions').trim();
 const requiredFields=[
  ['name',name,'Enter a drill name.'],
  ['focus',requestedFocus,'Enter a training focus.'],
  ['duration',Number.isSafeInteger(duration)&&Number.isSafeInteger(duration*60)&&duration>=1,'Enter a valid duration in whole minutes.'],
  ['instructions',instructions,'Add instructions for the drill.']
 ];
 for(const [key,valid,message] of requiredFields){
  if(valid)continue;
  const input=form.elements[key];
  input.setCustomValidity(message);
  input.reportValidity();
  input.setCustomValidity('');
  return false;
 }
 const previous=page==='edit-drill'?get():null;
 const focus=registerTrainingFocus(requestedFocus);
 const drill={id:previous?.id??uid(),kind:'drill',name,focus,duration,instructions,equipment:fields.get('equipment').trim()};
 data.customDrills=previous?data.customDrills.map(item=>item.id===drill.id?drill:item):[drill,...data.customDrills];
 if(libraryFocuses.drills.size)libraryFocuses.drills.add(focusKey(focus));
 selected=drill.id;
 save();
 page='detail';
 notice='Drill saved.';
 return true;
}
function saveAccountSettings(form,fields){
 const settings=data.settings;
 let message;
 switch(form.id){
 case 'profile-form':
  data.name=fields.get('name').trim();
  settings.position=fields.get('position');
  document.querySelector('.avatar').textContent=avatarInitials();
  message='Profile saved.';
  break;
 case 'training-settings-form': {
  const goal=Number(fields.get('weeklyGoal'));
  if(!Number.isSafeInteger(goal)||goal<1){
   const input=form.elements.weeklyGoal;
   input.setCustomValidity('Enter a whole number of sessions.');
   input.reportValidity();
   input.setCustomValidity('');
   return;
  }
  settings.weeklyGoal=goal;
  settings.skillLevel=fields.get('skillLevel');
  settings.trainingFocus=fields.get('trainingFocus');
  settings.workoutLength=Number(fields.get('workoutLength'));
  message='Training preferences saved.';
  break;
 }
 case 'timer-settings-form':
  settings.fullscreenTimer=fields.has('fullscreenTimer');
  settings.timerSound=fields.has('timerSound');
  message='Timer settings saved.';
  break;
 default:return;
 }
 save();
 form.querySelector('.settings-saved').textContent=message;
}
app.addEventListener('input',e=>{
 const status=e.target.closest('form.settings-card')?.querySelector('.settings-saved');
 if(status)status.textContent='';
});
app.addEventListener('submit',e=>{
 e.preventDefault();
 const picker=e.target.querySelector('#focus-picker');
 if(picker)addCustomFocus(picker);
 const fields=new FormData(e.target);
 let completedPlan=null,reachedWeeklyGoal=false;
 if(e.target.id==='plan-form'){
  const plan=readWorkoutPlan(fields);
  if(!plan.name){e.target.elements.name.focus();return;}
  if(!drills(plan).length){
   const drillPicker=e.target.querySelector('#workout-drill-picker');
   drillPicker.open=true;
   drillPicker.querySelector('#workout-drill-error').hidden=false;
   drillPicker.querySelector('summary').focus();
   return;
  }
  draft=plan;page='review';
 }else if(e.target.id==='drill-form'){
  if(!saveCustomDrill(e.target,fields))return;
 }else if(e.target.id==='result-form'){
  if(!data.active)return;
  const goal=data.settings.weeklyGoal;
  const alreadyReachedGoal=weekly().length>=goal;
  completedPlan=data.active.plan;
  const completedAt=Date.now();
  const completedTestPlan=experimentVersion&&completedPlan.createdInVersion===experimentVersion&&
   !data.history.some(session=>session.plan.id===completedPlan.id);
  data.history.unshift({plan:completedPlan,at:completedAt,difficulty:fields.get('difficulty'),notes:fields.get('notes').trim()});
  data.active=null;save();notice='Session logged.';page='progress';
  if(completedTestPlan)trackWorkoutCompletion(completedPlan,completedAt);
  reachedWeeklyGoal=!alreadyReachedGoal&&weekly().length>=goal;
 }else{
  saveAccountSettings(e.target,fields);
  return;
 }
 render(true);
 if(completedPlan)showTrainingCompletion(completedPlan,reachedWeeklyGoal);
});
setInterval(()=>{const a=data.active;if(page!=='session'||!a?.until)return;const remaining=seconds(a);if(remaining){
 document.querySelector('#clock').textContent=time(remaining);
 if(fullscreenTimer.open)document.querySelector('#fullscreen-clock').textContent=time(remaining);
 }else{
 const focusedControl=fullscreenTimer.open&&document.activeElement?.closest('#fullscreen-controls');
 pause();updateTimer();playTimerSound();
 if(focusedControl)document.querySelector('#fullscreen-controls button').focus({preventScroll:true});
 }},250);
addEventListener('pagehide',pause);
addEventListener('pageshow',e=>{if(e.persisted&&page==='session')updateTimer();});
render();
