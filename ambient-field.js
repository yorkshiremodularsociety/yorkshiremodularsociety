/* YMS ambient field — passive, reusable background. */
(() => {
  'use strict';
  const root = document.querySelector('[data-yms-field]');
  if (!root) return;
  const startHue = Number(root.dataset.hue || 225);
  const seed = Number(root.dataset.seed || 19);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Only touch-first devices use the lower render budget; desktop stays identical.
  const mobile = window.matchMedia('(hover: none) and (pointer: coarse)');
  const renderLimit = () => mobile.matches ? 520 : 950;
  const frameInterval = () => mobile.matches ? 66 : 48;
  const style = document.createElement('style');
  style.textContent = `
  [data-yms-field]{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:0;background:#04050a;isolation:isolate}
  [data-yms-field] canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 2.2s}
  [data-yms-field] .yms-fallback{position:absolute;inset:-22%;background:radial-gradient(ellipse at 27% 40%,hsl(var(--yms-hue) 50% 15% / .75),transparent 64%),radial-gradient(ellipse at 73% 68%,hsl(calc(var(--yms-hue) + 85) 45% 12% / .75),transparent 60%),radial-gradient(ellipse at 52% 22%,hsl(calc(var(--yms-hue) + 155) 38% 12% / .5),transparent 57%);opacity:.82;filter:blur(36px);animation:yms-breathe 46s ease-in-out infinite alternate,yms-spectrum 190s linear infinite;mix-blend-mode:screen}
  [data-yms-field].yms-ready canvas{opacity:1}
  [data-yms-field].yms-ready .yms-fallback{opacity:.44}
  @keyframes yms-breathe{from{transform:translate(-4%,-3%) rotate(-6deg) scale(1.06)}to{transform:translate(5%,4%) rotate(8deg) scale(1.18)}}
  @keyframes yms-spectrum{from{filter:blur(36px) hue-rotate(0deg)}to{filter:blur(36px) hue-rotate(360deg)}}
  @media(prefers-reduced-motion:reduce){[data-yms-field] canvas{transition:none}[data-yms-field] .yms-fallback{animation:none}}
  `;
  document.head.appendChild(style);
  root.style.setProperty('--yms-hue', String(startHue));
  const canvas=document.createElement('canvas'), fallback=document.createElement('div');
  fallback.className='yms-fallback';root.append(canvas,fallback);
  const vert='attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}';
  let frag=`precision highp float;
uniform vec2 res, touch;uniform float t,seed,hue,contour;uniform vec3 band;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float x=0.;float a=.52;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){x+=a*noise(p);p=m*p*2.04+vec2(2.7,5.1);a*=.51;}return x;}
vec3 palette(float a){return .54+.43*cos(6.283185*(a+vec3(.0,.3333,.6667)));}
void main(){vec2 uv=gl_FragCoord.xy/res;vec2 p=(gl_FragCoord.xy-res*.5)/min(res.x,res.y);float slow=t*.046;vec2 shift=(touch-.5)*.64;vec2 q=p*1.70+shift+vec2(seed*.03+contour,seed*.014-contour*.48);vec2 w=vec2(fbm(q+vec2(slow,.1)),fbm(q+vec2(4.2,-slow)));vec2 warp=q+(w-.5)*(1.7+band.x*.55);float n=fbm(warp+vec2(.1,slow*.44));float fine=fbm(warp*3.5+vec2(slow*.45,1.7));float vein=pow(1.-abs(2.*n-1.),5.);float cloud=smoothstep(.25,.83,n+.14*fine);float mass=smoothstep(.08,.94,cloud+.12*band.x);float light=mass*.155+vein*.035;vec3 c=palette(hue+n*.27+fine*.16);c=mix(c,vec3(.56,.63,.69),.12+band.z*.19);float halo=exp(-dot(p-shift*.18,p-shift*.18)*.95);vec3 base=vec3(.014,.017,.027);vec3 col=base+c*light*(.35+.65*halo);float filaments=smoothstep(.72,.89,fine)*(.012+band.z*.05);col+=c*filaments*halo;float vignette=1.-.52*smoothstep(.35,1.2,length(p));col*=vignette;float grain=hash(gl_FragCoord.xy+vec2(seed,2.))-.5;col+=grain*.008;gl_FragColor=vec4(max(col,vec3(0.)),1.);}`;
  // Windows Chromium testing showed straight-line artefacts with the sine-based hash.
  // Keep the original field unchanged on Apple devices and other platforms.
  const windows = navigator.userAgentData?.platform === 'Windows' ||
    /^Win/i.test(navigator.platform || '') || /\bWindows\b/i.test(navigator.userAgent || '');
  if(windows) frag=frag.replace('return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);','vec3 h=fract(vec3(p.xyx)*.1031);h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);');
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl)return;
  let program,loc={},last=0,frameId=0,elapsed=0,lastTick=0;
  function compile(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
  function init(){
    if(!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision)throw Error('No high precision shader');
    program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vert));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    for(const name of ['res','touch','t','seed','hue','band','contour'])loc[name]=gl.getUniformLocation(program,name);
    resize();root.classList.add('yms-ready');
  }
  function resize(){const w=root.clientWidth,h=root.clientHeight,cap=Math.min(1,renderLimit()/Math.max(w,h));canvas.width=Math.max(2,Math.round(w*cap));canvas.height=Math.max(2,Math.round(h*cap));gl.viewport(0,0,canvas.width,canvas.height);}
  function draw(ms){
    if(!program||gl.isContextLost()||document.hidden)return;
    if(lastTick&&!reduce.matches)elapsed+=Math.min((ms-lastTick)/1000,.15);lastTick=ms;
    if(ms-last>=frameInterval()||reduce.matches){last=ms;const hue=(startHue/360+elapsed/190)%1;gl.uniform2f(loc.res,canvas.width,canvas.height);gl.uniform2f(loc.touch,.5,.5);gl.uniform1f(loc.t,reduce.matches?0:elapsed);gl.uniform1f(loc.seed,seed);gl.uniform1f(loc.hue,reduce.matches?startHue/360:hue);gl.uniform1f(loc.contour,0);gl.uniform3f(loc.band,0,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    if(!reduce.matches)frameId=requestAnimationFrame(draw);
  }
  function start(){cancelAnimationFrame(frameId);lastTick=0;last=0;if(!document.hidden)frameId=requestAnimationFrame(draw);}
  try{init();start();}catch(e){root.classList.remove('yms-ready');return;}
  window.addEventListener('resize',()=>{if(!gl.isContextLost()){resize();start();}});
  document.addEventListener('visibilitychange',start);
  if(reduce.addEventListener)reduce.addEventListener('change',start);
  if(mobile.addEventListener)mobile.addEventListener('change',()=>{if(!gl.isContextLost()){resize();start();}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frameId);root.classList.remove('yms-ready');});
  canvas.addEventListener('webglcontextrestored',()=>{try{init();start()}catch(e){root.classList.remove('yms-ready');}});
})();
