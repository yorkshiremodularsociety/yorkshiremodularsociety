'use strict';
(() => {
const dialog=$('dieViewer'), canvas=$('viewerCanvas'), fallback=$('viewerFallback'), finishKeys=Object.keys(sets), shapes=[6,8,10,12,20];
let gl=null,prog=null,buffer=null,texture=null,meshCount=0,shape=6,finish=p.set,yaw=.48,pitch=.43,zoom=1,drag=null,lastTick=0,frame=0,material=null,failed=false;
let softCanvas=null,softCtx=null,softGeometry=null,softTexture=null,softFinish='';const textureCache=new Map(),rollMeshes=new Map();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>scale(a,1/Math.max(1e-8,len(a))),mean=v=>scale(v.reduce(add,[0,0,0]),1/v.length);
function faceNormal(v,f){return unit(cross(sub(v[f[1]],v[f[0]]),sub(v[f[2]],v[f[0]])))}
function orient(v,f){return dot(faceNormal(v,f),mean(f.map(i=>v[i])))>0?f:[...f].reverse()}
function hullTriangles(v){const fs=[];for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)for(let k=j+1;k<v.length;k++){const n=cross(sub(v[j],v[i]),sub(v[k],v[i]));if(len(n)<1e-6)continue;const d=v.map(x=>dot(n,sub(x,v[i])));if(d.every(x=>x>=-1e-6)||d.every(x=>x<=1e-6))fs.push(orient(v,[i,j,k]))}return fs}
function dual(v,faces){
 const fv=faces.map(f=>{f=orient(v,f);let n=faceNormal(v,f);return scale(n,1/Math.max(.0001,dot(n,v[f[0]])))});
 const ff=v.map((q,i)=>{const n=unit(q),u=unit(cross(n,Math.abs(n[2])<.9?[0,0,1]:[1,0,0])),w=cross(n,u);return faces.map((f,j)=>f.includes(i)?j:-1).filter(j=>j>=0).sort((a,b)=>Math.atan2(dot(fv[a],w),dot(fv[a],u))-Math.atan2(dot(fv[b],w),dot(fv[b],u)))});
 return [fv,ff.map(f=>orient(fv,f))];
}
function geom(s){
 if(s===6)return [[[-1,-1,-1],[-1,-1,1],[-1,1,-1],[-1,1,1],[1,-1,-1],[1,-1,1],[1,1,-1],[1,1,1]],[[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3],[0,2,3,1],[4,5,7,6]]];
 if(s===8){const v=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];return [v,hullTriangles(v)]}
 if(s===10){const v=[],fs=[[0,1,2,3,4],[9,8,7,6,5]];for(let i=0;i<5;i++)v.push([Math.cos(i*Math.PI*2/5),Math.sin(i*Math.PI*2/5),.52]);for(let i=0;i<5;i++)v.push([Math.cos((i+.5)*Math.PI*2/5),Math.sin((i+.5)*Math.PI*2/5),-.52]);for(let i=0;i<5;i++){fs.push([i,(i+1)%5,5+i],[5+i,5+(i+1)%5,(i+1)%5])}let [dv,df]=dual(v,fs);return[dv.map(v=>[v[0],v[1],v[2]*.76]),df]}
 const t=(1+Math.sqrt(5))/2, v=[];for(let a of [-1,1])for(let b of [-t,t])v.push([0,a,b],[a,b,0],[b,0,a]);let f=hullTriangles(v);return s===12?dual(v,f):[v,f];
}
const vert='attribute vec3 position, normal;attribute vec2 texCoord;uniform mat3 rotation;uniform float aspect,zoom;varying vec3 objPos,norm,pos;varying vec2 uv;void main(){objPos=position;pos=rotation*position;norm=rotation*normal;uv=texCoord;gl_Position=vec4(pos.x*3.0*zoom/aspect,pos.y*3.0*zoom,-pos.z*.72,4.2-pos.z);}';
const frag=`precision mediump float;
varying vec3 objPos,norm,pos;varying vec2 uv;uniform vec3 dark,mid,light,ink;uniform float kind,clock;uniform sampler2D decals;
float hash(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.0-2.0*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 n=normalize(norm),eye=normalize(vec3(0,0,4.2)-pos),key=normalize(vec3(-.5,.68,1.0)),rim=normalize(vec3(.65,-.31,.65));float fres=pow(1.0-max(0.0,dot(n,eye)),2.6);
float grain=noise(objPos*23.0)*.54+noise(objPos*79.0)*.22+noise(objPos*4.1)*.24;float rough=.5;vec3 base=mix(dark,mid,.36+grain*.7),glow=vec3(0);
if(kind==0.0){rough=.23;base=mix(dark,light,.37+.3*noise(objPos*vec3(3.0,95.0,15.0)));} 
if(kind==1.0){rough=.82;base=mix(dark,light,grain*.73);}
if(kind==2.0||kind==3.0||kind==7.0||kind==8.0||kind==11.0||kind==12.0||kind==13.0){rough=.16;base=mix(base,light,.24*fres+.08*noise(objPos*8.0));}
if(kind==4.0){rough=.21;vec3 aurora=.53+.40*cos(vec3(0.0,2.1,4.2)+8.0*fres+objPos.x*2.0);base=mix(base,aurora,.74);}
if(kind==5.0){rough=.34;glow=light*.09+vec3(.01,.12,.05)*fres;}
if(kind==6.0){rough=.45;base=mix(dark,mid,noise(objPos*8.0)*.8+.16);}
if(kind==8.0){base=mix(vec3(.30,.43,.61),vec3(.84,.9,.94),grain*.48+.28+fres*.25);}
if(kind==9.0){rough=.72;base=mix(dark,light,smoothstep(.30,.72,grain)*.65);}
if(kind==10.0){rough=.42;vec3 q=objPos*3.2;float vein=pow(abs(sin(q.x+noise(q*2.1)*2.0)*sin(q.y+noise(q*2.3)*2.0)*sin(q.z+noise(q*2.4)*2.0)),.32);float crack=1.0-smoothstep(.06,.2,vein);glow=vec3(1.0,.18,.015)*crack*.72;}
if(kind==11.0){float star=smoothstep(.84,.97,hash(floor(objPos*50.0)));glow+=vec3(.34,.62,1.0)*star*.32;}
if(kind==12.0){for(int i=0;i<4;i++){float f=float(i);vec3 q=vec3(sin(clock*.78+f*2.2),cos(clock*.62+f*1.9),sin(clock*.43+f*1.4))*.53;float d=length(objPos-q);glow+=vec3(.37,1.0,.19)*exp(-d*d*9.0)*.6;}}
if(kind==13.0){float liquid=smoothstep(-.25,.48,objPos.y+sin(objPos.x*5.0+clock*.53)*.19+sin(objPos.z*4.5-clock*.47)*.13);vec3 ir=.48+.42*cos(vec3(0.0,1.8,3.5)+objPos.x*2.0+clock*.38);base=mix(base,mix(vec3(.08,.34,.49),ir,.45),.46*(1.0-liquid));glow+=ir*fres*.09;}
float diffuse=max(0.0,dot(n,key));float fill=max(0.0,dot(n,rim));float spec=pow(max(0.0,dot(n,normalize(key+eye))),mix(85.0,10.0,rough));
vec3 col=base*(.32+diffuse*.83+fill*.22)+vec3(.82,.91,1.0)*spec*(1.0-rough)*.52+light*fres*.10+glow;
float mark=texture2D(decals,uv).a;col=mix(col,ink*(.42+diffuse*.57)+vec3(.02),mark*.92);
gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`;
function compile(type,source){let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
function init(){if(gl||failed)return;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)throw Error('No WebGL');prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,vert));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,frag));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);buffer=gl.createBuffer();texture=gl.createTexture();gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.clearColor(0,0,0,0);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(gl.getUniformLocation(prog,'decals'),0)}catch(e){console.warn('Viewer fallback',e);failed=true;gl=null}}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function bevelMesh(v,fs,amount=.045){
 const nv=[],newFaces=[],roleMap=[],insets=[],vertexRings=v.map(()=>[]),edges=new Map();
 for(let i=0;i<fs.length;i++){const f=fs[i],center=mean(f.map(j=>v[j])),ring=[];
  for(const j of f){let idx=nv.length;nv.push(add(scale(v[j],1-amount),scale(center,amount)));ring.push(idx);vertexRings[j].push(idx)}
  insets.push(ring);newFaces.push(ring);roleMap.push(i);
  for(let k=0;k<f.length;k++){let a=f[k],b=f[(k+1)%f.length],key=[Math.min(a,b),Math.max(a,b)].join(':');const prior=edges.get(key)||[];prior.push({a,b,ia:ring[k],ib:ring[(k+1)%ring.length]});edges.set(key,prior)}
 }
 for(const [key,pair] of edges){if(pair.length!==2)continue;let [a,b]=pair;const quad=[a.ia,a.ib,b.a===a.b?b.ia:b.ib,b.a===a.a?b.ia:b.ib];newFaces.push(quad);roleMap.push(-1)}
 for(let i=0;i<v.length;i++){const ring=vertexRings[i];if(ring.length<3)continue;let n=unit(v[i]),u=unit(cross(n,Math.abs(n[2])<.9?[0,0,1]:[1,0,0])),w=cross(n,u);ring.sort((a,b)=>Math.atan2(dot(sub(nv[a],v[i]),w),dot(sub(nv[a],v[i]),u))-Math.atan2(dot(sub(nv[b],v[i]),w),dot(sub(nv[b],v[i]),u)));newFaces.push(ring);roleMap.push(-1)}
 return [nv,newFaces.map(f=>orient(nv,f)),roleMap]
}
function setGeometry(){
 material=p.loadout.map(k=>mats[k]).find(x=>x.sides===shape)||Object.values(mats).find(x=>x.sides===shape)||mats.quartz;
 let [v,fs]=geom(shape);let radius=Math.max(...v.map(len));v=v.map(x=>scale(x,1.20/radius));fs=fs.map(f=>orient(v,f));let roleMap;[v,fs,roleMap]=bevelMesh(v,fs,shape===6?.055:.038);softGeometry=[v,fs,roleMap];
 if(!gl)return;
 const atl=document.createElement('canvas');atl.width=512;atl.height=512;let c=atl.getContext('2d'),tile=96;const data=[];
 fs.forEach((face,i)=>{
  const verts=face.map(j=>v[j]),center=mean(verts),n=faceNormal(v,face),u=unit(sub(verts[1],verts[0])),w=cross(n,u),r=Math.max(...verts.map(x=>len(sub(x,center))));
  let inr=Math.min(...verts.map((q,j)=>len(cross(sub(verts[(j+1)%verts.length],q),sub(center,q)))/len(sub(verts[(j+1)%verts.length],q))));
  let roleIx=roleMap[i],col=roleIx%5,row=Math.floor(roleIx/5),cx=col*tile+tile/2,cy=row*tile+tile/2,sz=tile*.58*inr/r;
  if(roleIx>=0){c.save();c.translate(cx,cy);c.scale(sz/32,sz/32);c.translate(-16,-16);c.strokeStyle='#fff';c.lineWidth=1.9;c.lineJoin='round';c.lineCap='round';const role=roles[material.deck[roleIx%material.deck.length]];c.stroke(new Path2D(role.path));c.restore();}
  const vertex=q=>{const d=sub(q,center),x=dot(d,u)/r*.445*tile,y=dot(d,w)/r*.445*tile;data.push(...q,...n,roleIx<0?.997:(cx+x)/atl.width,roleIx<0?.003:1-(cy-y)/atl.height)};
  for(let j=0;j<verts.length;j++){vertex(center);vertex(verts[j]);vertex(verts[(j+1)%verts.length])}
 });
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);meshCount=data.length/8;
 for(const [name,size,offset] of [['position',3,0],['normal',3,12],['texCoord',2,24]]){let loc=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,offset)}
 gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
}
function materialUniforms(){if(!gl)return;const skin=sets[finish];for(let k of ['dark','mid','light','ink'])gl.uniform3fv(gl.getUniformLocation(prog,k),rgb(skin[k]));gl.uniform1f(gl.getUniformLocation(prog,'kind'),finishKeys.indexOf(finish))}
function softInit(){
 if(softCanvas)return;
 softCanvas=document.createElement('canvas');softCanvas.setAttribute('aria-label','Rotate the 3D die');softCanvas.tabIndex=0;fallback.append(softCanvas);softCtx=softCanvas.getContext('2d');bindPointer(softCanvas);
}
function makeSoftTexture(){
 if(softFinish===finish&&softTexture)return;if(textureCache.has(finish)){softTexture=textureCache.get(finish);softFinish=finish;return}
 softFinish=finish;const c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),im=ctx.createImageData(128,128),skin=sets[finish]||dungeonSet,low=rgb(skin.dark),mid=rgb(skin.mid),hi=rgb(skin.light),seed=22+finishKeys.indexOf(finish)*131;
 const grids=[5,12,40,128].map(n=>({n,values:Array.from({length:(n+1)*(n+1)},()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296})}));
 const sample=(g,u,v)=>{const x=u*g.n,y=v*g.n,i=Math.floor(x),j=Math.floor(y),f=x-i,t=y-j,a=g.values[j*(g.n+1)+i],b=g.values[j*(g.n+1)+i+1],c=g.values[(j+1)*(g.n+1)+i],d=g.values[(j+1)*(g.n+1)+i+1];return a*(1-f)*(1-t)+b*f*(1-t)+c*(1-f)*t+d*f*t};
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){let u=x/128,v=y/128,k=(y*128+x)*4,n=sample(grids[0],u,v)*.32+sample(grids[1],u,v)*.30+sample(grids[2],u,v)*.24+sample(grids[3],u,v)*.14;let a=low.map((v,i)=>v+(mid[i]-v)*(.4+n*.78));
  if(finish==='metallic')a=a.map((v,i)=>v*.7+hi[i]*(.20+sample(grids[3],u,.45)*.11));
  if(finish==='meteorite')a=a.map(v=>v*(.55+n*.82));
  if(finish==='ember'){const r=Math.abs(Math.sin(u*22+sample(grids[1],u,v)*3)*Math.sin(v*18+sample(grids[0],v,u)*2));if(r<.07)a=[.85,.18,.02]}
  if(finish==='abyss'&&sample(grids[3],u,v)>.986)a=[.38,.60,.95];
  if(finish==='moonstone')a=a.map((v,i)=>v*.45+hi[i]*.48);
  for(let i=0;i<3;i++)im.data[k+i]=Math.min(255,Math.max(0,a[i]*255));im.data[k+3]=255
 }ctx.putImageData(im,0,0);softTexture=c;textureCache.set(finish,c)
}
function drawSoft(t){
 if(!softCanvas||!softCtx||!softGeometry)return;makeSoftTexture();let [v,fs,roleMap]=softGeometry;
 const rect=softCanvas.getBoundingClientRect(),ratio=Math.min(2,devicePixelRatio||1),W=Math.max(1,Math.round(rect.width*ratio)),H=Math.max(1,Math.round(rect.height*ratio));if(softCanvas.width!==W||softCanvas.height!==H){softCanvas.width=W;softCanvas.height=H}
 let c=softCtx;c.clearRect(0,0,W,H);let unitScale=Math.min(W,H)*1.18*zoom;
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
 const rot=q=>[cy*q[0]+sy*q[2],sx*sy*q[0]+cx*q[1]-sx*cy*q[2],-cx*sy*q[0]+sx*q[1]+cx*cy*q[2]];
 const project=q=>[W/2+unitScale*q[0]/(4.2-q[2]),H/2-unitScale*q[1]/(4.2-q[2])];
 let rv=v.map(rot),skin=sets[finish]||dungeonSet,key=unit([-.5,.68,1]),rim=unit([.65,-.31,.65]);
 // A tiny suspended shadow, under the die, on the dark inspection stage.
 let sh=c.createRadialGradient(W*.5,H*.81,0,W*.5,H*.81,W*.29);sh.addColorStop(0,'#0009');sh.addColorStop(1,'#0000');c.save();c.scale(1,.36);c.translate(0,H*.81*(1/.36-1));c.fillStyle=sh;c.fillRect(0,0,W,H*3);c.restore();
 const visible=fs.map((f,i)=>({f,i,z:mean(f.map(j=>rv[j]))[2],normal:unit(rot(faceNormal(v,f)))})).filter(x=>x.normal[2]>.005).sort((a,b)=>a.z-b.z);
 for(const {f,i,normal:n} of visible){
  const q=f.map(j=>rv[j]),poly=q.map(project),center=mean(q),at=project(center),u=unit(sub(q[1],q[0])),w=cross(n,u);
  let r=Math.max(...q.map(x=>len(sub(x,center)))),inr=Math.min(...q.map((a,j)=>len(cross(sub(q[(j+1)%q.length],a),sub(center,a)))/len(sub(q[(j+1)%q.length],a))));
  const px=project(add(center,scale(u,r))),py=project(add(center,scale(w,r))),ux=px[0]-at[0],uy=px[1]-at[1],vx=py[0]-at[0],vy=py[1]-at[1];
  const diffuse=Math.max(0,dot(n,key)),fill=Math.max(0,dot(n,rim)),shade=.50+diffuse*.44+fill*.12;
  c.save();c.beginPath();poly.forEach((x,j)=>j?c.lineTo(...x):c.moveTo(...x));c.closePath();c.clip();c.fillStyle=skin.mid;c.fillRect(0,0,W,H);
  c.save();c.setTransform(ux/64,uy/64,-vx/64,-vy/64,at[0]-ux+vx,at[1]-uy+vy);c.drawImage(softTexture,0,0);c.restore();
  c.fillStyle='rgba(0,0,0,'+Math.max(0,1-shade)+')';c.fillRect(0,0,W,H);
  // Reflections move with the true face normal.
  const shine=Math.pow(Math.max(0,dot(n,unit(add(key,[0,0,1])))),finish==='stone'||finish==='meteorite'?4:14);
  const grad=c.createRadialGradient(at[0]-ux*.55,at[1]-uy*.55,0,at[0],at[1],Math.max(2,Math.hypot(ux,uy)*1.5));grad.addColorStop(0,'rgba(230,241,255,'+(.035+shine*.31)+')');grad.addColorStop(1,'rgba(200,220,255,0)');c.fillStyle=grad;c.fillRect(0,0,W,H);
  if(finish==='holo'){c.fillStyle='hsla('+((i*30+yaw*80)%360)+',62%,72%,.34)';c.fillRect(0,0,W,H)}
  if(finish==='glowbug'){for(let j=0;j<4;j++){let pos=[at[0]+ux*.55*Math.sin(t*.0008+j*1.7)+vx*.48*Math.cos(t*.00063+j),at[1]+uy*.55*Math.sin(t*.0008+j*1.7)+vy*.48*Math.cos(t*.00063+j)],r0=Math.max(4,W*.025);let g=c.createRadialGradient(...pos,0,...pos,r0);g.addColorStop(0,'#eeffbfdb');g.addColorStop(.2,'#a6ff63aa');g.addColorStop(1,'#6dff3100');c.fillStyle=g;c.fillRect(0,0,W,H)}}
  if(finish==='liquid'){let k=.45+.14*Math.sin(t*.00075);let g=c.createLinearGradient(0,H*.35,0,H*.7);g.addColorStop(0,'#88bdf000');g.addColorStop(Math.max(.2,k-.12),'#a0e8f050');g.addColorStop(Math.min(.8,k+.1),'#b5adff60');g.addColorStop(1,'#448cba44');c.fillStyle=g;c.fillRect(0,0,W,H)}
  // All glyphs belong to this physical plane, projected with the face itself.
  const roleIx=roleMap[i],role=material.faceRoles?.[Math.max(0,roleIx)%material.faceRoles.length]||roles[material.deck[Math.max(0,roleIx)%material.deck.length]],factor=(inr/r)*.59/16;
  if(roleIx>=0){c.save();c.setTransform(ux*factor,uy*factor,-vx*factor,-vy*factor,at[0],at[1]);c.translate(-16,-16);c.lineWidth=1.5;c.strokeStyle=skin.ink;c.globalAlpha=.93;c.lineJoin='round';c.lineCap='round';c.stroke(new Path2D(role.path));c.restore();}
  c.restore();
  c.beginPath();poly.forEach((x,j)=>j?c.lineTo(...x):c.moveTo(...x));c.closePath();c.strokeStyle='rgba(220,237,240,'+(.025+diffuse*.075)+')';c.lineWidth=.55*ratio;c.stroke();
 }
}
function draw(t=0){
 if(!dialog.open){frame=0;return}const dt=Math.min(.05,Math.max(0,(t-lastTick)/1000));lastTick=t;if(!drag&&!reduced)yaw+=dt*.25;
 if(!gl){drawSoft(t);frame=requestAnimationFrame(draw);return}
 const rect=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
 gl.uniformMatrix3fv(gl.getUniformLocation(prog,'rotation'),false,new Float32Array([cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy]));
 gl.uniform1f(gl.getUniformLocation(prog,'aspect'),w/h);gl.uniform1f(gl.getUniformLocation(prog,'zoom'),zoom);gl.uniform1f(gl.getUniformLocation(prog,'clock'),t/1000);gl.drawArrays(gl.TRIANGLES,0,meshCount);frame=requestAnimationFrame(draw)
}
function paint(){
 $('viewerFinish').textContent=sets[finish].name;$('viewerEquip').textContent=p.set===finish?'EQUIPPED':rewardUnlocked('dice',finish)?'EQUIP':sets[finish].label.toUpperCase();$('viewerEquip').disabled=p.set===finish||!rewardUnlocked('dice',finish);
 const host=$('viewerShapes');host.replaceChildren();for(const n of shapes){const b=document.createElement('button');b.textContent='D'+n;b.setAttribute('aria-pressed',String(shape===n));b.onclick=()=>{shape=n;setGeometry();paint()};host.append(b)}
 if(failed){fallback.hidden=false;canvas.hidden=true;softInit();makeSoftTexture();return}
 materialUniforms()
}
function openViewer(){if(p.run||busy)return;const keys=inspectableFinishes();finish=keys.includes(p.set)?p.set:keys[0];shape=6;dialog.showModal();init();setGeometry();paint();if(!frame){lastTick=performance.now();frame=requestAnimationFrame(draw)}}
$('inspectBtn').onclick=openViewer;
function cycleFinish(direction){
 const keys=inspectableFinishes();if(!keys.length)return;
 const i=keys.indexOf(finish);finish=keys[(Math.max(0,i)+direction+keys.length)%keys.length];paint()
}
$('viewerPrev').onclick=()=>cycleFinish(-1);
$('viewerNext').onclick=()=>cycleFinish(1);
$('viewerEquip').onclick=()=>{if(!p.run&&rewardUnlocked('dice',finish)){p.set=finish;save();render();paint()}};
$('viewerClose').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{if(frame)cancelAnimationFrame(frame);frame=0;drag=null});
function bindPointer(surface){
surface.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};surface.setPointerCapture(e.pointerId)});
surface.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;yaw+=(e.clientX-drag.x)*.0105;pitch=Math.max(-1.28,Math.min(1.28,pitch+(e.clientY-drag.y)*.0105));drag.x=e.clientX;drag.y=e.clientY});
for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,()=>drag=null);
surface.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.75,Math.min(1.5,zoom-e.deltaY*.0015))},{passive:false});
surface.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowRight'?.16:e.key==='ArrowLeft'?-.16:0;pitch=Math.max(-1.28,Math.min(1.28,pitch+(e.key==='ArrowUp'?-.16:e.key==='ArrowDown'?.16:0)))}});
}
bindPointer(canvas);
// Gameplay only: a fixed-size canvas and precomputed geometry. The close-up
// inspector keeps its full textured shading. Rolling dice are small and in
// motion, so expensive per-face gradients and canvas resizing are unnecessary.
const rollGlyphs=new Map();
function rollMesh(sides){
 if(rollMeshes.has(sides))return rollMeshes.get(sides);
 let [v,fs]=geom(sides),r=Math.max(...v.map(len));v=v.map(x=>scale(x,1.2/r));fs=fs.map(f=>orient(v,f));
 let [verts,faces,roleMap]=bevelMesh(v,fs,sides===6?.055:.038);
 const meta=faces.map((ids,i)=>{
  const q=ids.map(j=>verts[j]),center=mean(q),n=faceNormal(verts,ids),u=unit(sub(q[1],q[0])),w=cross(n,u);
  const radius=Math.max(...q.map(x=>len(sub(x,center))));
  const inr=Math.min(...q.map((a,j)=>len(cross(sub(q[(j+1)%q.length],a),sub(center,a)))/len(sub(q[(j+1)%q.length],a))));
  return {ids,n,center,role:roleMap[i],a:add(center,scale(u,inr*.59/16)),b:add(center,scale(w,inr*.59/16))};
 });
 const mesh={verts,meta};rollMeshes.set(sides,mesh);return mesh;
}
function rollPalette(skin){
 const dark=rgb(skin.dark),mid=rgb(skin.mid),light=rgb(skin.light);
 return Array.from({length:32},(_,i)=>{
  const a=i/31,lo=a<.64?dark:mid,hi=a<.64?mid:light,t=a<.64?a/.64:(a-.64)/.36;
  return 'rgb('+lo.map((q,j)=>Math.round(255*(q+(hi[j]-q)*t))).join(',')+')'
 })
}
window.VaultRollPainter={
 create(surface,sides,finishName,face,pool,width,height){
  const context=surface.getContext('2d');if(!context)return null;
  const mesh=rollMesh(sides),skin=sets[finishName]||dungeonSet,palette=rollPalette(skin);
  const ratio=Math.min(1.35,devicePixelRatio||1),W=Math.max(1,Math.round(width*ratio)),H=Math.max(1,Math.round(height*ratio));
  surface.width=W;surface.height=H; // Set once, never from a transformed bounding rectangle.
  const faceRoles=Array.from({length:sides},(_,i)=>i===0?face:pool[i%pool.length]||face);
  const facePaths=faceRoles.map(role=>{if(!rollGlyphs.has(role.path))rollGlyphs.set(role.path,new Path2D(role.path));return rollGlyphs.get(role.path)});
  const K=Math.min(W,H)*1.24,c=context;
  const shade=(n,edge)=>Math.max(0,Math.min(31,Math.round(9+21*Math.max(0,-.40*n[0]+.54*n[1]+.73*n[2])+(edge?2:0))));
  return function(y,x){
   const cy=Math.cos(y),sy=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x);
   const rot=q=>[cy*q[0]+sy*q[2],sx*sy*q[0]+cx*q[1]-sx*cy*q[2],-cx*sy*q[0]+sx*q[1]+cx*cy*q[2]];
   const project=q=>[W*.5+K*q[0]/(4.2-q[2]),H*.5-K*q[1]/(4.2-q[2])];
   c.clearRect(0,0,W,H);
   const projected=mesh.verts.map(v=>project(rot(v)));
   const visible=[];
   for(const f of mesh.meta){const n=rot(f.n);if(n[2]>.005){const q=rot(f.center);visible.push({f,n,q})}}
   visible.sort((a,b)=>a.q[2]-b.q[2]);
   for(const {f,n,q} of visible){
    c.beginPath();let pt=projected[f.ids[0]];c.moveTo(pt[0],pt[1]);
    for(let i=1;i<f.ids.length;i++){pt=projected[f.ids[i]];c.lineTo(pt[0],pt[1])}c.closePath();
    c.fillStyle=palette[shade(n,f.role<0)];c.fill();
    if(f.role<0)continue;
    const a=project(rot(f.a)),b=project(rot(f.b)),p=project(q);
    c.save();c.setTransform(a[0]-p[0],a[1]-p[1],p[0]-b[0],p[1]-b[1],p[0],p[1]);c.translate(-16,-16);
    const role=faceRoles[f.role%faceRoles.length];c.strokeStyle=finishName==='dungeon'?role.c:skin.ink;c.lineWidth=1.65;c.lineCap='round';c.lineJoin='round';c.stroke(facePaths[f.role%facePaths.length]);c.restore();
   }
  }
 }
};
})();
