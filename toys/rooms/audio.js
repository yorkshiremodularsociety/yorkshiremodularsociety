'use strict';
(()=>{
 const button=document.getElementById('sound'),status=document.getElementById('status'),Ctx=window.AudioContext||window.webkitAudioContext;
 let ctx,master,bed,filter,wet,delay,feedback,room=0,area=0,space=.3,motion=0,colour=0,bias=.5,tail=0,enabled=false,ready=false,generation=0,clock=null,next=0,buffers=[],voices=new Set();
 const rand=(a,b)=>a+(b-a)*Math.random(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 button.disabled=!Ctx;
 function setup(){
  if(ctx)return;ctx=new Ctx();master=ctx.createGain();master.gain.value=0;bed=ctx.createGain();bed.gain.value=.72;
  const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=47;hp.Q.value=.65;
  filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1100;filter.Q.value=.52;
  bed.connect(hp);hp.connect(filter);
  const dry=ctx.createGain();dry.gain.value=.47;filter.connect(dry);dry.connect(master);
  const convolver=ctx.createConvolver(),len=Math.floor(ctx.sampleRate*5.8),ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let q=0;for(let i=0;i<len;i++){const t=i/ctx.sampleRate;q=.68*q+.32*(Math.random()*2-1);d[i]=q*Math.min(1,t/.08)*Math.exp(-t/1.15)}}
  convolver.buffer=ir;wet=ctx.createGain();wet.gain.value=.7;filter.connect(convolver);convolver.connect(wet);wet.connect(master);
  // An irregular, distant reflection, never a rhythmic delay.
  delay=ctx.createDelay(1.5);delay.delayTime.value=.61;feedback=ctx.createGain();feedback.gain.value=.22;
  const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=490;
  filter.connect(delay);delay.connect(soft);soft.connect(feedback);feedback.connect(delay);soft.connect(wet);
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-18;limiter.knee.value=18;limiter.ratio.value=3;master.connect(limiter);limiter.connect(ctx.destination);
 }
 async function load(){if(buffers.length)return;buffers=await Promise.all(['room-a','room-b'].map(async name=>{const r=await fetch(new URL('audio/'+name+'.mp3',document.baseURI));if(!r.ok)throw Error('Missing room audio');return await ctx.decodeAudioData(await r.arrayBuffer())}))}
 function ramp(value,seconds){const t=ctx.currentTime,p=master.gain;try{p.cancelAndHoldAtTime(t)}catch{const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t)}p.linearRampToValueAtTime(value,t+seconds)}
 // The room tone is made entirely from two softened fragments of Dom's 0386.
 // Long, overlapping windows and independent playback positions avoid a loop seam.
 function layer(at){
  const b=buffers[Math.random()<bias?0:1],src=ctx.createBufferSource(),gain=ctx.createGain();
  const dur=rand(10,14),pitch=rand(.92,1.035),start=rand(0,Math.max(.05,b.duration-dur*pitch-.2)),vol=rand(.22,.32);
  src.buffer=b;src.playbackRate.value=pitch;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(vol,at+3.8);gain.gain.setValueAtTime(vol,at+dur-3.9);gain.gain.linearRampToValueAtTime(0,at+dur);
  src.connect(gain);gain.connect(bed);
  voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect()};
  src.start(at,start);src.stop(at+dur+.01);
 }
 // The original texture stays the same; spaces colour the mix rather than
 // introducing new music. Entries remain exactly as before. The annexes lean
 // into different source fragments, and the hall opens out into longer tails.
 const profiles=[
  [.50,0,0],[.58,70,.035],[.78,-150,.075],[.24,140,-.045],
  [.38,-85,.07],[.68,40,.025]
 ];
 function evolve(){
  const p=profiles[area]||profiles[0];
  const variation=room===0?0:Math.sin(room*2.399+area*.65);
  const targetBias=clamp(p[0]+variation*.18,.13,.87);
  bias+=(targetBias-bias)*.055;
  colour+=(p[1]+variation*95-colour)*.045;
  tail+=(p[2]+variation*.035-tail)*.045;
 }
 function schedule(){
  if(!enabled||!ready||ctx.state!=='running')return;
  const now=ctx.currentTime;evolve();
  if(next<now-.2)next=now+.02;
  while(next<now+3.4&&voices.size<6){layer(Math.max(now+.02,next));next+=rand(4.2,5.5)}
  filter.frequency.setTargetAtTime(720+space*900+motion*110+colour,now,2.4);
  wet.gain.setTargetAtTime(clamp(.45+space*.43+tail,.28,.97),now,2.5);
  bed.gain.setTargetAtTime(.50+space*.18+motion*.05,now,1.7);
  delay.delayTime.setTargetAtTime(.43+space*.28,now,1.5);
 }
 function update(on,msg){enabled=on;button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Fade sound out':'Enable sound');button.title=on?'Fade sound out':'Enable sound';status.textContent=msg}
 button.addEventListener('click',async()=>{
  if(enabled){const token=++generation;update(false,'Sound fading out');ready=false;clearInterval(clock);ramp(0,2);setTimeout(()=>{if(token===generation&&!enabled){for(const s of voices){try{s.stop()}catch{}}ctx.suspend().catch(()=>{})}},2150);return}
  const token=++generation;try{setup();if('audioSession' in navigator){try{navigator.audioSession.type='ambient'}catch{}}const resume=ctx.resume();update(true,'Loading room tone');await resume;await load();if(token!==generation||!enabled)return;
   ready=true;next=ctx.currentTime+.03;schedule();clearInterval(clock);clock=setInterval(schedule,220);ramp(.82,2.2);update(true,'Sound enabled');
  }catch(e){if(token===generation){ready=false;update(false,'Sound unavailable');console.warn('Room tone:',e)}}
 });
 window.roomSound=(r,s,m,a=0)=>{room=r;area=a;space=clamp(s,0,1);motion=clamp(m,0,1)};
 document.addEventListener('visibilitychange',()=>{if(enabled&&ready&&ctx&&!document.hidden)ctx.resume().then(schedule).catch(()=>{})});
})();
