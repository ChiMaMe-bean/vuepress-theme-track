import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {markdownHintPlugin} from '@vuepress/plugin-markdown-hint'
import container from 'markdown-it-container'
import {mark} from '@mdit/plugin-mark'

export function trackTheme({site}){
  if(!isAbsolute(site)) throw new TypeError('Expected absolute site module path')
  return {
    name:'vuepress-theme-track',
    clientConfigFile:fileURLToPath(new URL('./client.js',import.meta.url)).replaceAll('\\','/'),
    alias:{'@track-site':site.replaceAll('\\','/')},
    plugins:[markdownHintPlugin({alert:true,injectStyles:false})],
    extendsPage(page){
      if(page.path==='/404.html')page.data.title=page.title='404 · 找不到这个页面'
    },
    extendsMarkdown(md){
      md.use(container,'center').use(mark)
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
      const entries=app.pages.filter(p=>p.filePathRelative).map(p=>({
        title:p.title,path:p.path,
        text:p.contentRendered.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
      }))
      await app.writeTemp('search.js','export default '+JSON.stringify(entries))
    }
  }
}
