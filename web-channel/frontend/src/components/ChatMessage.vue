<script setup lang="ts">
import type { Message } from '../stores/chat';

interface Props {
  message: Message;
}

const props = defineProps<Props>();

/**
 * 格式化时间
 */
function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
</script>

<template>
  <div
    :class="[
      'flex',
      message.role === 'user' ? 'justify-end' : 'justify-start'
    ]"
  >
    <div
      :class="[
        'max-w-[70%] rounded-lg px-4 py-3',
        message.role === 'user'
          ? 'bg-blue-500 text-white'
          : 'bg-white border border-gray-200 text-gray-800'
      ]"
    >
      <div class="text-sm whitespace-pre-wrap break-words">
        {{ message.content }}
      </div>
      <div
        :class="[
          'text-xs mt-1',
          message.role === 'user' ? 'text-blue-100' : 'text-gray-400'
        ]"
      >
        {{ formatTime(message.timestamp) }}
      </div>
    </div>
  </div>
</template>
