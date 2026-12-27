import './toy.js'
const icons=["assets/icons/Blender.webp","assets/icons/Python.webp","assets/icons/Unity.webp","assets/icons/Figma.webp","assets/icons/OpenCV.webp","assets/icons/ai.webp"]
const skills=[
 ['Blender',0,`<p><b>2026</b> Эти игрушки созданы с помощью GeoNodes и GPT Astra 6.3.</p><p><b>2019</b> Создание пропсов, рендеров, текстур. Blender, Substance Painter, Substance Designer.</p><a href="https://anastasia_of_smirna.artstation.com" target="_blank" rel="noopener" class="artstation"><svg aria-hidden="true" viewBox="0 0 32 28" width="24" height="21" fill="#13aff0"><path d="M0 20h21l4.5 7.7H6.3c-1.4 0-2.3-.6-3-1.8zM11 0h8c1.6 0 2.6.8 3.4 2.2l9 15.6c.8 1.4.8 2.6 0 4L28 27zM2 17 9.5 4l7.6 13z"/></svg>ArtStation ↗</a>`],
 ['Python',3,`<p><b>2020–2025</b> Полная автоматизация пайплайна создания и обработки 3D-меша, запекания текстур и сохранения в разные форматы данных.</p><p>Стек — Python (PyTorch, YOLO, NumPy, OpenCV, bpy).</p><a href="case.html">Смотреть кейс →</a>`],
 ['Unity',2,`<p><b>2020–2025</b> Написание API для Unity (мобильное приложение), кастомные Standard-шейдеры, обработка событий сцены, AR.</p>`],
 ['Графические редакторы',1,`<p><b>2020–2025</b> Figma</p><p><b>2017–2018</b> Сотрудничество с проектами ЭКСМО и ПостНаука (инфографика, иллюстрации, обложки для книг).</p><p><b>2016</b> Фриланс 2D (иллюстрация, реклама, дизайн — Photoshop, Illustrator).</p>`],
 ['R&D и другое',4,`<p><b>2025</b> Консультирование научных групп по вопросам использования CNN, написание небольших скриптов-обработчиков в средах Google Colab, помощь с разметкой и обучением данных.</p><p>Лекция по мотивации и обучению для студентов ВМедА.</p><details><summary>Опыт в ИТМО</summary><p><b>2014–2016</b> Аспирантура ИТМО (2 года, неоконченная). 05.11.07 Оптические и оптико-электронные приборы и комплексы.</p><p>Инженер-исследователь. Проектирование систем обработки данных (машинное зрение, OpenCV, LabVIEW).</p><p>Соавторство в патенте на изобретение № 2554596 «Баллистический гравиметр».</p><p><b>2013–2016</b> Организатор летних и сезонных Школ лазерных технологий Университета ИТМО (организация мероприятий и лекториев, подготовка магистрантов и аспирантов к преподаванию, проведение научно-популярных лекций).</p></details>`],
 ['AI',5,`<p><b>2026</b> Вместе с GPT Astra 6.3 создала меш в Blender и этот сайт.</p><p><b>2021–2025</b> Сбор и подготовка данных, обучение CNN-нейросетей (R-CNN, YOLO8n).</p>`]
]
const labels=['Blender','Python','Unity','Графика','R&D','AI']
const stage=document.querySelector('#stage'),toy=document.querySelector('#toy'),copy=document.querySelector('#copy'),choices=document.querySelector('#choices')
let active=0,start
function select(n,focus=false){
 active=(n+skills.length)%skills.length
 const [name,i,body]=skills[active]
 for(const [j,el] of [...choices.children].entries()){
 el.setAttribute('aria-selected',j===active);el.tabIndex=j===active?0:-1
 }
 stage.setAttribute('aria-labelledby','tab'+active)
 window.showOrnament(active)
 copy.innerHTML='<h1 class="'+(name.length>10?'long':'')+'">'+name+'</h1>'+body
 if(focus)choices.children[active].focus({preventScroll:true})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 
 copy.animate([{opacity:0,transform:'translateX(12px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'})
 }
}
labels.forEach((name,j)=>{
 const b=document.createElement('button');b.id='tab'+j;b.setAttribute('role','tab');b.setAttribute('aria-controls','stage')
 b.innerHTML='<img alt="" src="'+icons[j]+'">'+name
 b.onclick=()=>{select(j);if(matchMedia('(max-width:760px)').matches)stage.scrollIntoView({block:'nearest'})}
 choices.append(b)
})
choices.onkeydown=e=>{
 const offsets={ArrowRight:1,ArrowLeft:-1,Home:-active,End:5-active}
 if(e.key in offsets){e.preventDefault();select(active+offsets[e.key],true)}
}
stage.ontouchstart=e=>start=toy.contains(e.target)?null:e.touches[0]
stage.ontouchend=e=>{if(!start)return;const p=e.changedTouches[0],dx=p.clientX-start.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(p.clientY-start.clientY)*2)select(active-Math.sign(dx))}
select(0)