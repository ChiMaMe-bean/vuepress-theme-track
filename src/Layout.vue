<script setup>
import {computed,ref,onMounted,onUnmounted,watch} from 'vue'
import {Content,onContentUpdated,usePageData,useRouter,withBase} from 'vuepress/client'
import pages from '@temp/search.js'
import {Home,Download,ChapterLinks,brand,logo,footer,downloadPath,navigation,currentLink,orderChapters} from '@track-site'
import NotFound from './NotFound.vue'
import './motion.css'
const page=usePageData()
const router=useRouter()
const missing=computed(()=>page.value.frontmatter.layout==='NotFound'||page.value.path==='/404.html')

// Keep native browser behavior for downloads, external links and modified clicks.
const routes=new Set(pages.map(p=>encodeURI(decodeURI(withBase(p.path)))))
function navigate(event){
 const link=event.target.closest('a[href]')
 if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
   event.shiftKey || event.altKey || link.hasAttribute('download') || (link.target && link.target!=='_self'))return
 const url=new URL(link.href)
 if(url.origin!==location.origin || url.pathname===location.pathname || !routes.has(url.pathname))return
 event.preventDefault()
 const base=withBase('/')
 router.push(url.pathname.slice(base.length-1)+url.search+url.hash).catch(()=>location.assign(url.href))
}
const home=computed(()=>page.value.path==='/')
const download=computed(()=>page.value.path===downloadPath)
function flatten(headers=[]){
 return headers.flatMap(h=>[h,...flatten(h.children)])
}
const outline=computed(()=>flatten(page.value.headers))
const drawer=ref()
// Chrome can delay :active during touch scrolling. Never cancel native gestures.
const vPress={
 mounted(el){
   const clear=()=>el.removeAttribute('data-pressed')
   el.addEventListener('pointerdown',e=>{
     if(e.isPrimary && e.button===0)el.setAttribute('data-pressed','')
   })
   for(const event of ['pointerup','pointercancel','pointerleave','lostpointercapture','blur'])
     el.addEventListener(event,clear)
 }
}
const siteMenu=ref()
const menuOpen=ref(false)
const current=computed(()=>missing.value?'':currentLink(page.value.path))
const panel=ref('sections')
function openPanel(name){
 panel.value=name
 drawer.value.showModal()
 drawer.value.scrollTop=0
}
function selectLink(e){
 if(e.target.closest('a'))drawer.value.close()
}
const chaptersInOrder=orderChapters(pages)
const index=computed(()=>chaptersInOrder.findIndex(p=>p.path===page.value.path))
const photo=ref(),src=ref('')
const article=ref()
function enableZoom(){
 const images=article.value?.querySelectorAll('img:not(a img,dialog img)')||[]
 images.forEach((img,i)=>{
   img.tabIndex=0
   img.setAttribute('role','button')
   img.setAttribute('aria-haspopup','dialog')
   img.setAttribute('aria-label','放大'+(img.alt||('插图 '+(i+1))))
 })
}
onMounted(enableZoom)
onContentUpdated(enableZoom)
function zoom(e){
 if(e.target.tagName==='IMG'&&!e.target.closest('a')){
   if(e.type==='keydown'){
     if(e.key!=='Enter'&&e.key!==' ')return
     e.preventDefault()
   }
   src.value=e.target.src
   photo.value.showModal()
 }
}
const dark=ref(false),dialog=ref(),query=ref(''),desktop=ref(null)
const results=computed(()=>{
 const q=query.value.trim().toLowerCase()
 return pages.filter(x=>(x.title+x.text).toLowerCase().includes(q)).map(x=>{
 const pos=x.text.toLowerCase().indexOf(q)
 return {...x,snippet:q&&pos>=0?x.text.slice(Math.max(0,pos-15),pos+42):''}
 })
})
let modeTransition,fadeTimer
function toggleMode(event){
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
 const box=event.currentTarget.getBoundingClientRect()
 const root=document.documentElement
 root.style.setProperty('--mode-x',(box.left+box.width/2)+'px')
 root.style.setProperty('--mode-y',(box.top+box.height/2)+'px')
 root.classList.add('track-mode')
 const transition=document.startViewTransition(()=>setMode(value))
 modeTransition=transition
 transition.finished.finally(()=>{
   if(modeTransition!==transition)return
   modeTransition=null
   root.classList.remove('track-mode')
   root.style.removeProperty('--mode-x')
   root.style.removeProperty('--mode-y')
 })
}
function setMode(value){
 dark.value=value
 document.body.classList.toggle('dark',value)
 localStorage.setItem('track-theme',value?'dark':'light')
}
onMounted(()=>{
 setMode((localStorage.getItem('track-theme')|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark')
 desktop.value=window.matchMedia('(min-width:1021px)')
 desktop.value.addEventListener('change',closePanel)
})
function closePanel(){drawer.value?.close();siteMenu.value?.close()}
onUnmounted(()=>desktop.value?.removeEventListener('change',closePanel))
watch(()=>page.value.path,()=>{closePanel();dialog.value?.close();query.value='';enableZoom()},{flush:'post'})
</script>
<template>
<div class="track-shell" @click="navigate" :class="missing?'track-missing':home?'p0':download?'p2':'p1'">
<div class="bar"><div class="wrap">
<a class="brand" :href="withBase('/')"><img :src="withBase(logo)" alt="">{{brand}}</a>
<nav aria-label="站点导航"><a v-for="[name,href] in navigation" :key="href" :href="withBase(href)" :aria-current="current===href?'page':undefined">{{name}}</a></nav>
<button id="search" aria-label="搜索文档" @click="dialog.showModal()"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>搜索文档</span></button>
<button id="mode" aria-label="切换外观" @click="toggleMode" :aria-pressed="dark">{{dark?'☀':'☾'}}</button>

<button id="menu" v-press aria-label="网站菜单" aria-haspopup="dialog" aria-controls="site-menu" :aria-expanded="menuOpen" @click="siteMenu.showModal();menuOpen=true">
 <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/></svg>
</button>
</div></div>
<dialog id="site-menu" @close="menuOpen=false" class="drawer" ref="siteMenu" aria-labelledby="site-label" @click="$event.target.closest('a') && siteMenu.close()">
 <header><b id="site-label">网站菜单</b><button v-press autofocus aria-label="关闭菜单" @click="siteMenu.close()"><span>×</span></button></header>
 <a v-press v-for="[name,href] in navigation" :key="href" :href="withBase(href)" :aria-current="current===href?'page':undefined">{{name}}</a>
 
</dialog>
<NotFound v-if="missing" @search="dialog.showModal()"/>
<Home v-else-if="home"/><Download v-else-if="download"/>
<main v-else class="wrap manual">
<aside class="chapter-side"><details open id="chapters"><summary>使用手册</summary>
<ChapterLinks/></details></aside>
<div class="reading-tools">
 <button v-press id="sections" aria-haspopup="dialog" @click="openPanel('sections')">
 <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/></svg>手册章节</button>
 <button v-press id="outline" v-if="outline.length" aria-haspopup="dialog" @click="openPanel('outline')">本页目录
 <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
</div>
<dialog ref="drawer" class="drawer" aria-labelledby="drawer-title" @click="selectLink">
 <header><b id="drawer-title">{{panel==='sections'?'手册章节':'本页目录'}}</b>
 <button v-press aria-label="关闭目录" @click="drawer.close()"><span>×</span></button></header>
 <ChapterLinks v-if="panel==='sections'"/>
 <template v-else>
 <a v-for="h in outline" :key="h.slug" :href="'#'+h.slug">{{h.title}}</a>
 </template>
</dialog>
<article :class="{anchored:router.currentRoute.value.hash}" :key="page.path" ref="article" @click="zoom" @keydown="zoom"><small>{{brand}}　/　使用手册</small>
<h1>{{page.title||'页面不存在'}}</h1>

<Content :class="{'same-heading':outline[0]?.title===page.title}"/>
<footer v-if="index>=0"><a v-if="index" :href="withBase(chaptersInOrder[index-1].path)">← {{chaptersInOrder[index-1].title}}</a>
<a v-if="index+1<chaptersInOrder.length" :href="withBase(chaptersInOrder[index+1].path)">{{chaptersInOrder[index+1].title}} →</a></footer>
<dialog aria-label="插图预览" class="photo" ref="photo" @click="photo.close()"><img v-if="src" :src="src" alt="手册图片放大预览"></dialog>
</article>
<aside class="toc" v-if="page.headers?.length"><b>本页目录</b>
<a v-for="h in outline" :key="h.slug" :href="'#'+h.slug">{{h.title}}</a></aside>
</main>
<footer class="wrap end">{{footer[0]}}<span>{{footer[1]}}</span></footer>
<dialog ref="dialog"><header><b>全文搜索</b><button id="close" @click="dialog.close()">关闭</button></header>
<input type="search" v-model="query" autofocus placeholder="搜索章节或正文" aria-label="全文搜索">
<div id="results"><a v-for="r in results" :href="withBase(r.path)" :key="r.path">{{r.title}}<br><small>{{r.snippet}}</small></a><p v-if="!results.length">没有匹配的内容</p></div>
</dialog></div>
</template>
