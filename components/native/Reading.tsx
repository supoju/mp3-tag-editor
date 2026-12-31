import {Section,Points,Faq} from '../Layout'
import type {NativeRouteProps} from './registry'
export function rich(text?:string){return text?.split(/(\[[^\]]+\]\([^)]+\))/g).map((piece,i)=>{let m=piece.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return m?<a key={i} href={m[2]}>{m[1]}</a>:piece})}
export function Reading({content:c}:Pick<NativeRouteProps,'content'>){return <article>{c.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} lead={rich(s.body)} className={i%2?'paper':'lemon'}>
{s.items&&<Points items={s.items.map(p=>({...p,body:rich(p.body)}))}/>}
{s.steps&&<Points ordered items={s.steps.map(p=>({...p,body:rich(p.body)}))}/>}
{s.id==='faq'&&<Faq items={(c.faq??[]).map(f=>({...f,answer:rich(f.answer)}))}/>}
{s.id==='return'&&c.ctas.map(a=><a key={a.label} className="ss-primary" href={a.href}>{a.label}</a>)}
</Section>)}</article>}
export default function Policy({content:c}:NativeRouteProps){return <><Section level={1} title={c.h1} lead={rich(c.heroText)}/><Reading content={c}/></>}
