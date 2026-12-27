import {retry} from './network.js'
import * as T from '../vendor/three.module.min.js'
const loader=new T.TextureLoader()
export function lightCache(names,renderer){
 const sets=new Map()
 const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 function load(slot){
  if(!sets.has(slot)){
   const promise=Promise.all(names.map(async name=>{
    const map=await retry(()=>loader.loadAsync('assets/room/'+slot+'/'+name+'.webp?v=light2'))
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=anisotropy
    return [name,map]
   })).then(rows=>new Map(rows)).catch(err=>{sets.delete(slot);throw err})
   sets.set(slot,promise)
  }
  return sets.get(slot)
 }
 // Keep only the initial state and one other decoded set on mobile.
 function release(active){
  for(const [slot,job] of sets){
   if(slot===active||slot===0)continue
   sets.delete(slot)
   job.then(maps=>maps.forEach(texture=>texture.dispose()),()=>{})
  }
 }
 return {load,release}
}