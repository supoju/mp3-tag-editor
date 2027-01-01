import Measurement from "../Measurement"
import type {NativeRouteProps} from './registry'
import Editor from './Editor'
import {Reading,rich} from './Reading'
import {uiStringsFor} from '../../lib/ui-strings'
export default function HomePage({content,config}:NativeRouteProps){return <><div data-clarity-mask="true" className="ss-hero ss-container ss-stack"><h1>{content.h1}</h1><Editor t={uiStringsFor(config.language)}/><Measurement/><div className="ss-intro"><p>{rich(content.heroText)}</p></div></div><Reading content={content} home/></>}
