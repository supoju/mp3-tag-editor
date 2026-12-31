import type {NativeRouteProps} from './registry'
import {Section} from '../Layout'
import {rich,Reading} from './Reading'
import {uiStringsFor} from '../../lib/ui-strings'
import ContactForm from './ContactForm'
export default function ContactPage({content:c,config}:NativeRouteProps){return <><Section level={1} title={c.h1} lead={rich(c.heroText)}><ContactForm t={uiStringsFor(config.language)}/></Section><Reading content={c}/></>}
