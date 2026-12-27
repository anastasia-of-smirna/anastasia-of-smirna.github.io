const lightTheme=true;let seed=572
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const $=id=>document.getElementById(id)
function surface(id,w,h){
 let a=$(id);a.width=w*3;a.height=h*3
 let c=a.getContext('2d');c.scale(3,3);return c
}
function box(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function line(c,x,y,X,Y,color,width=.6){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function gradient(g,...colors){colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
function graph(){
 let c=surface('graph',260,130)
 box(c,0,0,260,130,0,'#12161d')
 for(let i=0;i<260;i+=7)for(let j=0;j<130;j+=7)box(c,i,j,1,1,0,'#303540')
 let palette=['#cb8bf1','#86bdff','#ffb469','#6dd2ba','#f87f8c'],nodes=[]
 for(let k=0;k<6;k++){
 let count=[3,4,3,4,3,2][k]
 for(let j=0;j<count;j++)nodes.push({k,x:8+k*42,y:6+j*119/count+rand()*7,h:119/count-9,col:palette[Math.floor(rand()*5)]})
 }
 for(let a of nodes.filter(n=>n.k<5))for(let j=0;j<4;j++){
 let list=nodes.filter(n=>n.k===a.k+1+(a.k<4&&rand()<.16?1:0)),b=list[Math.floor(rand()*list.length)]
 let x=a.x+26,y=a.y+8+j*3,X=b.x,Y=b.y+8+rand()*(b.h-9)
 c.strokeStyle=palette[j]+'bf';c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+18,y,X-18,Y,X,Y);c.stroke()
 }
 for(let {x,y,h,col} of nodes){
 box(c,x,y,26,h,2,'#333944');box(c,x,y,26,5,1,col+'aa')
 for(let i=8;i<h-1;i+=4){box(c,x+4,y+i,9+rand()*10,1.6,1,'#191f27');for(let d of [0,26])box(c,x+d-1,y+i,2,2,1,col)}
 }
}
graph()
function mesh(bad){
 const c=bad?surface('broken',120,152):surface('clean',180,152)
 if(!bad){
 box(c,0,0,180,152,0,gradient(c.createLinearGradient(0,0,0,152),'#303645','#4a5260'))
 for(let i=-15;i<=15;i++){line(c,90+i*17,152,90+i*3,55,'#ffffff21');if(i>=0)line(c,0,55+i*i*.6,180,55+i*i*.6,'#ffffff24')}
 line(c,0,102,180,151,'#ef827c88');line(c,0,150,180,103,'#77cf9588')
 }
 const m=bad?30:72,n=bad?28:56,pts=[],r=bad?34:30
 for(let j=0;j<=n;j++){
 let v=(j/n-.5)*4,a=Math.min(Math.PI/2,Math.max(0,(Math.abs(v)-1)*Math.PI/2))
 let row=[]
 for(let i=0;i<=m;i++){
 let t=(i/m-.5)*Math.PI,noise=bad?(rand()-.5)*.24:0
 let rad=r*Math.cos(a)*(1+noise)
 let x=rad*Math.sin(t),y=r*Math.sign(v)*(Math.min(1,Math.abs(v))+Math.sin(a)),z=rad*Math.cos(t)
 if(bad){x+=Math.sin(v*5)*4+noise*29;y+=noise*35;z+=noise*22
 if(j<12){x-=7;y-=6}
 if(i===19&&j===10)x+=20
 if(i===3&&j===17)x-=17}
 row.push([x+(bad?60:90),y+75+z*.115,z])
 }
 pts.push(row)
 }
 function tri(a,b,d){
 let [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z,ex=d[0]-x,ey=d[1]-y,ez=d[2]-z
 let X=dy*ez-dz*ey,Y=dz*ex-dx*ez,Z=dx*ey-dy*ex
 let f=Math.round(134+98*(-.51*X-.73*Y+.45*Z)/(Math.hypot(X,Y,Z)||1))
 c.fillStyle=c.strokeStyle='rgb('+(f-8)+','+(f+1)+','+(f+12)+')';c.lineWidth=.55;c.beginPath();c.moveTo(x,y);c.lineTo(...b.slice(0,2));c.lineTo(...d.slice(0,2));c.closePath();c.fill();c.stroke()
 }
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
 if(bad&&(j===11||Math.hypot(i-18,j-17)<3+rand()*1.4||Math.hypot(i-10,j-8)<2.5||rand()<.03))continue
 let a=pts[j][i],b=pts[j][i+1],d=pts[j+1][i],e=pts[j+1][i+1]
 tri(a,b,d);tri(b,e,d)
 }
 if(!bad){
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
 let p=pts[j][i]
 for(let q of [i%9===5&&pts[j+1][i],j%7===0&&pts[j][i+1]])if(q)line(c,p[0],p[1],q[0],q[1],'#14233799',.72)
 }
 for(let [x,y,k] of [[164,16,'#85d6a1'],[148,10,'#81abff'],[133,21,'#ff9288']]){line(c,148,25,x,y,k,1.3);box(c,x-3,y-3,6,6,3,k)}
 }
}
mesh(true);mesh(false)
function scene(){
 let c=surface('scene',160,330)
 box(c,0,0,160,330,0,gradient(c.createLinearGradient(0,0,0,330),...(lightTheme?['#e28777','#ffb58d','#ffe3aa','#fff0c5','#da8166','#633942']:['#0b152c','#374e81','#ac8fa4','#ffbf8e','#323962','#0a1021'])))
 for(let i=0;i<140;i++){let r=rand()*1.6;box(c,rand()*160,rand()*179,r,r,1,'#fff9')}
 for(let k=0;k<4;k++){
 c.beginPath();c.moveTo(0,255)
 for(let x=0;x<=160;x+=2)c.lineTo(x,217+k*10-Math.abs(x-80)*.61-8*Math.sin(x*.08+k*4)-rand()*5)
 c.lineTo(160,255);c.fillStyle=(lightTheme?['#eba38399','#d67f66','#b35f51','#824349']:['#866f8899','#454868','#26304f','#151e39'])[k];c.fill()
 }
 function ellipse(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 let g=gradient(c.createRadialGradient(80,192,0,80,192,94),'#fff2bc','#ffbf7e77','#ffbe8100')
 ellipse(80,192,94,94,g)
 for(let j=0;j<400;j++)box(c,rand()*160,246+rand()*85,rand()*16,.6,0,'#ffa67430')
 for(let i=12;i>=0;i--)ellipse(80,251+i,68,17,i?(lightTheme?'#693a37':'#111828'):'#ffb67f')
 ellipse(80,250,67,16,gradient(c.createLinearGradient(13,0,147,0),'#36395b','#ffd7ad','#42476c'))
 ellipse(80,250,56,12,'#ffeecc');ellipse(80,250,54,11,'#454365')
 c.shadowBlur=35;c.shadowColor='#ffb272';ellipse(80,250,36,6,'#ffc598');c.shadowBlur=0
 // Shade the cylindrical body and both hemispheres with reflected sky and warm rim lights.
 for(let j=-207;j<=207;j++)for(let i=-99;i<=99;i++){
 let x=i/99,y=Math.sign(j)*Math.max(0,Math.abs(j)-108)/99,z=Math.sqrt(1-x*x-y*y)
 if(!z)continue
 let l=1.1-.48*z+.22*x-.26*y,s=Math.pow(Math.max(0,x*.52-y*.55+z*.65),44)+Math.exp(-Math.pow((x+.8)*15,2))*Math.max(0,1-2*Math.abs(y+.12))*.48
 let t=Math.pow(1-z,2)*1.6+Math.max(0,y)*.85
 c.fillStyle='rgb('+[(lightTheme?228:146)*l+220*s+210*t,(lightTheme?144:173)*l+210*s+99*t,(lightTheme?116:219)*l+180*s+36*t].join(',')+')'
 c.fillRect(80+i/3,150+j/3,.45,.45)
 }
}
scene()


document.body.style.setProperty('--photo','url('+document.querySelector('img').src+')')
const steps=[
 ['Загрузка','Пользователь отправляет фотографию из приложения. На сервер поступает один JPG-файл.'],
 ['Проверка','Нейросеть проверяет, подходит ли снимок для обработки. Если проверка пройдена, запускаются две ветки пайплайна.'],
 ['Генерация','ComfyUI создаёт текстуры и черновой меш с дефектами. Параллельно Python-скрипты запускают дополнительные нейросети.'],
 ['Сбор файлов','Обе ветки сохраняют результаты в общую папку. Из неё скрипт Blender забирает геометрию, текстуры и дополнительные данные.'],
 ['Blender','Скрипт на Python через bpy строит новый меш, запекает текстуры и экспортирует модель в glTF.'],
 ['Unity','Приложение получает модель .gltf и файл .json с параметрами. Unity показывает готовую капсулу в сцене.']
]
const nav=document.querySelector('nav'), links=$('links'), board=$('board')
nav.innerHTML=steps.map(([name],i)=>'<button data-step="'+i+'"><span>0'+(i+1)+'</span>'+name+'</button>').join('')
const routes=[['input','check',0,'.jpg'],['check','comfy',1,'.jpg'],['check','models',1,'.jpg'],['comfy','files',2,'.png','.obj'],['models','files',2,'data'],['files','blender',3,''],['blender','output',4,'.gltf','.json']]
let tracks=[],mobile
function draw(){
 let rect=board.getBoundingClientRect()
 mobile=matchMedia('(max-width:850px)').matches
 links.innerHTML='<defs><marker id="tip" markerWidth="7" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M1 1L6 4 1 7" stroke="#ffc497" fill="none" stroke-width="1.25"/></marker></defs>'
 tracks=[]
 const bounds=id=>{let r=$(id).getBoundingClientRect();return {x:r.left-rect.left,y:r.top-rect.top,w:r.width,h:r.height}}
 for(let [a,b,stage,...names] of routes){
 let p=bounds(a),q=bounds(b),gap=rect.width*.005
 let x=p.x+p.w+gap,y=p.y+p.h/2,X=q.x-gap,Y=q.y+q.h/2
 if(mobile){x=p.x+p.w/2;y=p.y+p.h+41;X=q.x+q.w/2;Y=q.y-(b==='files'?74:10)}
 let d=mobile?'M'+x+' '+y+' C'+x+' '+(y+Y)/2+' '+X+' '+(y+Y)/2+' '+X+' '+Y:
 'M'+x+' '+y+' C'+(x*.42+X*.58)+' '+y+' '+(x*.58+X*.42)+' '+Y+' '+X+' '+Y
 let g=document.createElementNS(links.namespaceURI,'g')
 g.innerHTML='<path d="'+d+'" stroke="#dba982" opacity=".8" stroke-width="1.35" marker-end="url(#tip)"/><g><circle r="3" fill="#ffcb93" style="filter:drop-shadow(0 0 4px orange)"/><g class="file"><path d="M-6 -8H2L6 -4V8H-6ZM2 -8V-4H6M-3 0H3M-3 4H1" fill="#2f2929" stroke="#ffd2a7" stroke-width="1.3"/></g></g>'
 links.append(g)
 let path=g.firstChild,len=path.getTotalLength(),mid=path.getPointAtLength(len/2)
 names.forEach((name,i)=>{
 if(!name)return
 let t=document.createElementNS(links.namespaceURI,'text')
 t.setAttribute('style','paint-order:stroke;stroke:#151c29;stroke-width:4px');t.textContent=name;t.setAttribute('class','file');t.setAttribute('text-anchor','middle')
 t.setAttribute('x',mid.x+(mobile?(a==='comfy'||b==='comfy'?-36:36):0));t.setAttribute('y',mid.y+(mobile?0:rect.width*.016)+i*(mobile?14:rect.width*.012))
 g.append(t)
 })
 tracks.push({stage,path,len,packet:g.children[1],count:names.length})
 }
 render()
}
let time=0,previous=-1,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,last=performance.now()
function render(){
 let stage=Math.floor(time)
 if(previous!==stage){
 document.querySelectorAll('[data-step]').forEach(el=>{el.classList.toggle('active',+el.dataset.step===stage);el.setAttribute('aria-pressed',+el.dataset.step===stage)})
 $('detail').textContent=steps[stage][1]
 previous=stage
 }
 Array.from(nav.children).forEach((el,i)=>el.style.setProperty('--progress',Math.min(1,Math.max(0,time-i))*100+'%'))
 for(let {stage:s,path,len,packet,count} of tracks){
 let active=s===stage,f=active?(time-s)*count:.5
 let p=path.getPointAtLength(len*(.08+.84*(f%1)))
 packet.setAttribute('transform','translate('+p.x+' '+p.y+')')
 packet.firstChild.style.opacity=active?1:0
 packet.lastChild.setAttribute('transform',mobile?'translate(-16 0)':'translate(0 -16) scale('+Math.min(1,board.clientWidth/1200)+')')
 packet.lastChild.style.opacity=active?Math.min(1,(1-f%1)*12,(f%1)*12):0
 }
}
function toggle(on){
 playing=on
 $('play').innerHTML='<svg viewBox="0 0 20 20"><path d="'+(on?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 2L18 10 5 18Z')+'"/></svg>'+(on?'Пауза':'Продолжить')
}
function jump(i,on){time=i;toggle(on);render()}
$('play').onclick=()=>toggle(!playing)
$('reset').onclick=()=>jump(0,true)
document.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>{
 let i=+el.dataset.step
 jump(i,el.id==='input')
 if(mobile&&el.closest('nav'))document.querySelector('.node.active').scrollIntoView({block:'center'})
})
function tick(now){
 if(playing&&!document.hidden){time=(time+Math.max(0,Math.min(100,now-last))/3800)%6;render()}
 last=now;requestAnimationFrame(tick)
}
toggle(playing);draw();document.fonts.ready.then(draw);window.addEventListener('resize',draw);requestAnimationFrame(tick)



