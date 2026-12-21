<script setup lang="ts">
import {ref} from 'vue'
defineProps({bid:String})
const playing=ref(false)
</script>
<template>
  <iframe v-if="playing" :src="'https://player.bilibili.com/player.html?bvid='+bid+'&autoplay=0'" allowfullscreen title="哔哩哔哩视频"></iframe>
  <button v-else class="video" @click="playing=true">▷　加载 B 站视频 · {{bid}}</button>
</template>
