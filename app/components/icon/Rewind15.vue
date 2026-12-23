<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 22 });
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" class="inline-icon" aria-hidden="true">
    <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.2 3.16-1.93 5.12-1.93 3.53 0 6.47 2.39 7.34 5.65l2.45-.8C21.08 11.03 17.15 8 12.5 8z" />
    <text x="12" y="16" font-size="7" font-weight="bold" text-anchor="middle" fill="currentColor">15</text>
  </svg>
</template>
