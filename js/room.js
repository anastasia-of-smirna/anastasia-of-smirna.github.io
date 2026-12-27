import {asset} from './network.js'
import {mountDial} from './dial.js'
import {geometry} from './binary.js?v=light2'
import {lightCache} from './light-cache.js?v=light2'
import * as T from '../vendor/three.module.min.js'
import {createFir} from './fir.js'
import {snowWindow} from './snow.js'
const groups=[["shelf",[62555,256176]],["walls",[54460,240468]],["sofa",[49514,250800]],["chair",[11480,51000]],["books",[29616,98160]],["coffee",[5032,20226]],["porcelain",[63723,316056]],["snow",[192,570]],["rug",[2893,14202]],["knit",[211093,1002912]],["embers",[5212,11004]],["garland",[15244,51600]],["glass",[14890,46728]]]
const $=s=>document.querySelector(s),out=$('output'),canvas=$('canvas'),pic=$('img'),live=$('#live'),still=$('#still'),compare=$('#compare'),sep=$('#sep')
const home={yaw:.083308,tilt:.32909,zoom:2.04},clamp=T.MathUtils.clamp
const params=new URLSearchParams(location.search); if(params.has('clean')){$('footer').hidden=$('.menu').hidden=true}
let state={...home,yaw:clamp(Number(params.get('yaw')??home.yaw),-.524,.524)},drag,mode='live',split=.5
function slide(x){split=clamp(x,0,1);pic.style.clipPath='inset(0 '+100*(1-split)+'% 0 0)';sep.style.left=split*100+'%'}
function select(m){
 mode=m;pic.hidden=m==='live';sep.hidden=m!=='compare'
 for(let b of [live,still,compare])b.classList.toggle('active',b.id===m)
 if(m==='compare')slide(.5);else pic.style.clipPath=''
 out.value=m==='compare'?'Cycles слева   /   Three.js справа     ·     Тяните разделитель':m==='still'?'Cycles   ·   исходный ракурс':'Нажимайте на предметы в сцене, чтобы осветить комнату'
 canvas.style.cursor=m==='compare'?'ew-resize':m==='live'?'grab':'default'
}
still.onclick=()=>select('still')
async function init(){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(2*Math.atan(36*9/32/24.06)*180/Math.PI,16/9,.1,50)
 const mirror=cam.clone(),refl=new T.WebGLRenderTarget(960,540),back=new T.WebGLRenderTarget(1600,900)
 const pane=new T.ShaderMaterial({
 uniforms:{room:{value:back.texture},reflected:{value:refl.texture},resolution:{value:new T.Vector2()}},
 vertexShader:`varying vec3 N;varying vec3 V;varying float h;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);V=-p.xyz;N=normalMatrix*normal;h=position.z;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform sampler2D room,reflected;uniform vec2 resolution;
 varying vec3 N;varying vec3 V;varying float h;
 void main(){
 vec3 n=normalize(N),v=normalize(V);
 float f=pow(1.-abs(dot(n,v)),5.);
 vec2 uv=gl_FragCoord.xy/resolution;
 bool top=h>.39824;
 float edge=top?1.-smoothstep(.41424,.41824,h):0.;
 vec2 delta=(top?.006:.065)*n.xy;
 vec3 base=texture2D(room,uv+delta).rgb;
 vec4 mirror=texture2D(reflected,vec2(uv.x,1.-uv.y)+delta);
 vec3 tint=mix(vec3(.95,.964,.964),vec3(.12,.17,.18),edge);
 vec3 sky=mix(vec3(.63,.58,.53),mirror.rgb,mirror.a);
 vec3 col=mix(base*tint,sky,top?.105+.52*f:.19+.51*f);
 if(!top){
  vec3 dir=reflect(-v,n);
  vec3 env=texture2D(room,clamp(.5+.46*dir.xy,vec2(.05),vec2(.95))).rgb;
  col=mix(base*vec3(.65,.74,.78),env,.36+.48*f);
  col*=.98-.76*f;
  col*=.75+.24*smoothstep(.05,.48,abs(n.y));
  col+=vec3(.43,.415,.40)*pow(max(0.,dir.x),16.)+vec3(.16,.21,.28)*pow(max(0.,-dir.x),20.);
  if(h>.38644)col*=.35;
  col+=vec3(.22,.215,.20)*pow(max(0.,dot(n,normalize(vec3(-.45,.8,.34)))),14.);
  col+=vec3(.2)*pow(max(0.,dir.y),12.);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
 })
 const lights=lightCache(groups.map(([name])=>name).filter(n=>n!=='snow'&&n!=='glass'),renderer)
 const [snow,initial,buffers,fragmentShader]=await Promise.all([
  snowWindow(renderer),lights.load(0),
  Promise.all(groups.map(([name,[count,length]])=>geometry(name,count,length))),
  asset('shaders/hearth.glsl').then(r=>r.text())
 ])
 snow.draw(0)
 let glass,legs
 const below=new T.WebGLRenderTarget(1600,900)
 const lighting=[]
 for(const [j,[name,[count,length]]] of groups.entries()){
  const raw=buffers[j]
  const pos=new Float32Array(count*3),uv=new Float32Array(count*2),a=new Int16Array(raw,0,count*5)
  for(let i=0;i<count;i++){
   for(let j=0;j<3;j++)pos[i*3+j]=a[i*5+j]/7000
   for(let j=0;j<2;j++)uv[i*2+j]=(a[i*5+j+3]+32768)/65535
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setIndex(new T.BufferAttribute(new Uint32Array(raw.slice(count*10),0,length),1))
  let mat=pane
  if(name==='snow'){
   for(let i=0;i<count;i++){
    uv[2*i]=.5+((pos[3*i]-1.9444)*.809017-(pos[3*i+1]-1.5381)*.587785)/1.592
    uv[2*i+1]=.5+(pos[3*i+2]-1.778)/1.592
   }
   mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{skyMap:{value:snow.sky},iceMap:{value:snow.ice}},
    vertexShader:`varying vec2 v;
     void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D skyMap,iceMap;
     varying vec2 v;
     void main(){
      vec4 ice=texture2D(iceMap,v);
      vec3 sky=mix(texture2D(skyMap,v).rgb,ice.rgb,.85*ice.a);
      gl_FragColor=sRGBTransferEOTF(vec4(sky,1.));
      #include <colorspace_fragment>
     }`
   })
  }else if(initial.has(name)){
   mat=new T.MeshBasicMaterial({map:initial.get(name),side:T.DoubleSide})
   lighting.push({mat,name})
   if(['knit','chair','sofa','walls','porcelain','shelf'].includes(name)){
    const strength=['knit','chair','sofa'].includes(name)?.64:.27
    mat.customProgramCacheKey=()=>name
    mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec3 coarse=texture2D(map,vMapUv,1.65).rgb;
     float diff=coarse.r-diffuseColor.r;
     diffuseColor.rgb+=max(vec3(0.),min(coarse-diffuseColor.rgb,vec3(.22)))*smoothstep(.03,.18,diff)*${strength};`)
    }
   }
  }else geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.rotation.x=-Math.PI/2;scene.add(mesh)
  if(name==='glass'){
   glass=mesh
   const feet=[],slab=[],ix=geo.index.array
   for(let i=0;i<ix.length;i+=3){
    const sub=i>=25236?slab:feet
    sub.push(ix[i],ix[i+1],ix[i+2])
   }
   const lower=geo.clone();lower.setIndex(feet);geo.setIndex(slab)
   legs=new T.Mesh(lower,pane.clone());legs.rotation.x=-Math.PI/2
   legs.material.uniforms.room.value=back.texture;legs.material.uniforms.reflected.value=refl.texture
   legs.material.uniforms.resolution.value.set(1600,900)
   pane.uniforms.room.value=below.texture
   scene.add(legs)
  }
 }
 const clip=[new T.Plane(new T.Vector3(0,1,0),-.41794)]

 const {tree,power}=createFir({winter:true})
 tree.position.set(-.4983,.0165,-1.3525)
 tree.scale.set(1.12,1.50,1.12)
 scene.add(tree)
 power.value=0
 const local=new T.Matrix4().makeRotationY(-.2759).setPosition(.6754,0,-1.6225).invert()
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:4,type:T.HalfFloatType})
 const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const sparks=Array.from({length:14},()=>new T.Vector4())
 function updateSparks(t,power){
  const hash=x=>T.MathUtils.euclideanModulo(Math.sin(x*78.233)*43758.5453,1)
  sparks.forEach((spark,i)=>{
   const clock=t*(.39+.29*hash(i+8))+hash(i+33)
   const seed=17*Math.floor(clock)+i
   const age=(clock%1)/.78
   const fade=T.MathUtils.smoothstep(age,0,.16)*(1-T.MathUtils.smoothstep(age,.59,1))
   const x=(hash(seed+19)-.5)*.47
   spark.set(x+.036*Math.sin(7*age+seed)+.019*Math.sin(13*age+i),
    .425+age*(.33+.22*hash(seed+49))*Math.min(1,power),
    .065+.195*hash(seed+79)+.028*Math.cos(8*age+i),
    fade*Math.min(power,1)*(.72+.27*Math.sin(19*age+seed)))
  })
 }
 const uniforms={skyMap:{value:snow.sky},iceMap:{value:snow.ice},toRoom:{value:local.clone().invert()},
 sparks:{value:sparks},base:{value:target.texture},depthMap:{value:target.depthTexture},eye:{value:new T.Vector3()},
 world:{value:new T.Matrix4()},inv:{value:cam.projectionMatrixInverse},time:{value:1},power:{value:0}}
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,fragmentShader,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'})))

 const bakeSlots=[0,1,4,2,5,7,6,3]
 let desired={fir:false,hearth:false,lampOn:false,garlandOn:false}
 let applied={...desired},revision=0,slot=0
 const hint='Нажимайте на предметы в сцене, чтобы осветить комнату'
 const changeLight=mountDial(()=>({...desired}),async next=>{
  desired=next
  const request=++revision
  const key=bakeSlots[Number(next.hearth)+2*Number(next.lampOn)+4*Number(next.garlandOn)]
  power.value=Number(next.fir)
  draw()
  try{
   if(slot!==key)out.value='Загружаю освещение…'
   const maps=await lights.load(key)
   if(request!==revision)return
   for(const {mat,name} of lighting){
    if(mat.map!==maps.get(name))mat.map.dispose()
    mat.map=maps.get(name)
   }
   uniforms.power.value=Number(next.hearth)
   slot=key
   applied={...next}
   out.value=hint
   draw()
   if(key!==0)lights.release(key)
  }catch(err){
   if(request!==revision)return
   desired={...applied}
   power.value=Number(applied.fir)
   changeLight.refresh()
   draw()
   out.value='Свет не загрузился. Попробуйте ещё раз.'
   console.error(err)
  }
 })
 function renderFrame(dt){
  if(!uniforms.power.value){
   renderer.render(scene,cam)
   return
  }
  uniforms.time.value+=dt
  updateSparks(uniforms.time.value,1)
  renderer.render(screen,ortho)
 }
 function draw(){
  const {yaw:a,tilt:t,zoom:z}=state
  cam.position.set(-.03462+4.80977*Math.sin(a)*Math.cos(t),1.05909+4.80977*Math.sin(t),4.80977*Math.cos(a)*Math.cos(t))
  cam.lookAt(-.03462,1.05909,0);const w=canvas.clientWidth,h=canvas.clientHeight,fit=clamp((1.25-w/h)/.43,0,1)
  cam.aspect=w/h
  cam.zoom=z/home.zoom*Math.min(1,w/h*9/16)*(1-.08*fit)
  cam.setViewOffset(w,h,0,w*.14*fit,w,h);cam.updateProjectionMatrix()
  if(glass){
   legs.visible=glass.visible=false;legs.material.uniforms.resolution.value.set(1600,900)
   mirror.copy(cam);mirror.position.y=.8364890813827515-cam.position.y;mirror.lookAt(-.03462,.8364890813827515-1.05909,0)
   renderer.clippingPlanes=clip;renderer.setRenderTarget(refl);renderer.render(scene,mirror)
   renderer.clippingPlanes=[];renderer.setRenderTarget(back);renderer.render(scene,cam)
   legs.visible=true;renderer.setRenderTarget(below);renderer.render(scene,cam)
   legs.material.uniforms.resolution.value.copy(pane.uniforms.resolution.value)
   renderer.setRenderTarget(null);glass.visible=true
  }
  // Cache room color and depth. The hearth shader also animates the window.
  if(uniforms.power.value){
   const res=pane.uniforms.resolution.value
   target.setSize(res.x,res.y)
   renderer.setRenderTarget(target)
   renderer.render(scene,cam)
   renderer.setRenderTarget(null)
   uniforms.world.value.multiplyMatrices(local,cam.matrixWorld)
   uniforms.eye.value.setFromMatrixPosition(uniforms.world.value)
  }
  renderFrame(0)
 }
 function size(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,2560/$('main').clientWidth));renderer.setSize($('main').clientWidth,$('main').clientHeight,false)
  renderer.getDrawingBufferSize(pane.uniforms.resolution.value);draw()
 }
 window.onresize=size;size();live.disabled=compare.disabled=false
 live.onclick=()=>select('live')
 compare.onclick=()=>{state={...home};draw();select('compare')}
 $('#reset').onclick=()=>{state={...home};select('live');draw()}
 select(location.hash==='#compare'?'compare':'live')
 // Refresh reflections on camera or lighting changes only.
 if(!navigator.connection?.saveData){
  setTimeout(()=>{if(!revision&&!document.hidden)lights.load(3).catch(()=>{})},1600)
 }
 let last=0
 renderer.setAnimationLoop(now=>{
  if(now-last<1000/31)return
  const dt=Math.min(.1,(now-last)/1000)
  snow.draw(dt)
  last=now
  renderFrame(dt)
 })
 let pending=false
 function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;draw()})}
 function move(e){let r=canvas.getBoundingClientRect();slide((e.clientX-r.left)/r.width)}
 // A solid crown makes gaps between needles tappable at any camera angle.
 const crown=new T.Mesh(new T.CylinderGeometry(.045,.59,1.68,24))
 crown.position.y=.96
 crown.visible=false
 tree.add(crown)
 const ray=new T.Raycaster()
 const roomMeshes=scene.children.filter(obj=>obj.isMesh)
 function aim(e){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),cam)
  ray.far=Infinity
 }
 // The globe shares the shelf mesh. Test its visible surface in room coordinates.
 const globe=new T.Sphere(new T.Vector3(-1.887,1.471,-.939),.143)
 function hitsLamp(){
  if(!$('#lampSwitch')||!ray.ray.intersectsSphere(globe))return false
  const hit=ray.intersectObjects(roomMeshes,false)[0]
  return hit?.object.name==='shelf'&&globe.containsPoint(hit.point)
 }
 function hitsFire(){
  // Intersect the stove mouth in the same local coordinates used for the flame.
  const beam=ray.ray.clone().applyMatrix4(local)
  const p=beam.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-.4),new T.Vector3())
  if(!p||p.y<.30||(p.x/.365)**2+((p.y-.59)/.37)**2>1)return false
  const first=ray.intersectObjects(roomMeshes,false)[0]?.object.name
  return first==='porcelain'||first==='embers'
 }
 const strand=scene.getObjectByName('garland')
 function hitsGarland(e){
  if(!strand)return false
  // Give the fine wire and bulbs a screen-space margin at every zoom.
  const rect=canvas.getBoundingClientRect()
  const x=e.clientX-rect.left,y=e.clientY-rect.top
  const vertices=strand.geometry.attributes.position
  const point=new T.Vector3()
  let best=(e.pointerType==='touch'?17:10)**2,index=-1
  for(let i=0;i<vertices.count;i++){
   point.fromBufferAttribute(vertices,i).applyMatrix4(strand.matrixWorld).project(cam)
   if(point.z < -1 || point.z > 1)continue
   const dx=(1+point.x)*rect.width/2-x,dy=(1-point.y)*rect.height/2-y
   const dist=dx*dx+dy*dy
   if(dist<best){best=dist;index=i}
  }
  if(index<0)return false
  // Check visibility along the ray to the strand, not the nearby wall.
  point.fromBufferAttribute(vertices,index).applyMatrix4(strand.matrixWorld)
  const direction=point.sub(cam.position)
  const sight=new T.Raycaster(cam.position,direction.clone().normalize(),0,direction.length()-.003)
  crown.updateWorldMatrix(true,false)
  return !sight.intersectObject(crown,false).length &&
   !sight.intersectObjects(roomMeshes.filter(m=>m!==strand),false).length
 }
 function hitsTree(){
  crown.updateWorldMatrix(true,false)
  const hit=ray.intersectObject(crown,false)[0]
  if(!hit)return false
  ray.far=hit.distance
  return !ray.intersectObjects(roomMeshes,false).length
 }
 const fingers=new Map()
 let pinch=null
 function distance(){
  const [a,b]=fingers.values()
  return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
 }
 function beginDrag(id,x,y,moved){
  drag={id,x,y,yaw:state.yaw,tilt:state.tilt,moved}
 }
 function endPointer(e){
  if(drag?.id===e.pointerId)drag=null
  if(!fingers.delete(e.pointerId))return
  pinch=null
  if(fingers.size===1){
   // Continue rotating from the remaining finger, but never treat it as a tap.
   const [[id,p]]=fingers
   beginDrag(id,p.x,p.y,true)
  }
 }
 canvas.onpointerdown=e=>{
  const touch=e.pointerType==='touch'&&mode==='live'
  if(mode==='still'||e.button!==0||(!touch&&!e.isPrimary)||fingers.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  if(touch){
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(fingers.size===2){
    drag=null
    pinch={distance:distance(),zoom:state.zoom}
    return
   }
  }
  beginDrag(e.pointerId,e.clientX,e.clientY,false)
  if(mode==='compare')move(e)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=endPointer
 canvas.onpointermove=e=>{
  if(fingers.has(e.pointerId)){
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(pinch){
    state.zoom=clamp(pinch.zoom*distance()/pinch.distance,.76,home.zoom*2)
    schedule()
    return
   }
  }
  if(drag?.id!==e.pointerId)return
  if(mode==='compare')return move(e)
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<6)return
  drag.moved=true
  state.yaw=clamp(drag.yaw-dx*.003,-.524,.524)
  state.tilt=clamp(drag.tilt+dy*.003,.12,.84)
  schedule()
 }
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return endPointer(e)
  const tap=!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6
  endPointer(e)
  if(tap&&mode==='live'){
   aim(e)
   if(hitsLamp())changeLight('lampOn')
   else if(hitsFire())changeLight('hearth')
   else if(hitsGarland(e))changeLight('garlandOn')
   else if(hitsTree())changeLight('fir')
  }
 }
 canvas.onwheel=e=>{if(mode!=='live')return;state.zoom=clamp(state.zoom*Math.exp(-.001*e.deltaY),.76,2.8);schedule()}
}
init().catch(e=>{out.value=e.message;console.error(e)})
function toggle(){const bar=$('.menu');bar.hidden=!bar.hidden;$('footer').hidden=bar.hidden}
$('#hide').onclick=toggle
window.addEventListener('keydown',e=>{if(e.code==='KeyH'||(e.code==='Escape'&&$('.menu').hidden))toggle()})
$('main').ondblclick=toggle