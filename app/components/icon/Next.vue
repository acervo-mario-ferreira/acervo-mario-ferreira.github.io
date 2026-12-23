<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 20 });
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" class="inline-icon" aria-hidden="true">
    <path d="M6 18 14.5 12 6 6v12zM16 6v12h2V6h-2z" />
  </svg>
</template>
