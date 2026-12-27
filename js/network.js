/** Retry transient HTTP or network failures without delaying successful assets. */
export async function retry(load){
 for(let attempt=0;;attempt++){
  try{return await load()}
  catch(error){
   if(attempt>=2)throw error
   await new Promise(resolve=>setTimeout(resolve,450*3**attempt+Math.random()*250))
  }
 }
}
export function asset(url){
 return retry(async()=>{
  const res=await fetch(url)
  if(!res.ok)throw new Error('Не удалось загрузить '+url+' ('+res.status+')')
  return res
 })
}
