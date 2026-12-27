// Adapted from "3D Fire" by @XorDev, https://mini.gmshaders.com/p/turbulence
varying vec2 v;
uniform sampler2D base,depthMap;
uniform sampler2D skyMap,iceMap;
uniform mat4 toRoom;
uniform vec3 eye;
uniform mat4 world,inv;
uniform float time,power;
// Sparks adapted from Jan Mróz (jaszunio15), CC BY 3.0
// https://creativecommons.org/licenses/by/3.0/
// World-space paths replace the UV grid. Keep the elongated core and softer bloom.
uniform vec4 sparks[14];
vec3 fireParticles(vec3 ray,float limit){
 vec3 light=vec3(0.);
 for(int i=0;i<14;i++){
  vec3 rel=sparks[i].xyz-eye;
  float z=dot(rel,ray);
  if(z<=0. || z>=limit || sparks[i].w<=0.)continue;
  vec3 d=rel-z*ray;
  if(dot(d,d)>.0005)continue;
  vec2 point=vec2(dot(d,world[0].xyz),dot(d,world[1].xyz));
  float tilt=.28*sin(time*4.+float(i)*7.);
  point.x+=point.y*tilt;
  float size=.00175+.00052*sin(float(i)*11.);
  float core=length(point*vec2(1.6,.5))/size;
  float bloom=length(point*vec2(.8,.5))/size;
  light+=sparks[i].w*vec3(1.,.4,.05)*
    (1.5*(1.-smoothstep(.6,3.,core))+.8*pow(1.-smoothstep(0.,6.,bloom),3.));
 }
 return light;
}

vec3 flame(vec3 ray,float limit){
 vec3 center=vec3(0.,.69,.118), halfSize=vec3(.35,.31,.222);
 vec3 a=(center-halfSize-eye)/ray,b=(center+halfSize-eye)/ray;
 vec3 lo=min(a,b),hi=max(a,b);
 float z=max(max(lo.x,lo.y),max(lo.z,0.));
 float end=min(min(hi.x,hi.y),min(hi.z,limit));
 if(z>=end || power<=0.)return vec3(0.);
 vec3 embers=fireParticles(ray,limit);
 float sum=0., t=time*.43;
 for(int i=0;i<50;i++){
  if(z>=end)break;
  vec3 q=eye+z*ray-center;
  float h=(q.y+.286)/(.12+.395*power);
  vec3 p=vec3(q.x*12.,h*3.85-1.45,q.z*13.);
  p.x+=.26*sin(2.1*p.y-6.*t+1.5*p.x);
  p.z+=.25*cos(2.*p.x+t*2.);
  p.y+=abs(q.x)*5.4+.31*sin(5.*t+p.x*2.);
  float f=2.;
  for(int j=0;j<4;j++){
   p+=cos((p.yzx-vec3(t*10.,t,f))*f)/f;
   f/=.6;
  }
  p.x-=1.63*clamp(floor(p.x/1.63+.5),-1.,1.);
  p.xz*=mat2(cos(p.y*.5+vec4(0,33,11,0)))/max(p.y*.1+1.,.1);
  float d=.01+abs(length(p.xz)+p.y*.3-.5)/7.;
  float mask=smoothstep(0.,.12,h)*(1.-smoothstep(.57,1.08,h))
    *(1.-smoothstep(.23,.34,abs(q.x)))*(1.-smoothstep(.145,.22,abs(q.z)));
  sum+=mask/d;
  z+=.0028+d*.078;
 }
 float heat=sum*.00193*min(1.,power*2.);
 return embers+tanh(heat*vec3(2.2,.54,.105))*vec3(3.,1.4,.68)*min(heat*1.32,1.);
}
void main(){
 float dep=texture2D(depthMap,v).x;
 vec4 view=inv*vec4(2.*v-1.,dep*2.-1.,1.);
 vec3 delta=mat3(world)*(view.xyz/view.w);
 vec3 pos=eye+delta;

 vec4 bg=texture2D(base,v);
 // Reproject the visible pane only, preserving the baked rim and foreground.
 vec3 w=(toRoom*vec4(pos,1.)).xyz-vec3(1.9444,1.778,-1.5381);
 vec2 disc=vec2(dot(w.xz,vec2(.809017,.587785)),w.y)/.796;
 if(abs(dot(w.xz,vec2(-.587785,.809017)))<.001 && dot(disc,disc)<1.001){
  vec2 uv=.5+.5*disc;
  vec4 ice=texture2D(iceMap,uv);
  vec3 sky=mix(texture2D(skyMap,uv).rgb,ice.rgb,.85*ice.a);
  bg.rgb=sRGBTransferEOTF(vec4(sky,1.)).rgb;
 }
 vec3 ray=normalize(delta);
 vec3 s=vec3(0.,.59,.15)-eye;
 vec3 r=s-ray*clamp(dot(ray,s),0.,length(delta));
 float flicker=power*(1.+.085*sin(8.*time)+.05*sin(17.3*time)+.055*cos(5.3*time));
 vec3 light=flame(ray,length(delta))+vec3(.197,.042,.005)*flicker*exp(-16.*dot(r,r));
 gl_FragColor=vec4(mix(bg.rgb,vec3(1.),1.-exp(-light*1.24)),bg.a);
 #include <colorspace_fragment>
}