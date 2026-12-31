// Preserve the original MPEG stream verbatim. ID3v2.3/4 text and front covers.
export const keys=['artist','title','album','year','genre','track','comment'] as const
export type Field=typeof keys[number]
export type Tags=Record<Field,string>
const ids=['TPE1','TIT2','TALB','TDRC','TCON','TRCK','COMM']
const bytes=(...a:number[])=>new Uint8Array(a)
const ascii=(s:string)=>new TextEncoder().encode(s)
function join(...parts:Uint8Array[]){const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let i=0;for(const p of parts){out.set(p,i);i+=p.length}return out}
const size=(p:Uint8Array,radix=128)=>p.reduce((v,b)=>v*radix+b,0)
const sync=(n:number)=>bytes(n>>21&127,n>>14&127,n>>7&127,n&127)
const decode=(p:Uint8Array,e=0)=>new TextDecoder(['windows-1252',p[0]===254?'utf-16be':'utf-16le','utf-16be','utf-8'][e]).decode(p).replace(/\0+$/,'')
function after(p:Uint8Array,e:number){const step=e===1||e===2?2:1;for(let i=0;i<p.length;i+=step)if(!p[i]&&(step===1||!p[i+1]))return p.subarray(i+step);return p.subarray(p.length)}
export const equal=(a:Uint8Array,b:Uint8Array)=>a.length===b.length&&a.every((v,i)=>v===b[i])
export function read(data:Uint8Array){
 const tags=Object.fromEntries(keys.map(k=>[k,''])) as Tags
 let cover:Uint8Array=new Uint8Array(),start=0,end=data.length
 const extra:Uint8Array[]=[]
 if(decode(data.subarray(-128,-125))==='TAG'){
 const v=data.subarray(-128);end-=128;tags.title=decode(v.slice(3,33));tags.artist=decode(v.slice(33,63));tags.album=decode(v.slice(63,93));tags.year=decode(v.slice(93,97));tags.comment=decode(v.slice(97,v[125]?127:125));if(!v[125]&&v[126])tags.track=String(v[126]);if(v[127]<255)tags.genre=String(v[127])}
 if(decode(data.slice(0,3))==='ID3'){
 const version=data[3],radix=version===4?128:256
 if(![2,3,4].includes(version))throw Error()
 start=10+size(data.slice(6,10));let i=10
 if(data[5]&64)i+=size(data.slice(10,14),radix)+(version===3?4:0)
 while(i<start&&data[i]){
 const short=version===2,n=short?3:4
 let id=decode(data.slice(i,i+n));if(short)id=({TP1:'TPE1',TT2:'TIT2',TAL:'TALB',TYE:'TDRC',TCO:'TCON',TRK:'TRCK',COM:'COMM',PIC:'APIC'} as Record<string,string>)[id]||id
 const len=size(data.slice(i+n,i+(short?6:8)),radix);i+=short?6:10
 if(i+len>start)throw Error()
 let p=data.subarray(i,i+len);i+=len
 if(data[5]&128)p=p.filter((v,j)=>v!==0||p[j-1]!==255)
 const e=p[0],field=keys[ids.indexOf(id==='TYER'?'TDRC':id)]
 if(field)tags[field]=decode(id==='COMM'?after(p.subarray(4),e):p.subarray(1),e)
 else if(id==='APIC'){const pic=short?p.subarray(4):after(p.subarray(1),0);if(!cover.length||pic[0]===3)cover=after(pic.subarray(1),e)}
 else if(/^[A-Z0-9]{4}$/.test(id))extra.push(frame(id,p))
 }
 if(version===4&&data[5]&16&&decode(data.slice(start,start+3))==='3DI')start+=10
 }
 const audio=data.subarray(start,end)
 let found=false
 for(let i=0;i<audio.length-3;i++){const h=audio[i+1],r=audio[i+2];if(audio[i]===255&&(h&230)===226&&(h&24)!==8&&(r&12)!==12&&(r>>4)!==15){found=true;break}}
 if(!found)throw Error()
 return {tags,audio,cover,extra}
}
function frame(id:string,p:Uint8Array){return join(ascii(id),sync(p.length),bytes(0,0),p)}
export function save(source:ReturnType<typeof read>,tags:Tags,cover:Uint8Array){
 const parts=keys.flatMap((k,i)=>tags[k]?[frame(ids[i],join(k==='comment'?bytes(3,101,110,103,0):bytes(3),ascii(tags[k])))]:[])
 if(cover.length)parts.push(frame('APIC',join(bytes(3),ascii(cover[0]===137?'image/png':'image/jpeg'),bytes(0,3,0),cover)))
 const body=join(...parts,...source.extra);if(body.length>=2**28)throw Error()
 const data=join(ascii('ID3'),bytes(4,0,0),sync(body.length),body,source.audio)
 const saved=read(data)
 if(!equal(saved.audio,source.audio)||!equal(saved.cover,cover)||keys.some(k=>saved.tags[k]!==tags[k]))throw Error()
 return {tags:saved.tags,blob:new Blob([data],{type:'audio/mpeg'})}
}
