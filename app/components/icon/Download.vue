<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 15 });
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" class="inline-icon" aria-hidden="true">
    <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
  </svg>
</template>
