<script lang="ts">
const paths={
  home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  start:'M14 2 4 14h7l-1 8 10-12h-7Z',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  star:'M12 2.5l3 6.2 6.8 1-5 4.8 1.2 6.8-6-3.2-6 3.2 1.2-6.8-5-4.8 6.8-1Z',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  video:'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM10 8.5l5.5 3.5-5.5 3.5Z',
  history:'M3 4v5h5M3.4 8.8a9 9 0 1 1 .1 6.7M12 7v5l3.5 2',
  list:'M3 5h1M3 12h1M3 19h1M9 5h12M9 12h12M9 19h12',
  folder:'M2 7q0-2 2-2h5l2 2h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM3 11h18',
  notice:'M4 9h5l11-5v15L9 14H4q-2 0-2-2v-1q0-2 2-2ZM9 9v5M5 14l2 7h4l-2-7',
  box:'M12 2 2.5 7v10l9.5 5 9.5-5V7ZM3 7l9 5 9-5M12 12v10M7.25 4.5l9.5 5',
  tools:'M14 4a6 6 0 0 0-4 7l-7 7a2.2 2.2 0 0 0 3 3l7-7a6 6 0 0 0 8-7l-4 4-4-4 4-4q-1.5 0-3 1Z',
  extra:'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5'
}
export type IconName=keyof typeof paths
</script>
<script setup lang="ts">
defineProps<{name:IconName}>()
</script>
<template>
  <svg class="track-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"
    stroke-linecap="round" stroke-linejoin="round">
    <path :d="paths[name]"/>
  </svg>
</template>
<style scoped>
.track-icon{
  width:var(--icon-size,17px);height:var(--icon-size,17px);
  align-self:center;vertical-align:-.15em;pointer-events:none;
  fill:none;stroke:currentColor;stroke-width:1.8;
}
</style>
