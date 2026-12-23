<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 22 });
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" class="inline-icon" aria-hidden="true">
    <path d="M10 4v3.38A9.95 9.95 0 0 1 12 7c4.65 0 8.58 3.03 9.79 7.28l-2.45.8c-.87-3.26-3.81-5.65-7.34-5.65-1.96 0-3.73.73-5.12 1.93L10.5 15H1.5V6l3.6 3.6A11.9 11.9 0 0 1 10 4z" />
    <text x="12" y="16" font-size="7" font-weight="bold" text-anchor="middle" fill="currentColor">15</text>
  </svg>
</template>
