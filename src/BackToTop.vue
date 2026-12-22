<script setup lang="ts">
import {onMounted,onUnmounted,ref} from 'vue'

const visible=ref(false)
const progress=ref(0)
let observer:ResizeObserver | undefined

function update(){
  const max=document.documentElement.scrollHeight-document.documentElement.clientHeight
  visible.value=window.scrollY>=400 && max>0
  progress.value=max>0 ? Math.min(100,Math.max(0,window.scrollY/max*100)) : 0
}

function toTop(event:MouseEvent){
  // Keep keyboard navigation at the header after the button disappears.
  if(event.detail===0)document.querySelector<HTMLElement>('.bar .brand')?.focus({preventScroll:true})
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}

onMounted(()=>{
  update()
  window.addEventListener('scroll',update,{passive:true})
  window.addEventListener('resize',update)
  // Images and page changes can change the reading length without a scroll.
  observer=new ResizeObserver(update)
  observer.observe(document.body)
})
onUnmounted(()=>{
  window.removeEventListener('scroll',update)
  window.removeEventListener('resize',update)
  observer?.disconnect()
})
</script>

<template>
  <Transition name="back-top">
    <button v-if="visible" class="back-top" type="button" aria-label="回到顶部" title="回到顶部" @click="toTop">
      <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="22" cy="22" r="20" stroke="var(--line)"/>
        <circle cx="22" cy="22" r="20" pathLength="100" stroke-dasharray="100"
          :stroke-dashoffset="100-progress" transform="rotate(-90 22 22)"/>
        <path d="M15 22l7-7 7 7M22 15v14" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
  </Transition>
</template>

<style scoped>
.back-top{
  position:fixed;z-index:2;
  right:calc(clamp(10px,2vw,28px) + env(safe-area-inset-right,0px));
  bottom:calc(clamp(16px,3vh,32px) + env(safe-area-inset-bottom,0px));
  width:44px;height:44px;padding:0;border:0;border-radius:50%;
  color:var(--blue);background:var(--paper);box-shadow:0 2px 12px #101a3226;
}
.back-top svg{display:block;width:100%;height:100%}
.back-top:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
@media(hover:hover){.back-top:hover{background:var(--soft)}}
.back-top:is(:active,[data-pressed]){background:color-mix(in srgb,var(--blue) 16%,var(--paper))}
.back-top-leave-active{pointer-events:none}
@media (prefers-reduced-motion:no-preference){
  .back-top{transition:opacity .2s,transform .2s,background-color .15s}
  .back-top-enter-from,.back-top-leave-to{opacity:0;transform:translateY(6px)}
}
</style>
