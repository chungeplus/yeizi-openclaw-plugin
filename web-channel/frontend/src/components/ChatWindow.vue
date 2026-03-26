<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { useChatStore } from '../stores/chat';
import ChatMessage from './ChatMessage.vue';

const chatStore = useChatStore();
const messagesContainer = ref<HTMLElement | null>(null);

/**
 * 滚动到底部
 */
function scrollToBottom(): void {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  });
}

/**
 * 监听消息变化，自动滚动
 */
watch(
  () => chatStore.messages.length,
  () => {
    scrollToBottom();
  }
);
</script>

<template>
  <div
    ref="messagesContainer"
    class="h-full overflow-y-auto px-4 py-6"
  >
    <div class="max-w-3xl mx-auto space-y-4">
      <ChatMessage
        v-for="message in chatStore.messages"
        :key="message.id"
        :message="message"
      />

      <div
        v-if="chatStore.messages.length === 0"
        class="text-center text-gray-400 py-12"
      >
        <p class="text-lg">开始对话吧！</p>
        <p class="text-sm mt-2">输入消息并发送，AI会回复您的消息</p>
      </div>
    </div>
  </div>
</template>
