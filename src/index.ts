import type {UserConfig} from 'vite'
import type {ThemeObject} from 'vuepress/core'
import type {SearchEntry} from './types.ts'
import {prepareReading} from './reading.ts'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {markdownHintPlugin} from '@vuepress/plugin-markdown-hint'
import container from 'markdown-it-container'
import {mark} from '@mdit/plugin-mark'

// Share the same initial canvas and preference across dev and static HTML.
const appearanceHead: ['script'|'style', Record<string,string>, string][]=[
  ['script', {id:'track-appearance'}, `(function(){
    var root=document.documentElement, mode;
    if(root.hasAttribute('data-track-mode'))return;
    try{mode=localStorage.getItem('track-theme')}catch(e){}
    var dark=mode==='dark'||(mode!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
    root.dataset.trackMode=dark?'dark':'light';
    root.classList.toggle('dark',dark);
    (${prepareReading.toString()})()
  })()`],
  ['style', {id:'track-canvas'}, 'html{color-scheme:light;background:#f5f7fa}html.dark{color-scheme:dark;background:#10141b}']
]

export function trackTheme({site}:{site:string}):ThemeObject{
  if(!isAbsolute(site)) throw new TypeError('Expected absolute site module path')
  return {
    name:'vuepress-theme-track',
    clientConfigFile:fileURLToPath(new URL('./client.ts',import.meta.url)).replaceAll('\\','/'),
    alias:{'@track-site':site.replaceAll('\\','/')},
    plugins:[markdownHintPlugin({alert:true,injectStyles:false})],
    onInitialized(app){
      if(!app.env.isDev)app.siteData.head.unshift(...appearanceHead)
    },
    // VuePress dev serves a bare HTML shell before the client creates its head.
    extendsBundlerOptions(options){
      const vite=(options.viteOptions??={}) as UserConfig
      vite.plugins??=[]
      vite.plugins.push({
        name:'track-appearance',
        apply:'serve',
        transformIndexHtml(){
          return appearanceHead.map(([tag,attrs,children])=>({tag,attrs,children,injectTo:'head-prepend'}))
        }
      })
    },
    extendsPage(page){
      if(page.path==='/404.html')page.data.title=page.title='404 · 找不到这个页面'
    },
    extendsMarkdown(md){
      // The container typings use markdown-it's CJS definitions; VuePress uses ESM.
      md.use(container as unknown as (parser:typeof md, name:string)=>void,'center').use(mark)
      md.inline.ruler.before('text','bili',(state,silent)=>{
        const m=/^@\[bilibili\]\((BV[a-zA-Z0-9]{10})\)/.exec(state.src.slice(state.pos))
        if(!m)return false
        if(!silent)state.push('bili','',0).content=m[1]
        state.pos+=m[0].length
        return true
      })
      md.renderer.rules.bili=(tokens,i)=>'<VideoEmbed bid="'+tokens[i].content+'"/>'
    },
    async onPrepared(app){
      const entries:SearchEntry[]=app.pages.filter(p=>p.filePathRelative).map(p=>({
        title:p.title,path:p.path,
        text:p.contentRendered.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
      }))
      await app.writeTemp('search.js','export default '+JSON.stringify(entries))
    }
  }
}
