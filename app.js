'use strict';
const games=[
 ['Neon Rush','Racing',lime,'Swipe or tap left and right to switch lanes. Cross blue boost pads to smash through traffic. Finish 5 km before time runs out.'],
 ['Nova Wing','Space shooter',ice,'Drag anywhere to steer. Your ship fires automatically. Collect glowing upgrades and dodge incoming fire. Defeat the cruiser in wave five.'],
 ['Red Ronin','Runner','#ff856a','Tap to jump and tap again in the air to double jump. Clear rooftops and red spikes. Collect five lanterns for a shield. Reach the shrine at 1,000 m.'],
 ['Gemfall','Match 3','#67ffc4','Swipe adjacent gems or tap a pair to swap. Line up three or more to score. Four makes a blast gem. Reach the target before you run out of moves.'],
 ['Orbit Golf','Physics','#d2aaff','Drag anywhere opposite the shot and release. Follow the dotted path through planetary gravity. Land by the flag in five strokes per hole.'],
 ['Skybound','Platformer','#ffda65','Hold the arrows to run. Tap jump for a hop or hold for height. Bounce on blobs, hit sun lanterns from below and reach the portal. Keyboard players can use the arrow keys and Space.']
];
const paths={cup:'M7 4h10v6a5 5 0 0 1-10 0ZM7 6H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v5m-4 0h8',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',arrow:'M4 12h16m-7-7 7 7-7 7',
 pause:'M9 6v12m6-12v12',close:'M6 6l12 12M6 18 18 6'};
function icon(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(k==='pause'?3.5:2)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
$('#records').innerHTML=icon('cup');$('#pause').innerHTML=icon('pause');
$('#games').innerHTML=games.map(([n,g,a],i)=>'<button class="card" style="--accent:'+a+'" data-id="'+i+'"><span class="cover c'+i+'"></span><span class="genre">'+g+'</span><span class="cardTitle">'+n+'</span><span class="arrow">'+icon('arrow')+'</span></button>').join('');
const modal=$('#modal'),shade=$('#shade'),stage=$('#stage');
function controls(){
 for(let b of document.querySelectorAll('.sound')){
 b.innerHTML=icon(muted?'mute':'sound');b.ariaLabel=muted?'Enable sound':'Mute sound';
 b.onclick=()=>{muted=1-muted;put('silent',muted);unlock();chime();controls()}
 }
 for(let b of document.querySelectorAll('.expand')){
 b.hidden=!document.fullscreenEnabled;b.innerHTML=icon('expand');
 b.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{b.hidden=true}}
 }
}
controls();
const stat=(a,b)=>'<div class="stat">'+a+'<span>'+b+'</span></div>';
const scoreText=n=>n.toLocaleString('en-US');
function dialog(html){
 modal.style.setProperty('--accent',games[id][2]);
 modal.innerHTML=html;shade.hidden=false;controls();shade.scrollTop=0;
 $('#home').inert=true;stage.inert=true;
 (modal.querySelector('.primary')||modal.querySelector('button')).focus({preventScroll:true})
}
function hide(){
 shade.hidden=true;modal.innerHTML='';stage.inert=false;$('#home').inert=false
}
function home(){
 mode='home';pointer=null;game=null;hide();stage.hidden=$('#backdrop').hidden=true;
 $('#home').hidden=false;document.body.classList.remove('playing');
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
}
function settings(title){return '<div class="top"><span class="eyebrow">'+title+'</span><button class="round sound"></button><button class="round expand" aria-label="Toggle fullscreen"></button><button class="round" aria-label="Exit to arcade" onclick="home()">'+icon('close')+'</button></div>'}
function primary(text,fn){return '<button class="primary" onclick="'+fn+'"><i class="play"></i>'+text+'</button>'}
function secondary(text,fn){return '<button class="secondary" onclick="'+fn+'">'+text+'</button>'}
$('#mystery').onclick=()=>location.assign('dead-air/');
$('#records').onclick=()=>{mode='records';dialog(settings('Volt Arcade')+'<h1>Personal bests</h1>'+games.map(([name],i)=>stat(name,get('best'+i)?scoreText(get('best'+i)):'—')).join('')+stat('Dead Air',get('best6')?scoreText(get('best6')):'—')+secondary('Back to arcade','home()'))};
function intro(i){
 id=i;mode='intro';let [name,genre,color,help]=games[id],level=get('level'+id);
 dialog('<div class="banner"><div class="cover c'+id+'"></div>'+settings('')+'</div><div class="eyebrow">'+genre+'</div><h1>'+name+'</h1><p>'+help+'</p>'+
 stat('Best score',scoreText(get('best'+id)))+primary(level?'Continue · '+(id===4?'Hole ':'Level ')+(level+1):'Start game','start('+level+')')+(level?secondary('Start from the beginning','start(0)'):''))
}
for(let b of document.querySelectorAll('[data-id]'))b.onclick=()=>{unlock();intro(+b.dataset.id)};
function size(){
 if(id===5){
 const ratio=innerWidth/innerHeight;
 W=clamp(Math.round(460*ratio),400,1080);
 H=clamp(Math.round(W/ratio),460,936);
 const scale=Math.min(innerWidth/W,innerHeight/H),d=Math.min(2.5,scale*devicePixelRatio);
 stage.style.width=W*scale+'px';stage.style.height=H*scale+'px';
 canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
 game?.cancel?.();
 return
 }
 W=400;
 const w=Math.min(innerWidth,innerHeight*400/560),h=Math.min(innerHeight,w*2.34);
 stage.style.width=w+'px';stage.style.height=h+'px';
 if(!game){
 H=Math.round(h*400/w);let d=Math.min(2.5,w*devicePixelRatio/400);
 canvas.width=Math.round(400*d);canvas.height=Math.round(H*d);
 }else{let scale=Math.min(w/400,h/H);stage.style.width=400*scale+'px';stage.style.height=H*scale+'px'}
}
window.addEventListener('resize',size);
let levelNow=0,last=0;
async function start(level=0){
 if(mode==='loading')return;
 unlock();mode='loading';modal.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{await (id===5?skyArt:id?world:drive).decode()}catch{mode='error';dialog('<h1>Art unavailable</h1><p>Check your connection and reload the arcade.</p>'+secondary('Reload','location.reload()'));return}
 if(mode!=='loading')return;
 hide();$('#home').hidden=true;document.body.classList.add('playing');
 stage.hidden=$('#backdrop').hidden=false;$('#backdrop').className='cover c'+id;
 levelNow=level;game=null;size();clock=shake=beat=nextBeat=0;particles=[];labels=[];
 game=makers[id](level);resume();chime(.8)
}
let frameId;
function resume(){cancelAnimationFrame(frameId);hide();pointer=null;keys={};last=performance.now();mode='play';frameId=requestAnimationFrame(frame)}
function frame(now){
 if(mode!=='play')return;
 let dt=clamp((now-last)/1000,0,.045);last=now;clock+=dt;music();
 game.update(dt);
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.save();
 if(shake>.25){c.translate(rand(-shake,shake),rand(-shake,shake));shake*=Math.pow(.02,dt)}
 game.draw();effects(dt);c.restore();
 if(mode==='play')frameId=requestAnimationFrame(frame)
}
function pause(){
 if(mode!=='play')return;mode='pause';game.cancel?.();pointer=null;
 dialog(settings(games[id][0])+'<h1>Paused</h1><p>'+games[id][3]+'</p>'+primary('Resume','resume()')+'<div class="row">'+secondary('Restart','start(levelNow)')+secondary('Arcade','home()')+'</div>')
}
function finish(win,title,detail,next=false){
 if(mode!=='play')return;
 mode='result';let best=get('best'+id),pts=Math.round(game.score);
 put('best'+id,Math.max(best,pts));if(next)put('level'+id,Math.max(levelNow+1,get('level'+id)));
 if(win)[1,1.25,1.5,2].forEach((p,i)=>tone(p*392,p*392,.55,'triangle',.11,i*.105));else tone(290,55,.65,'triangle',.14);
 dialog(settings(games[id][0])+'<h1>'+title+'</h1><p>'+detail+'</p>'+stat('Score',scoreText(pts))+stat(pts>best?'New personal best':'Personal best',scoreText(Math.max(pts,best)))+
 primary(next?(id===4?'Next hole':'Next level'):'Play again','start(levelNow+'+(next?1:0)+')')+'<div class="row">'+(next?secondary('Retry','start(levelNow)'):'')+secondary('Arcade','home()')+'</div>')
}
$('#pause').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);
function point(e){let r=canvas.getBoundingClientRect();return {x:W*(e.clientX-r.x)/r.width,y:H*(e.clientY-r.y)/r.height}}
canvas.onpointerdown=e=>{
 if(mode!=='play')return;
 if(game.touch){
 e.preventDefault();canvas.setPointerCapture(e.pointerId);game.touch(e.pointerId,'down',point(e));return
 }
 if(pointer!==null)return;
 e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);game.down?.(point(e))
};
canvas.onpointermove=e=>{if(mode==='play'&&game.touch){game.touch(e.pointerId,'move',point(e));return}if(mode==='play'&&pointer===e.pointerId)game.move?.(point(e))};
canvas.onpointerup=e=>{if(mode==='play'&&game.touch){game.touch(e.pointerId,'up',point(e));return}if(pointer===e.pointerId){pointer=null;if(mode==='play')game.up?.(point(e))}};
canvas.onpointercancel=e=>{if(game?.touch)game.touch(e.pointerId,'up');else{pointer=null;game?.cancel?.()}};
canvas.onlostpointercapture=e=>game?.touch?.(e.pointerId,'up');
window.onkeydown=e=>{
 if(e.key==='Escape'){if(mode==='play')pause();else if(mode==='pause')resume();else home();return}
 if(mode!=='play')return;
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();
 keys[e.key]=true;if(!e.repeat){if(e.key==='p')pause();else game.key?.(e.key)}
};
window.onkeyup=e=>{keys[e.key]=false};
if(location.hash==='#skybound')intro(5);
window.addEventListener('hashchange',()=>{if(location.hash==='#skybound'&&mode==='home')intro(5)});
