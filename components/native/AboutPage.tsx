import type {NativeRouteProps} from './registry'
import {Section} from '../Layout'
import {rich} from './Reading'
export default function AboutPage({content:c}:NativeRouteProps){return <><Section level={1} title={c.h1} lead={rich(c.heroText)}/><article className="paper">{c.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} className={i===1?'lemon':'paper'} lead={rich(s.body)}/>)}</article></>}
