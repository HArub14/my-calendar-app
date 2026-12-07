<template>
  <div
    class="rounded px-1.5 py-0.5 text-xs truncate cursor-pointer hover:brightness-95 transition-all"
    :style="{ backgroundColor: color + '22', color }"
    :title="event.title"
  >
    <span v-if="!event.all_day" class="mr-1 opacity-70">{{ formatTime(event.start_at) }}</span>
    {{ event.title }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Event } from '@/types'
import { formatTime } from '@/utils/date'

const props = defineProps<{ event: Event }>()

const color = computed(() => props.event.category?.color ?? '#6366f1')
</script>
