'use strict';
const $=id=>document.getElementById(id);
const names={
 book:'Guest register',bell:'Brass bell',safe:'Key safe',library:'Library',suite:'Room 307',stairs:'Service stairs',
 foyer:'Reception',eye:'Lady Vesper',moon:'Lunar chart',obit:'Press cutting',case:'Suitcase',diary:'Iris’s notebook',
 warning:'Bedside radio',panel:'Fuse panel',archive:'Archive',report:'Engineer’s log',reel:'Tape reel',
 booth:'Broadcast booth',power:'Switch room',shelves:'Archive',tuner:'Studio radio'
};
const evidence={
 book:['Guest register','Iris Vale, room 307. Check-in is dated <b>tomorrow</b>. Beneath it, in my own handwriting, someone has signed me in as her replacement.','A scrap under the blotter mentions the library’s lunar chart and portrait.'],
 bell:['Brass bell','I press the bell. It rings <b>eight</b> times. Under its base is a tiny engraving of a bell and the same number, <b>8</b>.','One last ring comes from inside the wall.'],
 eye:['Lady Vesper','There is a third eye scratched into the varnish above her brow. The brass plate reads <b>EYE · 3</b>.','When I look away, the scratching starts again.'],
 moon:['Lunar chart','A log of the nights the hotel received impossible transmissions. The sixth moon is circled in red. <b>MOON · 6</b>.','The final entry lists my sister’s voice, recorded here in 1931.'],
 obit:['Press cutting · 1931','Hotel Vesper closes after its residents hear their own funerals on the wireless. The night engineer vanished trying to answer a family member.','On the back someone has drawn two sound waves, seven seconds apart.'],
 safe:['Room key','The key to <b>307</b> is still warm. A damp tag carries two words. “Second voice.”','The bedroom door is on the opposite wall from the library.'],
 case:['Iris’s suitcase','Beneath a stack of damp clothes I find a <b>staff pass</b> and a <b>ceramic fuse</b>. I take both.','The lining is wet with salt water. The coast is hundreds of miles away.'],
 diary:['Iris’s notebook','“The station is at <b>94 point something MHz</b>. I scratched the last digit into the reel in the archive. I think the hotel can hear me write.”','The pen is still moving. It writes my name.'],
 warning:['Bedside radio','“You always sing off-key in the car.” The voice sounds like Iris, but it breathes in the middle of every word. “Come downstairs. Answer as soon as you hear me.”','There is no cord.'],
 power:['Power restored','The archive lock clicks open. For one second every indicator on the panel spells out my sister’s initials.','The clock starts counting backwards.'],
 reel:['Reel 19 · master tape','Scratched into the rim is <b>tenths digit 7</b>. The tape holds one long breath. I lift it off the deck.','I need the rest of the frequency from Iris’s notebook in 307.'],
 report:['Night engineer’s log','“The hotel speaks first. It can copy a voice but cannot delay it. The trapped person arrives <b>seven seconds later</b>. Let the first call pass. Only answer the echo.”','Every other page is glued together.']
};
const saveKey='vesper-case-v1';
let state,modal=false,active=false,endingTimer,afterRead=null;
function fresh(){return {room:0,found:[],power:false,switches:[1,0,0,1],completed:false}}
function load(){
 try{
  const s=JSON.parse(localStorage.getItem(saveKey));
  if(s&&Array.isArray(s.found)&&rooms[s.room]&&Array.isArray(s.switches))return s
 }catch{}
 return null
}
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify(state))}catch{}
}
const has=k=>state.found.includes(k);
function objective(){
 let r=state.room;
 if(!has('book')&&!has('safe'))return ['Read the register at reception','Tap the diamond over the open book on the reception desk.'];
 if(!has('safe')){
  if(r===1&&(!has('moon')||!has('eye')))return ['Inspect the chart and the portrait','The lunar chart lies on the table. Look up at Lady Vesper between the shelves.'];
  if(!has('bell'))return ['Examine the bell at reception','The small brass bell sits beside the register.'];
  if(!has('moon')||!has('eye'))return ['Search the library for two symbols','From reception, face the counter and turn left. Inspect the chart and the large portrait.'];
  return ['Open the key safe at reception','Enter the numbers for Moon, Eye and Bell in that order. The journal holds all three.']
 }
 if(!has('case')||!has('diary'))return ['Search room 307 for Iris’s belongings','Find the bedroom opposite the library. Check the suitcase on the bed and the paper on the dresser.'];
 if(!state.power)return ['Restore power in the switch room','Turn around from the reception desk and use the service stairs. On the panel each switch changes its own light and its immediate neighbours. From reset, flip the two outside switches, then the two middle ones if needed.'];
 if(!has('reel')||!has('report'))return ['Find the tape and engineer’s log','Enter the archive from the switch room. The reel is on the table and the log is on the side cabinet.'];
 return ['Tune the broadcast booth radio','Go through the archive. Combine the notebook’s whole number with the decimal digit on the reel. Remember the engineer’s warning.']
}
function hud(){
 $('room').textContent=rooms[state.room];$('task').textContent=objective()[0]
}
function btn(label,fn,main=false){return '<button class="'+(main?'main':'')+'" onclick="'+fn+'">'+label+'</button>'}
function sheet(kicker,title,body,actions='',close=true){
 modal=true;clearTimeout(endingTimer);resetInput();quiet();
 $('game').inert=true;$('overlay').hidden=false;
 $('page').innerHTML=(close?'<button aria-label="Close" class="close" onclick="leave()">×</button>':'')+'<small>'+kicker+'</small><h2>'+title+'</h2>'+body+'<div class="choices">'+actions+'</div>';
 $('overlay').scrollTop=0
}
function leave(){
 if(!modal)return;
 clearTimeout(endingTimer);modal=false;$('overlay').hidden=true;$('game').inert=false;
 resetInput();if(!active)return;hud();last=performance.now();
 if(afterRead){let fn=afterRead;afterRead=null;fn()}
}
function info(title,body){sheet(rooms[state.room],title,'<p>'+body+'</p>',btn('Keep searching','leave()',true))}
function collect(key){
 let first=!has(key);
 if(first){state.found.push(key);save();sound(510,244,.36,.04)}
 let [title,text,extra]=evidence[key];
 if(key==='reel'&&has('diary'))extra='I can now reconstruct the broadcast frequency.';
 sheet(first?'Evidence added to journal':'Evidence',title,'<div class="paper">'+text+'</div><p>'+extra+'</p>',btn('Continue','leave()',true));
 if(first&&['moon','safe','diary','power','report'].includes(key))afterRead=()=>haunt(key)
}
function journal(){
 let [task,hint]=objective();
 let pages=state.found.map(k=>'<details><summary>'+evidence[k][0]+'</summary><p>'+evidence[k][1]+'</p></details>').reverse().join('');
 sheet('Field journal · '+state.found.length+' / '+Object.keys(evidence).length,'Find Iris','<p><b>'+task+'</b></p>'+
 '<details><summary>Show a hint</summary><p>'+hint+'</p></details>'+
 '<details><summary>Hotel directory</summary><p>Reception connects to the library, room 307 and service stairs. The stairs lead to the switch room, then the archive and broadcast booth.</p><p>Doors here</p><div class="choices">'+Object.keys(doors[state.room]).map(k=>btn(names[k],"guide(\'"+k+"\')")).join('')+'</div></details>'+
 pages,btn('Return to room','leave()',true))
}
function pauseGame(){
 sheet('Investigation saved','Paused','<p>Drag to look. Move with the stick or WASD. Tap a diamond to walk to an object and inspect it. Tap the book to review clues and hints.</p>',
 btn('Resume','leave()',true)+btn(muted?'Enable sound':'Mute sound','toggleSound();pauseGame()')+
 (document.fullscreenEnabled?btn('Fullscreen','expand()'):'')+'<a href="../">Arcade</a>')
}
async function expand(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
function guide(k){leave();approach(scene.spots.find(p=>p.id===k))}
function interact(k){
 if(modal)return;
 if(k in doors[state.room]){
  if(k==='suite'&&!has('safe'))return info('Room 307 is locked','The key is in the safe on the reception desk.');
  if(k==='stairs'&&!has('case'))return info('Staff only','The stairwell needs a staff pass. Iris kept one in her suitcase.');
  if(k==='archive'&&!state.power)return info('No power','The electric lock is dead. Check the fuse panel.');
  if(k==='booth'&&!has('reel'))return info('Reel missing','An empty spool on the door reads “Insert master reel.” Check the archive table.');
  enter(doors[state.room][k]);return
 }
 if(k==='safe'&&!has(k))return lock(false);
 if(k==='panel'){
  if(state.power)return collect('power');
  return panel()
 }
 if(k==='tuner')return lock(true);
 if(k in evidence)collect(k)
}
let digits,radioMode;
function lock(radio){
 radioMode=radio;digits=radio?[9,0,0]:[0,0,0];
 let controls=digits.map((d,i)=>'<div><button aria-label="Raise digit '+(i+1)+'" onclick="dial('+i+',1)">+</button><output id="digit'+i+'">'+d+'</output><button aria-label="Lower digit '+(i+1)+'" onclick="dial('+i+',-1)">−</button></div>'+(radio&&i===1?'<b>.</b>':'')).join('');
 sheet(radio?'Master reel loaded':'Reception desk',radio?'Find the signal':'Key safe',
 '<p>'+(radio?'Tune to Iris’s frequency in MHz. Check the notebook and the reel.':'Three symbols are stamped on the lock. <b>Moon · Eye · Bell</b>. The library may hold the first two.')+'</p><div class="dials">'+controls+'</div><div id="answer" role="status"></div>',
 btn(radio?'Tune in':'Unlock','checkDial()',true)+btn('Journal','journal()'))
}
function dial(i,d){
 digits[i]=(digits[i]+10+d)%10;$('digit'+i).textContent=digits[i];$('answer').textContent='';
 sound(303+digits[i]*29,176,.052,.05)
}
function checkDial(){
 if(digits.join('')!==(radioMode?'947':'638')){
  $('answer').textContent=radioMode?'Only static. Try another frequency.':'The tumblers jam. Try another sequence.';noise(.42,.1);return
 }
 if(!radioMode){collect('safe');return}
 if(!has('diary')){info('The missing page','I need Iris’s tuning notes from room 307 to calibrate the receiver.');return}
 if(!has('report')){info('An unread warning','Two voices overlap. The engineer left instructions in the archive. I should read them before I answer.');return}
 transmission(false)
}
function panel(){
 let lights=state.switches;
 if(lights.every(Boolean)){
  state.power=true;upload(interior(state.room));collect('power');return
 }
 sheet('Ceramic fuse fitted','Relay board','<p>Light all four indicators. Each switch flips its own light and its neighbours.</p><div class="dials">'+lights.map((l,i)=>'<button class="'+(l?'lit':'')+'" aria-label="Relay '+(i+1)+' '+(l?'on':'off')+'" onclick="flip('+i+')">'+(l?'ON':'–')+'</button>').join('')+'</div>',btn('Reset','flip(-1)')+btn('Step back','leave()'))
}
function flip(i){
 if(i===-1)state.switches=fresh().switches;
 else state.switches=state.switches.map((v,j)=>Math.abs(i-j)<=1?1-v:v);
 sound(120,30,.16,.14);save();panel()
}
function transmission(second){
 sound(second?442:220,second?334:98,2,.07);noise(1,.037);
 sheet('94.7 MHz · '+(second?'Second signal':'First signal'),second?'The echo':'On the air',
 '<div class="paper">'+(second?'“Remember our drive up the mountain? You sang every note wrong. I’ve been waiting for you to miss one again.”':'“I can hear you breathing. Press the button. Please. Before the other voice comes.”')+'</div><p id="delay">'+(second?'The clock is running forwards again.':'A second signal is building.')+'</p>',
 btn('Answer this voice','resolveCase('+second+')',true)+(second?'':btn('Wait for the echo','waitEcho()')),false)
}
function waitEcho(){
 $('page').querySelector('.choices').innerHTML='';let left=7;
 function tick(){
  if(left<=0){transmission(true);return}
  $('delay').textContent='Listening · '+left+' s';sound(96,38,.25,.14);left--;endingTimer=setTimeout(tick,1000)
 }tick()
}
function resolveCase(good){
 let pts=state.found.length*100+(good?1500:200);
 state.completed=good;save();
 try{localStorage.setItem('volt-best6',Math.max(pts,+localStorage.getItem('volt-best6')||0))}catch{}
 if(good)sound(240,480,3,.075);else{noise(.8,.13);sound(115,26,2,.2)}
 sheet(good?'Ending 2 / 2 · The living':'Ending 1 / 2 · The replacement',good?'Daybreak':'Room for one',
 '<p>'+(good?'The reel unwinds. A wet hand takes yours. In the morning Iris walks out of the hotel with you, humming a song you both know badly. Behind the desk, tomorrow’s page is blank.':'The voice thanks you in your own accent. You wake behind the reception desk. Iris is gone. The bell rings eight times. Someone has come to look for you.')+'</p><p>'+state.found.length+' clues · '+pts+' points</p>',
 (good?btn('New case','begin(false)',true):btn('Retry the call','transmission(false)',true))+'<a href="../">Arcade</a>',false)
}
