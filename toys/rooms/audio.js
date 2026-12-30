'use strict';
(()=>{
 const button=document.getElementById('sound'),status=document.getElementById('status'),Ctx=window.AudioContext||window.webkitAudioContext;
 let ctx,master,bed,filter,wet,delay,feedback,dry,localFilter,localPan,localLevel,localVoice=null,nextLocal=0,proximity=0,bearing=0,occluded=0,blackout=false,flooded=false,rare=0,materialProfile=0,reverseBuffers=[],room=0,area=0,space=.3,motion=0,colour=0,bias=.5,tail=0,enabled=false,ready=false,generation=0,clock=null,next=0,buffers=[],voices=new Set();
 const rand=(a,b)=>a+(b-a)*Math.random(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 button.disabled=!Ctx;
 function setup(){
  if(ctx)return;ctx=new Ctx();master=ctx.createGain();master.gain.value=0;bed=ctx.createGain();bed.gain.value=.72;
  const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=47;hp.Q.value=.65;
  filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1100;filter.Q.value=.52;
  bed.connect(hp);hp.connect(filter);
  dry=ctx.createGain();dry.gain.value=.47;filter.connect(dry);dry.connect(master);
  const convolver=ctx.createConvolver(),len=Math.floor(ctx.sampleRate*5.8),ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let q=0;for(let i=0;i<len;i++){const t=i/ctx.sampleRate;q=.68*q+.32*(Math.random()*2-1);d[i]=q*Math.min(1,t/.08)*Math.exp(-t/1.15)}}
  convolver.buffer=ir;wet=ctx.createGain();wet.gain.value=.7;filter.connect(convolver);convolver.connect(wet);wet.connect(master);
  // An irregular, distant reflection, never a rhythmic delay.
  delay=ctx.createDelay(1.5);delay.delayTime.value=.61;feedback=ctx.createGain();feedback.gain.value=.22;
  const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=490;
  filter.connect(delay);delay.connect(soft);soft.connect(feedback);feedback.connect(delay);soft.connect(wet);
  // A separate, quiet point-source voice uses the very same two original excerpts.
  localFilter=ctx.createBiquadFilter();localFilter.type='lowpass';localFilter.frequency.value=500;localFilter.Q.value=.55;
  localPan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();localLevel=ctx.createGain();localLevel.gain.value=0;
  localFilter.connect(localPan);localPan.connect(localLevel);localLevel.connect(master);
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-18;limiter.knee.value=18;limiter.ratio.value=3;master.connect(limiter);limiter.connect(ctx.destination);
 }
 async function load(){if(buffers.length)return;buffers=await Promise.all(['room-a','room-b'].map(async name=>{const r=await fetch(new URL('audio/'+name+'.mp3',document.baseURI));if(!r.ok)throw Error('Missing room audio');return await ctx.decodeAudioData(await r.arrayBuffer())}))}
 function reversed(i){
  if(reverseBuffers[i])return reverseBuffers[i];
  const b=buffers[i],other=ctx.createBuffer(b.numberOfChannels,b.length,b.sampleRate);
  for(let c=0;c<b.numberOfChannels;c++){const from=b.getChannelData(c),to=other.getChannelData(c);for(let j=0;j<from.length;j++)to[j]=from[from.length-1-j]}
  reverseBuffers[i]=other;return other;
 }
 // The same two user-supplied excerpts are the only sound source. Each
 // material transforms them into its own sonic space, without abrupt cues.
 // bias, playback ratio, reversed probability, filter, wet, dry, feedback, spacing
 const depths=[
  [.50,1,0,0,0,.47,.22,4.85],
  [.10,1.42,.10,520,.04,.48,.15,4.4],
  [.90,.72,.55,-340,.25,.30,.28,4.9],
  [.28,1.00,.85,-90,.22,.25,.32,4.5],
  [.78,.56,.28,-470,.14,.34,.36,5.2],
  [.16,1.78,.55,720,.18,.30,.25,4.3],
  [.67,.83,.95,-210,.28,.19,.40,5.0],
  [.42,1.5,.65,430,.14,.33,.29,4.7]
 ];
 const depth=()=>depths[materialProfile]||depths[0];
 function ramp(value,seconds){const t=ctx.currentTime,p=master.gain;try{p.cancelAndHoldAtTime(t)}catch{const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t)}p.linearRampToValueAtTime(value,t+seconds)}
 // The room tone is made entirely from two softened fragments of Dom's 0386.
 // Long, overlapping windows and independent playback positions avoid a loop seam.
 function layer(at){
  const p=depth(),i=Math.random()<bias?0:1;
  const rev=room>0&&Math.random()<p[2],b=rev?reversed(i):buffers[i],src=ctx.createBufferSource(),gain=ctx.createGain();
  const chosenDuration=room===0?rand(10,14):rand(11,15);
  // Occasional octave shadows make deep spaces sound unnaturally distant.
  const octave=room>=5&&Math.random()<.23?.5:1;
  const pitch=rand(.92,1.035)*p[1]*octave,dur=Math.min(chosenDuration,(b.duration-.3)/pitch),start=rand(0,Math.max(.05,b.duration-dur*pitch-.2)),vol=rand(.22,.32)*(room===0?1:.94);
  src.buffer=b;src.playbackRate.value=pitch;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(vol,at+3.8);gain.gain.setValueAtTime(vol,at+dur-3.9);gain.gain.linearRampToValueAtTime(0,at+dur);
  src.connect(gain);gain.connect(bed);
  voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect()};
  src.start(at,start);src.stop(at+Math.min(dur,(b.duration-start)/pitch)+.01);
 }
 // The original texture stays the same; spaces colour the mix rather than
 // introducing new music. Entries remain exactly as before. The annexes lean
 // into different source fragments, and the hall opens out into longer tails.
 const profiles=[
  [.50,0,0],[.58,70,.035],[.78,-150,.075],[.24,140,-.045],
  [.38,-85,.07],[.68,40,.025]
 ];
 function evolve(){
  const p=profiles[area]||profiles[0],d=depth();
  const variation=room===0?0:Math.sin(room*2.399+area*.65);
  const targetBias=clamp(d[0]+(p[0]-.5)*.75+variation*.10,.04,.96);
  bias+=(targetBias-bias)*.095;
  colour+=(p[1]*(room===0?1:1.8)+d[3]+variation*115-colour)*.07;
  tail+=(p[2]+d[4]+variation*.035-tail)*.07;
 }
 function localLayer(at){
  const i=Math.random()<.65?0:1,b=room>=3&&Math.random()<.6?reversed(i):buffers[i],src=ctx.createBufferSource(),gain=ctx.createGain();
  const pitch=rand(.53,.88)*(rare===1?1.3:1),dur=Math.min(rand(10,16),(b.duration-.25)/pitch);
  if(dur<1)return;const offset=rand(0,Math.max(0,b.duration-dur*pitch-.1)),attack=Math.min(3.4,dur*.36),release=Math.min(4.2,dur*.4);
  src.buffer=b;src.playbackRate.value=pitch;
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.30,at+attack);gain.gain.setValueAtTime(.30,at+dur-release);gain.gain.linearRampToValueAtTime(0,at+dur);
  src.connect(gain);gain.connect(localFilter);localVoice=src;
  src.onended=()=>{if(localVoice===src)localVoice=null;src.disconnect();gain.disconnect()};
  src.start(at,offset);src.stop(at+dur+.005);
 }
 function schedule(){
  if(!enabled||!ready||ctx.state!=='running')return;
  const now=ctx.currentTime;evolve();
  if(next<now-.2)next=now+.02;
  while(next<now+3.4&&voices.size<6){layer(Math.max(now+.02,next));next+=room===0?rand(4.2,5.5):depth()[7]*rand(.88,1.12)}
  filter.frequency.setTargetAtTime(clamp(720+space*900+motion*110+colour,280,2750),now,2.4);
  wet.gain.setTargetAtTime(clamp(.45+space*.43+tail+(rare===1?.12:flooded?.08:0),.28,1.12),now,2.5);
  dry.gain.setTargetAtTime(depth()[5],now,3.0);feedback.gain.setTargetAtTime(depth()[6],now,3.0);
  bed.gain.setTargetAtTime((.50+space*.18+motion*.05)*(blackout?.67:1),now,1.7);
  delay.delayTime.setTargetAtTime(.43+space*.28+(flooded?.08:0),now,1.5);
  localFilter.frequency.setTargetAtTime(clamp(1200-occluded*900,260,1400),now,1.0);
  if(localPan.pan)localPan.pan.setTargetAtTime(bearing*.85,now,.35);
  localLevel.gain.setTargetAtTime(proximity*(blackout?.78:.39)*(1-occluded*.40),now,1.4);
  if(room>0&&proximity>.06&&!localVoice&&now>=nextLocal){localLayer(now+.06);nextLocal=now+rand(blackout?11:19,blackout?17:31)}

 }
 function update(on,msg){enabled=on;button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Fade sound out':'Enable sound');button.title=on?'Fade sound out':'Enable sound';status.textContent=msg}
 button.addEventListener('click',async()=>{
  if(enabled){const token=++generation;update(false,'Sound fading out');ready=false;clearInterval(clock);ramp(0,2);setTimeout(()=>{if(token===generation&&!enabled){for(const s of voices){try{s.stop()}catch{}}if(localVoice){try{localVoice.stop()}catch{}localVoice=null}ctx.suspend().catch(()=>{})}},2150);return}
  const token=++generation;try{setup();if('audioSession' in navigator){try{navigator.audioSession.type='ambient'}catch{}}const resume=ctx.resume();update(true,'Loading room tone');await resume;await load();if(token!==generation||!enabled)return;
   ready=true;next=ctx.currentTime+.03;nextLocal=ctx.currentTime+.8;schedule();clearInterval(clock);clock=setInterval(schedule,220);ramp(.82,2.2);update(true,'Sound enabled');
  }catch(e){if(token===generation){ready=false;update(false,'Sound unavailable');console.warn('Room tone:',e)}}
 });
 window.roomSound=(r,s,m,a=0,p=0,pan=0,occ=0,dark=false,water=false,special=0,mat=r===0?0:1+((r-1)%7))=>{if(r!==room&&ctx&&ready){next=Math.min(next,ctx.currentTime+.25);nextLocal=ctx.currentTime+.8;/* let old grains finish under the new room */}room=r;area=a;space=clamp(s,0,1);motion=clamp(m,0,1);proximity=clamp(p,0,1);bearing=clamp(pan,-1,1);occluded=clamp(occ,0,1);blackout=dark;flooded=water;rare=special;materialProfile=clamp(mat|0,0,7)};
 document.addEventListener('visibilitychange',()=>{if(enabled&&ready&&ctx&&!document.hidden)ctx.resume().then(schedule).catch(()=>{})});
})();
