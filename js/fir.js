import * as T from '../vendor/three.module.min.js'
export function createFir({winter=false}={}){
const tree=new T.Group(),cfg={height:180,width:110,tiers:14,bend:48,length:55,fluff:76,thick:2.5,density:81},presets=[["room",30]],quality=0;
if(winter)Object.assign(cfg,{tiers:13,length:41,thick:2.9,fluff:57,bend:37})
const {PI,sin,cos,pow}=Math,V=(...a)=>new T.Vector3(...a),up=V(0,1,0),dir=a=>V(sin(a),0,cos(a))
const clamp=T.MathUtils.clamp
function rng(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
const power={value:1}
const vertex=`attribute vec3 pigment;
attribute vec3 led;uniform float power;
varying vec3 v;
void main(){
 vec3 tangent=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*position);
 vec3 p=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
 vec3 key=normalize(vec3(-.75,.91,.55));
 float lit=clamp(.54+.4*dot(normalize(vec3(p.x+.535,.19,p.z+1.43)),key)+.24*dot(tangent,key),.08,1.);
 v=pigment*instanceColor*mix(vec3(.35,.45,.55),vec3(1.32,1.22,1.02),lit);
 vec3 delta=(instanceMatrix*vec4(position,1.)).xyz-led;
${winter ? ' v*=vec3(.236,.071,.032); v+=power*vec3(1.,.175,.028)*(.041+pigment.g*.49)*exp(-dot(delta,delta)*920.);' : ' v+=power*vec3(1.,.41,.058)*(.12+pigment.g*1.8)*exp(-dot(delta,delta)*680.);'}
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const frag=`varying vec3 v;
void main(){gl_FragColor=vec4(v,1.);
#include <colorspace_fragment>
}`
function tuft(n){
 const a=[],c=[],rand=rng(876)
 for(let i=0;i<n;i++){
  const angle=i*2.39996+rand()*.52,spread=(.28+rand()*1.12)*(.36+cfg.fluff*.009)
  const l=cfg.length*.001*(.62+rand()*.61),base=V(0,rand()*.032,0)
  const tip=base.clone().addScaledVector(dir(angle),sin(spread)*l).addScaledVector(up,cos(spread)*l)
  const axis=tip.clone().sub(base).normalize()
  const side=dir(angle+PI/2).applyAxisAngle(axis,rand()*PI).multiplyScalar(cfg.thick*.0005)
  a.push(...base.clone().sub(side),...base.add(side),...tip)
  const val=.62+rand()*.72
  c.push(.006,.021,.012,.014,.045,.018,.125*val,.30*val,.092*val)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('pigment',new T.Float32BufferAttribute(c,3));return g
}
function instances(g,mat,list){
 const obj=new T.InstancedMesh(g,mat,list.length),tmp=new T.Object3D()
 list.forEach(([p,d,scale,roll,color],i)=>{
  tmp.position.copy(p);tmp.quaternion.setFromUnitVectors(up,d);tmp.rotateY(roll);tmp.scale.copy(scale);tmp.updateMatrix()
  obj.setMatrixAt(i,tmp.matrix);if(color)obj.setColorAt(i,color)
 });tree.add(obj);return obj
}
let bulbs,needles
function build(){

 for(const obj of [...tree.children]){tree.remove(obj);obj.dispose?.();obj.geometry.dispose();obj.material.dispose()}
 const H=cfg.height/100,R=cfg.width/200,N=cfg.tiers,full=false,arc=full?2*PI:4.37
 const bunches=[],stems=[],lamps=[],line=[],rand=rng(4918),random=rng(258),bend=cfg.bend*.01
 const radius=f=>R*pow(1-f,.84)
 function stick(a,b,w){
  const d=b.clone().sub(a),len=d.length()
  stems.push([a.clone().lerp(b,.5),d.normalize(),V(w,len,w),0])
 }
 stick(V(),V(0,H*.985,0),.027)
 function shoot(a,b,rad,tint){
  a=a.clone();b=b.clone()
  a.y=Math.max(.095,a.y);b.y=Math.max(.095,b.y)
  const d=b.clone().sub(a),len=d.length();d.normalize()
  const n=Math.max(1,Math.round(len*cfg.density*.26))
  for(let i=0;i<n;i++){
   const f=(i+random()*.65)/n,pt=a.clone().lerp(b,f)
   const exposed=clamp(Math.hypot(pt.x,pt.z)/rad,0,1)
   const value=(.11+.89*exposed**2.3)*(.63+.61*random())*tint
   const color=new T.Color(value*(.68+random()*.34),value,value*(.76+random()*.48))
   const sz=.77+random()*.34
   bunches.push([pt,d,V(sz,sz,sz),random()*6.28,color])
  }
 }
 for(let j=0;j<N;j++){
  const f=j/N,r=radius(f),z=H*(.203+.679*f)
  const count=Math.round((12.6-6.8*f)*arc/4.37)
  for(let k=0;k<count;k++){
   const t=arc*((k+.1+.55*(j%2)+rand()*.38)/count-.5)
   const l=r*(winter ? .78+.39*rand():.83+.22*rand()),drop=(.13+.45*bend+.13*rand()-.56*f*f)
   const base=V(0,z+(rand()-.5)*.067,0),sway=rand()*.17-.085
   const randLift=winter?rand():0
   const at=u=>base.clone().addScaledVector(dir(t+sway*u),l*u).addScaledVector(up,l*u*(-drop+(winter ? .33+.12*randLift:.13+.24*bend)*u*u)+.067*f*u)
   let prev=base
   for(let i=1;i<=4;i++){
    const p=at(i/4);p.y=Math.max(.102,p.y)
    stick(prev,p,.006*(1.17-i*.16));shoot(prev,p,r,.84);prev=p
   }
   for(let i=0;i<5;i++){
    const u=.18+i*.158+rand()*.06,origin=at(u)
    for(const sign of [-1,1]){
     const reach=l*(winter ? .41-.20*u:.33-.19*u)*(.72+.6*rand())
     const end=origin.clone().addScaledVector(dir(t+sign*(.59+rand()*.77)),reach)
      .addScaledVector(up,reach*(rand()*.94-.31)+.016)
     shoot(origin,end,r,1)
     if(i%2===0){
      const sub=end.clone().addScaledVector(dir(t+sign*.41),(winter ? .063:.036)).addScaledVector(up,winter ? .055:.042)
      shoot(origin.clone().lerp(end,.59),sub,r,1.08)
     }
    }
   }
  }
 }
 for(let i=0;i<17;i++){
  const f=i/17,base=V(0,H*(.84+.119*f),0)
  const end=base.clone().addScaledVector(dir(i*2.4),(.011+.059*(1-f))*R/.565).addScaledVector(up,H*.043)
  shoot(base,end,.083,1.1+1.9*f)
 }
 shoot(V(0,H*.90,0),V(0,H-.024,0),.03,5)
 const num=presets[quality][1]
 needles=instances(tuft(num),new T.ShaderMaterial({uniforms:{power},vertexShader:vertex,fragmentShader:frag,side:T.DoubleSide,wireframe:false}),bunches)
 instances(new T.CylinderGeometry(.48,1,1,5,1,true),new T.MeshBasicMaterial({color:winter?0x261408:0x483527}),stems)
 // A continuous strand. The partial crown folds the wire back behind its edges.
 const scatter=rng(356),shine=rng(914),tints=[],turns=winter?10:8
 const samples=turns*180
 let last,remaining=.052
 for(let k=0;k<=samples;k++){
  const u=k/180
  const a=full?u%1:1-Math.abs(u%2-1)
  const side=full?1:Math.min(1,Math.min(a,1-a)*10)
  const f0=.012+.944*u/turns
  const phase=2*PI*(arc/4.37)*(6.1*u-.291*u*u)+.51*sin(5*u)
  const loop=.55+.45*sin(8.4*u+.7)
  const t=(a-.5)*arc+side*(.065+.233*loop)*sin(phase)
  const f=clamp(f0+.034*sin(10.2*u)+(.021+.023*loop)*cos(phase)+.013*sin(17*u),.005,.973)
  const r=radius(f)
  const h=H*(.203+.679*f)+r*(-.21*bend+.56*f*f-.065)+.064*f
  const offset=winter?-.004+.035*sin(phase+.8)+.024*sin(24*u):.029+cfg.length*.00034+.017*sin(phase+.8)+.013*sin(24*u)
  const p=dir(t).multiplyScalar((r+offset)*(.83+.17*side)).addScaledVector(up,Math.max(.125,h))
  if(last){
   const d=p.clone().sub(last),len=d.length()
   const metal=.52+.42*pow(Math.abs(cos(phase*1.36)),8)
   line.push(...last,...p)
   for(let i=0;i<2;i++)tints.push(metal,metal*.85,metal*.58)
   if(len>0){
    while(remaining<=len){
     const pos=last.clone().lerp(p,remaining/len)
     if(winter)pos.add(V((scatter()-.5)*.039,(scatter()-.5)*.035,(scatter()-.5)*.044))
     const size=winter ? .67+.69*shine():.85+.32*shine()
     lamps.push([pos,d.clone().normalize(),V(size,size,size),0])
     remaining+=winter ? (scatter()<.45 ? .013+.017*shine() : .037+.052*shine()):.106+shine()*.012
    }
    remaining-=len
   }
  }
  last=p
 }
 const cable=new T.BufferGeometry()
 cable.setAttribute('position',new T.Float32BufferAttribute(line,3))
 cable.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 tree.add(new T.LineSegments(cable,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:winter ? .055:.53,depthWrite:false})))
 // Nearest LED per tuft is cached only when rebuilding the tree.
 const nearest=new Float32Array(bunches.length*3)
 bunches.forEach(([p,d],i)=>{
  const center=p.clone().addScaledVector(d,.036)
  let best=Infinity,chosen
  for(const [q] of lamps){
   const ds=center.distanceToSquared(q)
   if(ds<best){best=ds;chosen=q}
  }
  chosen.toArray(nearest,3*i)
 })
 needles.geometry.setAttribute('led',new T.InstancedBufferAttribute(nearest,3))
 bulbs=instances(new T.PlaneGeometry(.203,.203),new T.ShaderMaterial({
  uniforms:{power},depthWrite:false,transparent:true,
  vertexShader:`varying vec2 v;
  void main(){
   vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   vec2 axis=(modelViewMatrix*instanceMatrix[1]).xy;
   axis=normalize(axis+vec2(0.00001));
   v=mat2(axis.x,-axis.y,axis.y,axis.x)*(uv-.5)*2.;
   p.z+=.002;p.xy+=position.xy*length(instanceMatrix[0].xyz);
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`uniform float power;varying vec2 v;
  void main(){
   float r=length(v);
   float d=length(v*vec2(.70,1.38));
   float edge=min(.06,.5*fwidth(d));
   float core=1.-smoothstep(.054-edge,.061+edge,d);
   ${winter ? `float halo=.39*exp(-10.*r)*(1.-smoothstep(.6,1.,r));
   vec3 warm=mix(vec3(1.,.18,.056),vec3(1.,.8,.56),smoothstep(.08,.82,core));
   gl_FragColor=vec4(mix(vec3(.09,.043,.021),warm,power),min(1.,core+power*halo));` : `float halo=exp(-5.7*r)*(1.-smoothstep(.72,1.,r));
   float star=.30*exp(-10.*r-60.*min(abs(v.x),abs(v.y)));
   vec3 warm=mix(vec3(1.,.63,.16),vec3(1.,.995,.84),exp(-8.*r)+core*.8);
   gl_FragColor=vec4(mix(vec3(.83,.75,.57),min(warm,vec3(1.)),power),min(1.,core+power*(1.09*halo+star)));`}
  }`
 }),lamps)
 bulbs.renderOrder=2

}

build();return {tree,power,bulbs}
}