import {Plans,PlanCard,Section,Faq} from '../Layout'
import {rich} from './Reading'
import type {NativeRouteProps} from './registry'
import Purchase from './Purchase'
import {uiStringsFor} from '../../lib/ui-strings'
export default function PricingPage({content:c,config}:NativeRouteProps){const t=uiStringsFor(config.language);return <><Section level={1} title={c.h1} lead={rich(c.heroText)}/>{c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} lead={rich(s.body)} className={s.table?'lemon':'paper'}>
{s.items&&<Plans periods={{month:t.month,year:t.yearly}}>{s.items.map((p,i)=>{const a=c.ctas[i], [price,...terms]=p.body.split(' · ');return <PlanCard key={i} name={p.title} featured={!i} billing={i===1?'month':i===2?'year':undefined} price={price.split(' ')[0]} period={price.slice(price.split(' ')[0].length)} terms={terms.join(' · ')} action={i?<Purchase tier={a.product!} label={a.label} offline={t.notSelling}/>:<a className="ss-primary" href={a.href}>{a.label}</a>}/>})}</Plans>}
{s.table&&<div className="ss-scroll"><table><caption>{s.table.caption} {s.table.lastCheckedAt}</caption><thead><tr>{s.table.columns.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{s.table.rows.map((r,i)=><tr key={i}>{r.cells.map((x,j)=>j?<td key={j}>{rich(x)}</td>:<th scope="row" key={j}>{x}</th>)}</tr>)}</tbody></table></div>}
{s.id==='faq'&&<Faq items={(c.faq??[]).map(f=>({...f,answer:rich(f.answer)}))}/>}
</Section>)}</>}
