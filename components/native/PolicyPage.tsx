import type {NativeRouteProps} from './registry'
import {Section} from '../Layout'
import {rich,Reading} from './Reading'
export default function PolicyPage({content:c}:NativeRouteProps){return <><Section level={1} title={c.h1} lead={rich(c.heroText)}/><article className="paper"><Reading content={c}/></article></>}
