export function mountDial(read, write){
 const dial=document.querySelector('#dial')
 const tree=dial.querySelector('#firSwitch'),fire=dial.querySelector('#fireSwitch'),master=dial.querySelector('#master')
 const lamp=dial.querySelector('#lampSwitch')
 const garland=dial.querySelector('#garlandSwitch')
 const ready=s=>s.hearth&&(!lamp||s.lampOn)
 const canUseGarland=s=>garland?.hasAttribute('data-independent')||ready(s)
 const allOn=s=>s.fir&&ready(s)&&(!garland||s.garlandOn)
 function update(){
  const state=read(),{fir,hearth,lampOn}=state,full=allOn(state)
  if(garland){
   garland.disabled=!canUseGarland(state)
   garland.title=garland.disabled?'Сначала включите камин и лампу':'Настенная гирлянда'
   garland.setAttribute('aria-pressed',String(state.garlandOn))
  }
  if(lamp){


   lamp.setAttribute('aria-pressed',String(lampOn))
  }
  tree.setAttribute('aria-pressed',String(fir))
  fire.setAttribute('aria-pressed',String(hearth))
  dial.classList.toggle('full',full)
  master.textContent=full?'OFF':'ON'
  master.setAttribute('aria-checked',String(full))
  master.title=full?'Погасить всё':'Включить всё'
 }
 function change(key){
  const next=read()
  if(key==='garlandOn'&&!canUseGarland(next))return
  if(key==='all'){
   next.fir=next.hearth=!allOn(next)
   if(lamp)next.lampOn=next.hearth
  }
  else next[key]=!next[key]

  if(garland&&(key==='all'||!canUseGarland(next)))next.garlandOn=ready(next)
  write(next)
  update()
 }
 if(garland)garland.onclick=()=>change('garlandOn')
 if(lamp)lamp.onclick=()=>change('lampOn')
 tree.onclick=()=>change('fir')
 fire.onclick=()=>change('hearth')
 master.onclick=()=>change('all')
 update()
 dial.hidden=false
 change.refresh=update
 return change
}