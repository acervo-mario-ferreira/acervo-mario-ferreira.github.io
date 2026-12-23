<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 20 });
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" class="inline-icon" aria-hidden="true">
    <path d="M8 5v14l11-7z" />
  </svg>
</template>
