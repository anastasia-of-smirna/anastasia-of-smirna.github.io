import {asset} from './network.js'
export async function unpack(url){
 const response=await asset(url)
 if(!response.ok)throw Error('Не удалось загрузить '+url)
 return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

// Five delta-coded vertex channels followed by delta-coded triangle indices.
export async function geometry(name,count,length){
 const bytes=new Uint8Array(await unpack('assets/room/'+name+'.bin?v=light2'))
 let cursor=0
 function delta(){
  let n=0,shift=0,b
  do{
   if(cursor>=bytes.length||shift>28)throw Error('Invalid geometry: '+name)
   b=bytes[cursor++];n|=(b&127)<<shift;shift+=7
  }while(b&128)
  return (n>>>1)^-(n&1)
 }
 const raw=new ArrayBuffer(count*10+length*4)
 const v=new Int16Array(raw,0,count*5)
 for(let c=0;c<5;c++){
  let prev=0
  for(let i=0;i<count;i++)v[i*5+c]=(prev+=delta())
 }
 const index=new DataView(raw,count*10)
 let prev=0
 for(let i=0;i<length;i++)index.setUint32(i*4,prev+=delta(),true)
 return raw
}