<script setup lang="ts">
import {computed,ref,nextTick,onMounted,onUnmounted,watch} from 'vue'
import {Content,onContentUpdated,usePageData,useRouter,withBase} from 'vuepress/client'
import pages from '@temp/search.js'
import {Home,Download,ChapterLinks,brand,logo,github,Footer,downloadPath,navigation,currentLink,orderChapters} from '@track-site'
import NotFound from './NotFound.vue'
import GitHubMark from './GitHubMark.vue'
import TrackIcon from './TrackIcon.vue'
import {press} from './press.ts'
import BackToTop from './BackToTop.vue'
import './motion.css'
const page=usePageData()
const router=useRouter()
const missing=computed(()=>page.value.frontmatter.layout==='NotFound'||page.value.path==='/404.html')

// Keep native browser behavior for downloads, external links and modified clicks.
const routes=new Set(pages.map(p=>encodeURI(decodeURI(withBase(p.path)))))
function navigate(event:MouseEvent){
 const link=(event.target as Element).closest<HTMLAnchorElement>('a[href]')
 if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
   event.shiftKey || event.altKey || link.hasAttribute('download') || (link.target && link.target!=='_self'))return
 const url=new URL(link.href)
 if(url.origin!==location.origin || !routes.has(url.pathname))return
 if(url.pathname===location.pathname){
   if(url.hash || url.search!==location.search && !link.matches('.brand'))return
   event.preventDefault()
   dialog.value?.close()
   if(location.hash || location.search!==url.search)router.replace(url.pathname.slice(withBase('/').length-1)+url.search)
   window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   return
 }
 event.preventDefault()
 const base=withBase('/')
 router.push(url.pathname.slice(base.length-1)+url.search+url.hash).catch(()=>location.assign(url.href))
}
const navigated=ref(false)
watch(()=>page.value.path,()=>{navigated.value=true})
const home=computed(()=>page.value.path==='/')
const download=computed(()=>page.value.path===downloadPath)
// Preserve the heading tree, including manuals that use ### for both 3.3 and 3.3.1.
type Header = NonNullable<typeof page.value.headers>[number]
type OutlineRow = Header & {depth:number}
function outlineRows(headers:Header[]=[],depth=0):OutlineRow[]{
 const rows:OutlineRow[]=[]
 let section=''
 for(const h of headers){
   const number=h.title.match(/^\d+(?:\.\d+)+(?=\s)/)?.[0]
   const child=section && number?.startsWith(section+'.')
   if(!child)section=number||''
   const level=child?depth+1:depth
   rows.push({...h,depth:level},...outlineRows(h.children,level+1))
 }
 return rows
}
const outline=computed(()=>outlineRows(page.value.headers))
const drawer=ref<HTMLDialogElement>()
const siteMenu=ref<HTMLDialogElement>()
const menuOpen=ref(false)
const primaryLinks=navigation.filter(item=>item[3]!=='more')
const moreLinks=navigation.filter(item=>item[3]==='more')
const moreMenu=ref<HTMLDetailsElement>()
function closeMore(){
 if(moreMenu.value)moreMenu.value.open=false
}
function dismissMore(event:Event){
 if(!moreMenu.value?.contains(event.target as Node))closeMore()
}
function escapeMore(){
 closeMore()
 moreMenu.value?.querySelector('summary')?.focus()
}
const current=computed(()=>missing.value?'':currentLink(page.value.path))
type Panel = 'sections'|'outline'
const panel=ref<Panel>('sections')
async function openPanel(name:Panel){
 panel.value=name
 await nextTick()
 if(!drawer.value)return
 drawer.value.showModal()
 drawer.value.scrollTop=0
}
function selectLink(e:MouseEvent){
 if((e.target as Element).closest('a'))drawer.value?.close()
}
const chaptersInOrder=orderChapters(pages)
const index=computed(()=>chaptersInOrder.findIndex(p=>p.path===page.value.path))
const photo=ref<HTMLDialogElement>(),src=ref('')
const article=ref<HTMLElement>()
function enableZoom(){
 const images=article.value?.querySelectorAll<HTMLImageElement>('img:not(a img,dialog img)')||[]
 images.forEach((img,i)=>{
   img.tabIndex=0
   img.setAttribute('role','button')
   img.setAttribute('aria-haspopup','dialog')
   img.setAttribute('aria-label','放大'+(img.alt||('插图 '+(i+1))))
 })
}
onMounted(enableZoom)
onContentUpdated(enableZoom)
function zoom(e:KeyboardEvent|MouseEvent){
 if(e.target instanceof HTMLImageElement&&!e.target.closest('a')){
   if(e instanceof KeyboardEvent){
     if(e.key!=='Enter'&&e.key!==' ')return
     e.preventDefault()
   }
   src.value=e.target.src
   photo.value?.showModal()
 }
}
const dark=ref(false),dialog=ref<HTMLDialogElement>(),query=ref(''),desktop=ref<MediaQueryList|null>(null)
const results=computed(()=>{
 const q=query.value.trim().toLowerCase()
 return pages.filter(x=>(x.title+x.text).toLowerCase().includes(q)).map(x=>{
 const pos=x.text.toLowerCase().indexOf(q)
 return {...x,snippet:q&&pos>=0?x.text.slice(Math.max(0,pos-15),pos+42):''}
 })
})
let modeTransition:ViewTransition|null=null,fadeTimer:ReturnType<typeof setTimeout>|undefined
function toggleMode(event:MouseEvent){
 const value=!dark.value
 modeTransition?.skipTransition()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return setMode(value)
 if(!document.startViewTransition){
   clearTimeout(fadeTimer)
   document.body.classList.add('track-fade')
   setMode(value)
   fadeTimer=setTimeout(()=>document.body.classList.remove('track-fade'),300)
   return
 }
 const box=(event.currentTarget as HTMLElement).getBoundingClientRect()
 const root=document.documentElement
 root.style.setProperty('--mode-x',(box.left+box.width/2)+'px')
 root.style.setProperty('--mode-y',(box.top+box.height/2)+'px')
 const x=box.left+box.width/2,y=box.top+box.height/2
 root.style.setProperty('--mode-radius',Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+'px')
 root.classList.add('track-mode')
 const transition=document.startViewTransition(()=>setMode(value))
 modeTransition=transition
 transition.finished.finally(()=>{
   if(modeTransition!==transition)return
   modeTransition=null
   root.classList.remove('track-mode')
   root.style.removeProperty('--mode-x')
   root.style.removeProperty('--mode-y')
   root.style.removeProperty('--mode-radius')
 })
}
function setMode(value:boolean,save=true){
 dark.value=value
 const mode=value?'dark':'light'
 document.documentElement.dataset.trackMode=mode
 document.documentElement.classList.toggle('dark',value)
 document.body.classList.toggle('dark',value)
 if(save){
   try{localStorage.setItem('track-theme',mode)}catch{/* Storage may be disabled. */}
 }
}
onMounted(()=>{
 let mode:string|null|undefined=document.documentElement.dataset.trackMode
 if(!mode){
   try{mode=localStorage.getItem('track-theme')}catch{}
 }
 setMode(mode?mode==='dark':matchMedia('(prefers-color-scheme: dark)').matches,false)
 desktop.value=window.matchMedia('(min-width:1021px)')
 desktop.value.addEventListener('change',closePanel)
 desktop.value.addEventListener('change',closeMore)
 document.addEventListener('click',dismissMore)
 document.addEventListener('focusin',dismissMore)
})
function closePanel(){drawer.value?.close();siteMenu.value?.close()}
onUnmounted(()=>{
 desktop.value?.removeEventListener('change',closePanel)
 desktop.value?.removeEventListener('change',closeMore)
 document.removeEventListener('click',dismissMore)
 document.removeEventListener('focusin',dismissMore)
})
watch(()=>page.value.path,closeMore)
watch(()=>page.value.path,()=>{closePanel();dialog.value?.close();query.value='';enableZoom()},{flush:'post'})
</script>
<template>
<div class="track-shell" @pointerdown.capture="press" @click="navigate" :class="[{navigated},missing?'track-missing':home?'p0':download?'p2':'p1']">
<div class="bar"><div class="wrap">
<a class="brand" :href="withBase('/')"><img :src="withBase(logo)" alt="">{{brand}}</a>
<nav aria-label="站点导航">
 <a v-for="[name,href,icon] in primaryLinks" :key="href" :href="withBase(href)" :aria-current="current===href?'page':undefined"><TrackIcon v-if="icon==='download'" :name="icon"/>{{name}}</a>
 <details v-if="moreLinks.length" ref="moreMenu" class="more-nav" @keydown.esc.stop="escapeMore">
  <summary :class="{current:moreLinks.some(([,href])=>current===href)}">更多</summary>
  <div class="more-links">
   <a v-for="[name,href,icon] in moreLinks" :key="href" :href="withBase(href)"
      :aria-current="current===href?'page':undefined" @click="closeMore">
    <TrackIcon v-if="icon" :name="icon"/>{{name}}
   </a>
  </div>
 </details>
</nav>
<button id="search" aria-label="搜索文档" @click="dialog?.showModal()"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>搜索文档</span></button>
<button id="mode" aria-label="切换外观" @click="toggleMode" :aria-pressed="dark"></button>

<a v-if="github" class="github" :href="github" aria-label="GitHub" target="_blank" rel="noopener noreferrer">
 <GitHubMark/>
</a>
<button id="menu" aria-label="网站菜单" aria-haspopup="dialog" aria-controls="site-menu" :aria-expanded="menuOpen" @click="siteMenu?.showModal();menuOpen=true">
 <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/></svg>
</button>
</div></div>
<dialog id="site-menu" @close="menuOpen=false" class="drawer" ref="siteMenu" aria-labelledby="site-label" @click="($event.target as Element).closest('a') && siteMenu?.close()">
 <header><b id="site-label">网站菜单</b><button autofocus aria-label="关闭菜单" @click="siteMenu?.close()"><span>×</span></button></header>
 <a v-for="[name,href,icon] in navigation" :key="href" :href="withBase(href)" :aria-current="current===href?'page':undefined"><TrackIcon v-if="icon" :name="icon"/>{{name}}</a>
 <a v-if="github" :href="github" target="_blank" rel="noopener noreferrer"><GitHubMark/>GitHub ↗</a>
</dialog>
<NotFound v-if="missing" @search="dialog?.showModal()"/>
<Home v-else-if="home"/><Download v-else-if="download"/>
<main v-else class="wrap manual">
<aside class="chapter-side"><details open id="chapters"><summary><TrackIcon name="book"/>使用手册</summary>
<ChapterLinks/></details></aside>
<div class="reading-tools">
 <button id="sections" aria-haspopup="dialog" @click="openPanel('sections')">
 <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/></svg>手册章节</button>
 <button id="outline" v-if="outline.length" aria-haspopup="dialog" @click="openPanel('outline')">本页目录
 <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
</div>
<dialog ref="drawer" class="drawer" :class="{'from-right':panel==='outline'}" aria-labelledby="drawer-title" @click="selectLink">
 <header><b id="drawer-title"><TrackIcon :name="panel==='sections'?'book':'list'"/>{{panel==='sections'?'手册章节':'本页目录'}}</b>
 <button aria-label="关闭目录" @click="drawer?.close()"><span>×</span></button></header>
 <ChapterLinks v-if="panel==='sections'"/>
 <template v-else>
 <a v-for="h in outline" :key="h.slug" class="outline-link" :class="{'outline-root':!h.depth}" :style="{'--depth':h.depth}" :href="'#'+h.slug">{{h.title}}</a>
 </template>
</dialog>
<article :class="{anchored:router.currentRoute.value.hash}" :key="page.path" ref="article" @click="zoom" @keydown="zoom"><small>{{brand}}　/　使用手册</small>
<h1>{{page.title||'页面不存在'}}</h1>

<Content :class="{'same-heading':outline[0]?.title===page.title}"/>
<footer v-if="index>=0"><a v-if="index" :href="withBase(chaptersInOrder[index-1].path)">← {{chaptersInOrder[index-1].title}}</a>
<a v-if="index+1<chaptersInOrder.length" :href="withBase(chaptersInOrder[index+1].path)">{{chaptersInOrder[index+1].title}} →</a></footer>
<dialog aria-label="插图预览" class="photo" ref="photo" @click="photo?.close()"><img v-if="src" :src="src" alt="手册图片放大预览"></dialog>
</article>
<aside class="toc" v-if="page.headers?.length"><b><TrackIcon name="list"/>本页目录</b>
<a v-for="h in outline" :key="h.slug" class="outline-link" :class="{'outline-root':!h.depth}" :style="{'--depth':h.depth}" :href="'#'+h.slug">{{h.title}}</a></aside>
</main>
<footer class="wrap end"><Footer/></footer>
<BackToTop/>
<dialog ref="dialog"><header><b>全文搜索</b><button id="close" @click="dialog?.close()">关闭</button></header>
<input type="search" v-model="query" autofocus placeholder="搜索章节或正文" aria-label="全文搜索">
<div id="results"><a v-for="r in results" :href="withBase(r.path)" :key="r.path">{{r.title}}<br><small>{{r.snippet}}</small></a><p v-if="!results.length">没有匹配的内容</p></div>
</dialog></div>
</template>
