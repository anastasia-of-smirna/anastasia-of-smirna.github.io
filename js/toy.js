import {retry} from './network.js'
import * as T from '../vendor/three.module.min.js'
const el=document.getElementById('toy'),line=document.createElement('div')
line.className='filament';document.body.append(line)
const info={items:[{"name": "Blender", "mid": [-0.020210365099566308, -0.38809118816604865, 0.0042798928916454315], "top": [-7.881114635751608e-10, 0.0028076851094549753, 2.0201521775581203e-10]}, {"name": "Python", "mid": [0.001297719389587254, -0.3888881825781488, 0.0024471740395604763], "top": [-1.0199239617552408e-10, 0.0018144567414328776, 1.6252436097767796e-10]}, {"name": "Unity", "mid": [-0.24788115512241016, -0.3888881100075586, 9.67305492271392e-06], "top": [-1.9198568844314938e-08, 0.001814488227085781, 1.531500596810419e-10]}, {"name": "Figma", "mid": [0.0009182114879806302, -0.3900493120218252, 0.0010794845058933467], "top": [-4.1825566142826786e-10, 0.0006056140525163402, 1.426736146897373e-10]}, {"name": "OpenCV", "mid": [0.004138446763738396, -0.3886395799262183, 0.00022340856202236747], "top": [7.294193097360509e-11, 0.0021262936791463225, 1.1102756437336665e-10]}, {"name": "ai", "mid": [-0.0013082542202689507, -0.3887697957552873, -1.1671769928611742e-06], "top": [7.20708973315277e-11, 0.0019948039841027393, 1.2758640019013024e-10]}]}
const gpu=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
gpu.toneMapping=T.AgXToneMapping;gpu.toneMappingExposure=.76
const camera=new T.OrthographicCamera(-.465,.465,.465,-.465,.01,8),scene=new T.Scene()
camera.position.z=3
el.append(gpu.domElement)
import {unpack as loadBinary} from './binary.js'
const unpack=k=>loadBinary('assets/toys/'+k+'.bin')
async function environment(){
 const raw=new Uint16Array(await unpack('env')),rgba=new Uint16Array(1024*512*4)
 for(let i=0,j=0;i<raw.length;i+=3,j+=4){rgba[j]=raw[i];rgba[j+1]=raw[i+1];rgba[j+2]=raw[i+2];rgba[j+3]=15360}
 const env=new T.DataTexture(rgba,1024,512,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const gen=new T.PMREMGenerator(gpu)
 scene.environment=gen.fromEquirectangular(env).texture
 scene.environmentIntensity=3.3;scene.environmentRotation.y=1.2863
 gen.dispose();env.dispose()
}
const hdr=environment(),loader=new T.TextureLoader()
async function material(key){
 const [map,normalMap,rm]=await Promise.all(['Base','Normal','RM'].map(k=>retry(()=>loader.loadAsync('assets/toys/'+key+k+'.webp'))))
 map.colorSpace=T.SRGBColorSpace
 const cap=key==='Brass'
 return new T.MeshPhysicalMaterial({map,normalMap,roughnessMap:rm,metalnessMap:rm,metalness:1,roughness:1,clearcoat:cap?0:.57,clearcoatRoughness:.12,clearcoatNormalMap:normalMap})
}
const brass=material('Brass')
async function mesh(k,mat){
 const [buf,m]=await Promise.all([unpack(k),mat])
 const g=new T.BufferGeometry(),n=new Uint32Array(buf,0,1)[0],v=new Int16Array(buf,4,8*n)
 for(const [name,off,size] of [['position',0,3],['normal',3,3],['uv',6,2]]){
  const a=new Float32Array(n*size)
  for(let i=0;i<n;i++)for(let j=0;j<size;j++)a[i*size+j]=v[8*i+off+j]/30000
  g.setAttribute(name,new T.BufferAttribute(a,size))
 }
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf,4+16*n),1))
 return new T.Mesh(g,m)
}
const models=[],render=()=>{if(model)gpu.render(scene,camera)}
let model,id=-1,angle=0,drag
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let visible=false,frame=0,last=0,elapsed=0,from=0
function schedule(){
 if(!frame&&model&&visible&&!document.hidden&&!drag&&!reduced.matches)
  frame=requestAnimationFrame(sway)
}
function resume(){
 from=angle;elapsed=0;last=0;schedule()
}
function sway(now){
 frame=0
 if(!visible||document.hidden||drag||reduced.matches)return
 if(!last)last=now
 if(now-last>=32){
  elapsed+=Math.min(now-last,100)/1000
  last=now
  const t=elapsed,phase=t*(.83+.025*id)
  const idle=5*Math.sin(phase)+1.1*Math.sin(phase*.47)
  const blend=1-Math.exp(-.58*t*t)
  turn(from*(1-blend)+idle*blend)
 }
 schedule()
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;schedule()}).observe(el)
document.addEventListener('visibilitychange',()=>{last=0;schedule()})
reduced.addEventListener('change',resume)
async function show(i){
 id=i;const {name,mid,top}=info.items[i]
 el.setAttribute('aria-busy','true')
 const [body,cap]=await (models[i]??=Promise.all([mesh(name,material(name)),mesh(name+'Cap',brass),hdr]))
 if(id!==i)return
 if(model)scene.remove(model)
 model=new T.Group();model.add(body,cap);scene.add(model)
 model.position.set(-mid[0],-mid[1],0)
 turn(0);resume();resize();el.setAttribute('aria-busy','false')
}
function resize(){
 const box=el.getBoundingClientRect(),w=Math.round(el.clientWidth*Math.min(devicePixelRatio+0.6,2.5))
 if(gpu.domElement.width!==w)gpu.setSize(w,w,false)
 if(!model)return
 const {mid,top}=info.items[id]
 line.style.left=(box.left+box.width*(.5+(top[0]-mid[0])/.93))+'px'
 line.style.height=(box.top+scrollY+box.height*(.5-(top[1]-mid[1])/.93)+2)+'px'
 render()
}
function turn(v){
 angle=Math.max(-30,Math.min(30,v))
 if(model)model.rotation.y=angle*Math.PI/180
 el.setAttribute('aria-valuenow',Math.round(angle));render()
}
el.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return
 el.setPointerCapture(e.pointerId);drag=[e.clientX,angle];el.classList.add('held')
}
el.onpointermove=e=>{if(drag&&el.hasPointerCapture(e.pointerId))turn(drag[1]+(e.clientX-drag[0])*85/el.clientWidth)}
el.onlostpointercapture=()=>{drag=null;el.classList.remove('held');resume()}
el.ondblclick=()=>{turn(0);resume()}
el.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();turn(e.key==='Home'?0:angle+(e.key==='ArrowLeft'?-5:5));resume()}}
new ResizeObserver(resize).observe(document.getElementById('stage'))
window.addEventListener('resize',resize)
document.fonts.ready.then(resize)
window.showOrnament=show