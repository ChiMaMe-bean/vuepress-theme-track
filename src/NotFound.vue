<script setup lang="ts">
import {withBase} from 'vuepress/client'
defineEmits(['search'])
</script>
<template>
  <main class="missing wrap">
    <div class="missing-mark" aria-hidden="true">
      <span>404</span>
      <svg viewBox="0 0 360 152" fill="none">
        <path d="M12 114C72 159 292 8 348 38" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 6" stroke-linecap="round"/>
        <circle cx="12" cy="114" r="5" fill="var(--paper)" stroke="currentColor" stroke-width="2.5"/>
        <circle cx="325" cy="33" r="12" fill="var(--soft)"/>
        <circle cx="325" cy="33" r="5" fill="currentColor"/>
      </svg>
    </div>
    <h1>找不到这个页面</h1>
    <p>链接可能已失效，试试搜索文档或返回首页。</p>
    <div class="missing-actions">
      <a :href="withBase('/')" class="primary">返回首页</a>
      <button type="button" @click="$emit('search')">搜索文档</button>
    </div>
  </main>
</template>
<style scoped>
.missing{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:44px 0 72px}
.missing-mark{position:relative;width:min(360px,90%);aspect-ratio:360/152;display:grid;place-items:center;color:var(--blue)}
.missing-mark span{font:800 clamp(88px,29vw,122px)/1 Arial,sans-serif;letter-spacing:-.055em;padding-right:.055em}
.missing-mark svg{position:absolute;inset:0;width:100%;color:var(--blue)}
.missing h1{font-size:clamp(24px,4vw,30px);margin:10px 0 12px}
.missing p{max-width:92%;text-wrap:balance}
.missing-actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:28px}
.missing-actions>*{min-height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;padding:8px 20px}
.missing-actions button{border:1px solid var(--line);color:var(--blue)}
.missing-actions button:hover{background:var(--soft);text-decoration:none}
</style>
