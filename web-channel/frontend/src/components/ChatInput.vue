<script setup lang="ts">
import { ref } from 'vue';
import { useChatStore } from '../stores/chat';

const emit = defineEmits<{
  send: [content: string];
}>();

const chatStore = useChatStore();
const inputValue = ref('');

/**
 * 处理发送
 */
function handleSend(): void {
  const content = inputValue.value.trim();
  if (!content) {
    return;
  }

  emit('send', content);
  inputValue.value = '';
}

/**
 * 处理键盘事件
 */
function handleKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    handleSend();
  }
}
</script>

<template>
  <div class="max-w-3xl mx-auto">
    <div class="flex gap-3">
      <textarea
        v-model="inputValue"
        class="flex-1 resize-none border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="输入消息..."
        rows="1"
        :disabled="chatStore.connectionStatus !== 'connected'"
        @keydown="handleKeyDown"
      ></textarea>

      <button
        class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        :disabled="!inputValue.trim() || chatStore.connectionStatus !== 'connected'"
        @click="handleSend"
      >
        发送
      </button>
    </div>

    <p class="text-xs text-gray-400 mt-2 text-center">
      按 Enter 发送消息，Shift + Enter 换行
    </p>
  </div>
</template>
