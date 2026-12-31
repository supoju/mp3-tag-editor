'use client'
import {track} from '../../lib/shipsite-events'
import {useMemo,useState,useRef,useEffect} from 'react'
import {keys,type Field} from '../../lib/mp3'
import {useURL,useEditor,type Copy} from './useEditor'
import type {UiStrings} from '../../lib/ui-strings'
function Result({copy:c,t}:{copy:Copy,t:UiStrings}){
 const url=useURL(c.blob)
 const [download,setDownload]=useState<Blob>()
 const [received,setReceived]=useState<Blob>()
 return <article className="ss-stack done"><strong>{c.name}</strong><div className="ss-cluster"><mark>✓ {t.audioMatch}</mark><mark>✓ {t.coverMatch}</mark></div><div className="ss-cluster"><audio controls preload="metadata" src={url||undefined}/>{url&&<a className="ss-primary" href={url} download={c.name} onClick={()=>{setDownload(c.blob);track('export',{sample:c.sample,format:'mp3'})}} data-tool-download="mp3">{t.download}</a>}{download===c.blob&&(received===c.blob?<span role="status">Receipt confirmed</span>:<button className="ss-secondary" onClick={()=>{setReceived(c.blob);track('receipt_confirmed',{sample:c.sample})}}>I received the MP3</button>)}</div><div className="ss-scroll"><table><thead><tr>{[t.field,t.original,t.target,t.saved].map(v=><th key={v}>{v}</th>)}</tr></thead><tbody>{keys.filter(k=>c.original[k]||c.tags[k]).map(k=><tr key={k}><th>{t[k]}</th><td>{c.original[k]||t.none}</td><td>{c.target[k]||t.none}</td><td>{c.tags[k]||t.none}</td></tr>)}</tbody></table></div></article>
}
export default function Editor({t}:{t:UiStrings}){
 const e=useEditor(t),ready=e.songs.length>0,[drag,setDrag]=useState(false)
 const songsInput=useRef<HTMLInputElement>(null),coverInput=useRef<HTMLInputElement>(null)
 // Native file pickers can complete before React attaches change handlers.
 useEffect(()=>{
  for(const input of [songsInput.current,coverInput.current]){
   if(input?.files?.length)input.dispatchEvent(new Event('change',{bubbles:true}))
  }
 },[])
 const art=e.picture??e.songs[0]?.source.cover
 const url=useURL(useMemo(()=>art?.length?new Blob([new Uint8Array(art)]):undefined,[art]))
 function selectSongs(input:HTMLInputElement){
  const files=Array.from(input.files||[])
  if(!files.length)return
  input.value=''
  void e.open(files)
 }
 function field(k:Field){return <label key={k} className="ss-field">{t[k]}<input disabled={e.saving||(ready&&!!e.busy)} data-tool-input={k} name={k} value={e.values[k]} placeholder={e.mixed(k)&&e.edits[k]===undefined?t.different:undefined} onChange={ev=>e.edit(k,ev.target.value)}/></label>}
 return <div className="ss-tool ss-stack" data-tool="tags" data-capability="tags" data-operation="tags" data-shipsite-sample={e.sample||undefined} data-state={e.state}>
 <label data-primary-upload className={'ss-drop ss-stack'+(drag?' drag-over':'')} onDragOver={ev=>{ev.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={ev=>{ev.preventDefault();setDrag(false);void e.open(Array.from(ev.dataTransfer.files))}}>
 <input disabled={e.saving} ref={songsInput} type="file" multiple accept="audio/mpeg,.mp3" name="songs" data-tool-input="songs" onInput={ev=>selectSongs(ev.currentTarget)} onChange={ev=>selectSongs(ev.currentTarget)}/>
 {!ready&&<svg width="36" height="36" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M16 22V4m-8 8 8-8 8 8M4 20v7h24v-7"/></svg>}
 <strong>{ready?e.songs.map(s=>s.name).join(', '):t.drop}</strong><span className={ready?'ss-secondary':'ss-primary'}>{t.songs}</span></label>
 <div className="ss-fields">{keys.slice(0,3).map(field)}</div><div className="ss-cluster">{url&&<img alt={t.coverAlt} width="68" height="68" src={url}/>}<label className="ss-secondary artPick">{url?t.replace:t.cover}<input disabled={e.saving} ref={coverInput} type="file" accept="image/jpeg,image/png" name="cover" data-tool-input="cover" onChange={ev=>{void e.image(ev.target.files?.[0]);ev.target.value=''}}/></label>{(url||e.songs.some(s=>s.source.cover.length))&&<button disabled={!!e.busy} className="ss-secondary" onClick={()=>e.replaceArt(new Uint8Array())}>{t.removeCover}</button>}<button disabled={!!e.busy} className="ss-secondary" onClick={e.reset}>{t.reset}</button></div><details><summary>{t.more}</summary><div className="ss-fields">{keys.slice(3).map(field)}</div></details>
 <div className="ss-cluster"><button className="ss-primary" data-jtbd-action="tags" data-tool-run="tags" disabled={!!e.busy} onClick={e.run}>{e.busy||t.run}</button></div>
 <div data-tool-output="tags" data-state={e.state} className="ss-stack">
 {e.error&&<p role="alert">{e.error}</p>}
 {e.results.length>0&&<><h2>{!e.current&&t.previous}{t.results}</h2>{e.results.map((c,i)=><Result key={i} copy={c} t={t}/>)}</>}</div>
 {(!ready||e.sample)&&<div className="ss-cluster" data-shipsite-sample><b>{t.sampleLabel}</b><span>{t.example}</span><button disabled={!!e.busy} className="ss-secondary" onClick={()=>e.open()}>{t.sample}</button></div>}
 </div>
}
