import {Section,Points,Faq} from '../Layout'
import type {NativeRouteProps} from './registry'
export function rich(text?:string){return text?.split(/(\[[^\]]+\]\([^)]+\))/g).map((piece,i)=>{let m=piece.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return m?<a key={i} href={m[2]}>{m[1]}</a>:piece})}
function HomeList({entries, ordered}: {entries: {title:string; body:string}[]; ordered?:boolean}) {
  const List = ordered ? 'ol' : 'ul'
  return <div className="ss-set">
    <List className="ss-points" data-columns={entries.length === 4 ? 2 : 3}>
      {entries.map(p => <li key={p.title}>
        <div className="ss-flow">
          <p><strong className="ss-point-title">{rich(p.title)}</strong><br/>{rich(p.body)}</p>
        </div>
      </li>)}
    </List>
  </div>
}
export function Reading({content:c, home}:Pick<NativeRouteProps,'content'> & {home?:boolean}){return <article className={home ? 'ss-region ss-stack' : undefined}>
  {c.sections.map((s,i)=>{
    const tone = i%2 ? 'paper' : 'lemon'
    if(home){
    const children = <>
      {s.items&&<HomeList entries={s.items}/>}
      {s.steps&&<HomeList ordered entries={s.steps}/>}
      {s.id==='faq'&&<Faq items={(c.faq??[]).map(f=>({...f,answer:rich(f.answer)}))}/>}
      {s.id==='return'&&c.ctas.map(a=><a key={a.label} className="ss-primary" href={a.href}>{a.label}</a>)}
    </>
    return <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className={`ss-stack ${tone}`}>
      <div className="ss-sidebar">
        <div className="ss-flow"><h2 id={`${s.id}-title`}>{s.title}</h2></div>
        <div className="ss-flow"><p>{rich(s.body)}</p></div>
      </div>
      {s.id==='return' ? <div className="ss-cluster">{children}</div> : children}
    </section>
    }
    return <Section key={s.id} id={s.id} title={s.title} lead={rich(s.body)} className={i%2?'paper':'lemon'}>
{s.items&&<Points items={s.items.map(p=>({...p,body:rich(p.body)}))}/>}
{s.steps&&<Points ordered items={s.steps.map(p=>({...p,body:rich(p.body)}))}/>}
{s.id==='faq'&&<Faq items={(c.faq??[]).map(f=>({...f,answer:rich(f.answer)}))}/>}
{s.id==='return'&&c.ctas.map(a=><a key={a.label} className="ss-primary" href={a.href}>{a.label}</a>)}
</Section>
  })}
</article>}
export default function Policy({content:c}:NativeRouteProps){return <><Section level={1} title={c.h1} lead={rich(c.heroText)}/><Reading content={c}/></>}
