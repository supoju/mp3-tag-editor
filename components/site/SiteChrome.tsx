'use client'
import {usePathname} from 'next/navigation'
import {Header} from '../Layout'
import type {NativeRouteProps} from '../native/registry'
import {uiStringsFor} from '../../lib/ui-strings'
type Props=Pick<NativeRouteProps,'config'|'route'>
export function SiteHeader({config,currentPath}:Props&{currentPath?: string}){
 const path=usePathname() || currentPath
 const t=uiStringsFor(config.language)
 return <><a className="ss-skip" href="#main">{t.skip}</a><Header menuLabel={t.menu} brand={<a href="/" className="ss-cluster"><img src={config.brandLogo??undefined} width="36" height="36" alt=""/><b>{config.brandName}</b></a>} links={config.nav.map(link=><a key={link.href} href={link.href} aria-current={link.href===path?'page':undefined}>{link.label}</a>)}/></>
}
export function SiteFooter({config,route}:Props){return <footer className="ss-footer ss-lines" data-chrome="site"><div className="ss-container"><div className="ss-footer-columns">{config.footerGroups?.map(group=><div key={group.title} className="ss-stack"><b>{group.title}</b>{group.links.map(link=><a key={link.href} href={link.href} aria-current={route.path===link.href?'page':undefined}>{link.label}</a>)}</div>)}</div><div className="ss-footer-small">{config.footerNote}</div></div></footer>}
