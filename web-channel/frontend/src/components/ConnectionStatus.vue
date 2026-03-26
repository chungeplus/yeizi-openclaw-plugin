<script setup lang="ts">
import { useChatStore } from '../stores/chat';

const chatStore = useChatStore();

/**
 * 获取状态颜色
 */
function getStatusColor(): string {
  switch (chatStore.connectionStatus) {
    case 'connected':
      return 'bg-green-500';
    case 'connecting':
      return 'bg-yellow-500';
    case 'disconnected':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
}

/**
 * 获取状态文本
 */
function getStatusText(): string {
  switch (chatStore.connectionStatus) {
    case 'connected':
      return '已连接';
    case 'connecting':
      return '连接中...';
    case 'disconnected':
      return '已断开';
    default:
      return '未知';
  }
}
</script>

<template>
  <div class="flex items-center gap-2">
    <span :class="['w-2 h-2 rounded-full', getStatusColor()]"></span>
    <span class="text-sm text-gray-600">{{ getStatusText() }}</span>
  </div>
</template>
