const $ = s => document.querySelector(s)
const paths = {
 pad:'M8 6h8q4 0 5 5l1 7q-1 4-6-2H8q-5 6-6 2l1-7q1-5 5-5 M6 11h5m-2.5-2.5v5M15 12h.2M18 10h.2',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 info:'M12 3a9 9 0 1 0 .01 0M12 11v5m0-9v.4',
 help:'M12 3a9 9 0 1 0 .01 0M9 10a3 3 0 1 1 4 3l-1 1m0 3v.1',
 trophy:'M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
 menu:'M3 6h18M3 12h18M3 18h18',
 spark:'M9 5Q9 13 1 14Q9 15 9 23Q10 15 17 14Q10 13 9 5M19 1v8m-4-4h8',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 undo:'M9 4 3 10l6 6M4 10h10q7 0 7 9',
 reset:'M4 4v6h6M4 10a8.3 8.3 0 1 1 .6 6',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 arrow:'M3 12h17m-7-7 7 7-7 7',
 mouse:'M5 10a7 7 0 0 1 14 0v5a7 7 0 0 1-14 0zM12 7v4',
 check:'M4 12l5 5L21 5'
}
const icon = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon))
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)}
let best={},sound=true,audio
try {best=JSON.parse(localStorage.betScores||'{}');sound=localStorage.betSound!=='false'} catch {}
function save(){
 try {localStorage.betScores=JSON.stringify(best);localStorage.betSound=sound} catch {}
}
function tone(hz){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=hz
 gain.gain.value=.075
 gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.28)
 osc.connect(gain).connect(audio.destination)
 osc.start();osc.stop(audio.currentTime+.3)
}
function update(){
 $('#score').textContent=Object.keys(best).length+' / 9'
 $('#sound').innerHTML=icon(sound?'sound':'mute')
 $('#sound').ariaLabel=$('#sound').title=sound?'Mute sound':'Enable sound'
}
$('#sound').onclick=()=>{sound=!sound;save();update();tone(630)}
update()
if($('canvas'))studio()
function studio(){
 // Each pair encodes column and row along the solved route.
 const levels=[
 ['First Light','03 23 21 61 63 83',[3]],
 ['High Pass','01 31 33 53 51 81',[1,3]],
 ['Switchback','04 14 11 41 43 73 70 80',[0,2,4]],
 ['Warm Front','02 52 50 20 24 74 71 81',[1,3,5]],
 ['Cinder Path','03 63 61 31 34 74 72 82',[0,2,3,5]],
 ['Sunset Loop','01 41 44 14 12 62 60 70 73 83',[1,2,4,6]],
 ['Cold Snap','04 54 51 11 13 73 70 30 32 82',[0,2,4,5,7]],
 ['Icefall','02 62 64 24 21 71 73 43 40 80',[0,1,2,4,6,7]],
 ['Polar Star','03 73 70 20 24 64 61 11 12 82',[0,1,2,3,4,6,7]]]
 const packs=['Moonlit Valley','Ember Ridge','Frost Hollow'], art=['valley','ridge','hollow']
 const canvas=$('canvas'),ctx=canvas.getContext('2d'),panel=$('#panel')
 let id,route,mirrors,history,hint,won,vertical
 const num=i=>String(i+1).padStart(2,'0')
 function gallery(){
  const all=document.body.classList.contains('play')
  $('#gallery').innerHTML=(all?levels:packs).map((_,i)=>{
   const p=all?Math.floor(i/3):i,l=all?i:i*3
   const total=Object.keys(best).filter(k=>Math.floor(k/3)===p).length
   return '<button data-level="'+l+'" style="--art:url('+locationArt(p)+')"><span class="scene"><small>'+(['Easy','Medium','Hard'][p])+'</small></span><span class="caption"><strong>'+(all?num(l)+' · '+levels[l][0]:packs[p])+'</strong><span>'+(all?(best[l]?'Best · '+best[l]+' moves':'Unsolved'):total+' / 3 cleared')+'</span>'+icon(best[l]&&all?'check':'arrow')+'</span></button>'
  }).join('')
 }
 const locationArt=p=>new URL('./_assets/'+art[p]+'.svg',document.baseURI).href
 function start(l){
  id=l;history=[];hint=-1;won=false
  const [name,points,wrong]=levels[l]
  route=points.split(' ').map(s=>[+s[0],+s[1]])
  mirrors=route.slice(1,-1).map(([x,y],i)=>{
   const [a,b]=route[i],[c,d]=route[i+2]
   return {x,y,down:(c-a)*(d-b)>0,wrong:wrong.includes(i)}
  })
  $('#level').textContent='Level '+num(l)
  $('#name').textContent=name
  $('.field').style.backgroundImage='url('+locationArt(Math.floor(l/3))+')'
  document.querySelectorAll('[data-pack]').forEach((b,i)=>b.setAttribute('aria-pressed',Math.floor(l/3)===i))
  $('#spots').innerHTML=mirrors.map((_,i)=>'<button data-m="'+i+'"></button>').join('')
  $('#win').hidden=true
  draw()
 }
 function draw(){
  vertical=canvas.clientWidth<canvas.clientHeight
  const W=vertical?500:1160,H=vertical?690:470
  canvas.width=W*2;canvas.height=H*2
  ctx.scale(2,2)
  const step=vertical?75:94
  const pos=(x,y)=>vertical?[250+(y-2)*step,345+(x-4)*step]:[580+(x-4)*step,235+(y-2)*step]
  function line(points,color,width,glow=0){
   ctx.beginPath();points.forEach(p=>ctx.lineTo(...p))
   ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=width;ctx.shadowColor=color;ctx.shadowBlur=glow*2;ctx.stroke();ctx.shadowBlur=0
  }
  function poly(points,color){
   ctx.beginPath();points.forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
  function disc(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
  function halo(color){
   const g=ctx.createRadialGradient(0,0,2,0,0,66);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(0,0,66,g)
  }
  ctx.fillStyle='#08083430';ctx.fillRect(0,0,W,H)
  for(let x=0;x<9;x++)for(let y=0;y<5;y++){
   let [a,b]=pos(x,y)
   disc(a,b,2,'#edeaff75')
  }
  let [x,y]=route[0],dx=1,dy=0
  const beam=[pos(x,y)],end=route.at(-1)
  for(let k=0;k<200;k++){
   x+=dx;y+=dy
   if(x===end[0]&&y===end[1]){beam.push(pos(x,y));won=true;break}
   if(x<0||x>8||y<0||y>4){beam.push(pos(x+dx*3,y+dy*3));break}
   const m=mirrors.find(v=>v.x===x&&v.y===y)
   if(m){
    beam.push(pos(x,y))
    const sign=m.down!==m.wrong?1:-1
    ;[dx,dy]=[dy*sign,dx*sign]
   }
  }
  line(beam,'#ff630057',17,24);line(beam,'#ff9b00',8,13);line(beam,'#ffdc3d',5,5);line(beam,'#fffed9',2.6)
  function mount(){
   for(const [r,c] of [[34,'#0c1026'],[31,'#7983ac'],[29,'#303859'],[24,'#101931']])poly(Array.from({length:8},(_,j)=>[Math.cos((j+.5)*Math.PI/4)*r,Math.sin((j+.5)*Math.PI/4)*r]),c)
  }
  mirrors.forEach(({x,y,down,wrong},i)=>{
   const [a,b]=pos(x,y),dir=down!==wrong,btn=$('[data-m="'+i+'"]')
   btn.style.left=a/W*100+'%';btn.style.top=b/H*100+'%'
   btn.ariaLabel='Rotate mirror '+(i+1)+', row '+((vertical?x:y)+1)+', column '+((vertical?y:x)+1)+(dir?', backslash':', slash')
   btn.classList.toggle('hint',hint===i)
   ctx.save();ctx.translate(a,b);mount()
   ctx.rotate(dir?Math.PI/4:-Math.PI/4)
   for(const [w,h,c] of [[72,18,'#090e26'],[68,14,'#5d85bc'],[66,9,'#94ecff'],[64,4,'#eaffff']]){
    ctx.fillStyle=c;ctx.fillRect(-w/2,-h/2,w,h)
   }
   for(const j of [-1,1]){ctx.fillStyle='#29375e';ctx.fillRect(j*32-4,-9,8,18);ctx.fillStyle='#abbfdf';ctx.fillRect(j*32-3,-8,6,12)}
   ctx.restore()
  })
  ctx.save();ctx.translate(...pos(...route[0]));if(vertical)ctx.rotate(Math.PI/2)
  halo('#ffaf00dc');mount()
  for(const [r,c] of [[24,'#ee8926'],[20,'#ffcf3e'],[16,'#a24e16'],[13,'#fff689'],[9,'#fff']])disc(0,0,r,c)
  line([[12,0],[34,0]],'#ffca24',7,8);line([[9,0],[36,0]],'#fff',3)
  ctx.restore()
  ctx.save();ctx.translate(...pos(...end));halo('#ff177fdc')
  for(const [w,h,c] of [[29,40,'#370e3e'],[26,37,'#ffaad6'],[23,34,'#fa338f']])poly([[0,-h],[w,0],[0,h],[-w,0]],c)
  poly([[-23,0],[0,-34],[-9,0],[0,34]],'#ff8fc3');poly([[23,0],[0,34],[9,0],[0,-34]],'#bc125e')
  poly([[0,-21],[10,0],[0,21],[-10,0]],'#ffdeef');disc(0,0,6,'white');ctx.restore()
  $('#moves').textContent=history.length;$('#undo').disabled=!history.length
  $('#tip').innerHTML=icon('mouse')+(hint>=0?'Turn the highlighted mirror.':'Click or tap a mirror to rotate it 90°')
 }
 function turn(i){
  mirrors[i].wrong=!mirrors[i].wrong;hint=-1;draw()
 }
 $('#spots').onclick=e=>{
  if(!e.target.matches('button')||won)return
  const i=+e.target.dataset.m
  history.push(i);turn(i);tone(won?880:440)
  if(won){
   best[id]=Math.min(best[id]||Infinity,history.length);save();update();gallery()
   $('#win').hidden=false
   $('#result').textContent=history.length+' move'+(history.length===1?'':'s')+' · Best '+best[id]
   $('#next').textContent=id===8?'Back to first level':'Next level →';$('#next').focus({preventScroll:true})
  }
 }
 $('#next').onclick=()=>start((id+1)%9)
 $('#reset').onclick=()=>start(id)
 $('#undo').onclick=()=>{if(history.length){won=false;$('#win').hidden=true;turn(history.pop())}}
 $('#hint').onclick=()=>{if(!won){hint=mirrors.findIndex(m=>m.wrong);draw()}}
 $('.tabs').onclick=e=>{if(e.target.matches('button'))start(+e.target.dataset.pack*3)}
 $('#gallery').onclick=e=>{
  const b=e.target.closest('button')
  if(b){start(+b.dataset.level);$('#studio').scrollIntoView()}
 }
 $('#expand').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen()
  if(!panel.classList.contains('full')&&panel.requestFullscreen){
   try {await panel.requestFullscreen();return} catch {}
  }
  panel.classList.toggle('full')
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')panel.classList.remove('full')})
 gallery();start(0);new ResizeObserver(draw).observe(canvas)
}
