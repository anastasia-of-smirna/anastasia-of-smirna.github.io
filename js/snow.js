import {retry} from './network.js'
import * as T from '../vendor/three.module.min.js'
const frost='assets/room/frost.webp'
export async function snowWindow(renderer){
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
camera.position.z=1
const uniforms={time:{value:17},widthPx:{value:1},brightness:{value:1},high:{value:new T.Color()},low:{value:new T.Color()}}
const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform vec3 high,low;
 void main(){
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 gl_FragColor=vec4(mix(low,high,v.y)+(grain-.5)*.01,1.);
 }`
}))
scene.add(sky)
// Adaptation of the supplied Shadertoy 4cXGDs. Sample occupied cells once.
// Extra border cells wrap outside the visible disc.
let seed=537
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const points=[],params=[]
for(let k=0;k<6;k++)for(let i=1;i<=16;i++){
 const cell=1+1.5*i, count=Math.ceil(cell)+2
 for(let a=0;a<count;a++)for(let b=0;b<count;b++){
 if(random()>=.038)continue
 points.push((a+random())/count,(b+random())/count,i)
 params.push(random()-.5,random()-.5,k,random())
 }
}
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
geo.setAttribute('params',new T.Float32BufferAttribute(params,4))
const flakes=new T.Points(geo,new T.ShaderMaterial({
 uniforms,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec4 params;uniform float time,widthPx;
 varying float intensity,blur;
 void main(){
 float i=position.z,k=params.z,x=params.x,y=params.y;
 float cell=1.+1.5*i;
 float span=(ceil(cell)+2.)/cell;
 float phase=time*2.5+params.w*6.283;
 vec2 drift=.7/cell*(vec2(x*sin(y),y)*sin(phase)+vec2(y,x)*cos(phase));
 float down=1.1*time/i+.018*sin(time*.4+k+i*20.);
 vec2 uv=fract(position.xy-vec2(.05*sin((time+k*6185.)*.6+i)/i,down)/span)*span+.5*(1.-span)+drift;
 gl_Position=vec4(uv*2.-1.,0.,1.);
 float size=widthPx*.86/(cell*(15.+x*6.3));
 blur=1.-smoothstep(2.,8.,i);
 gl_PointSize=max(2.8,size*(1.6+blur));
 intensity=(x+1.)*.65*min(1.,size*.85)*(1.-.36*blur);
 }`,
 fragmentShader:`uniform float brightness;varying float intensity,blur;
 void main(){
 float d=length(gl_PointCoord*2.-1.);
 float shape=mix(1.-smoothstep(.14,.86,d),exp(-5.*d*d),blur);
 gl_FragColor=vec4(1.,.98,.96,shape*intensity*brightness);
 }`
}))
flakes.frustumCulled=false
scene.add(flakes)
const target=new T.WebGLRenderTarget(640,640)
uniforms.widthPx.value=640
uniforms.high.value.set('#091326').convertLinearToSRGB()
uniforms.low.value.set('#526983').convertLinearToSRGB()
uniforms.brightness.value=1.1
const ice=await retry(()=>new T.TextureLoader().loadAsync(frost))
return {sky:target.texture,ice,draw(dt){
 uniforms.time.value+=dt*.49
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
}}
}