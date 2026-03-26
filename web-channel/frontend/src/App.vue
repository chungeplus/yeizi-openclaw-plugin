<script setup lang="ts">
import { ref } from 'vue';
import ChatWindow from './components/ChatWindow.vue';
import ChatInput from './components/ChatInput.vue';
import ConnectionStatus from './components/ConnectionStatus.vue';
import SettingsPanel from './components/SettingsPanel.vue';
import { useWebSocket } from './composables/useWebSocket';
import { useChatStore } from './stores/chat';

const chatStore = useChatStore();
const { sendMessage } = useWebSocket();

const activeTab = ref<'chat' | 'settings'>('chat');

/**
 * 处理发送消息
 * @param content 消息内容
 */
function handleSendMessage(content: string): void {
  chatStore.addMessage(content, 'user');
  sendMessage(content);
}
</script>

<template>
  <div class="h-screen flex flex-col bg-gray-50">
    <header class="bg-white border-b border-gray-200 px-4 py-3">
      <div class="flex items-center justify-between">
        <h1 class="text-xl font-semibold text-gray-800">Web Channel</h1>
        <ConnectionStatus />
      </div>
    </header>

    <!-- 标签页导航 -->
    <nav class="bg-white border-b border-gray-200">
      <div class="flex">
        <button
          @click="activeTab = 'chat'"
          :class="[
            'px-6 py-3 text-sm font-medium transition-colors',
            activeTab === 'chat'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          💬 对话
        </button>
        <button
          @click="activeTab = 'settings'"
          :class="[
            'px-6 py-3 text-sm font-medium transition-colors',
            activeTab === 'settings'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          ⚙️ 插件配置
        </button>
      </div>
    </nav>

    <!-- 内容区域 -->
    <main class="flex-1 overflow-hidden">
      <!-- 对话界面 -->
      <div v-show="activeTab === 'chat'" class="h-full flex flex-col">
        <div class="flex-1 overflow-hidden">
          <ChatWindow />
        </div>
        <footer class="bg-white border-t border-gray-200 px-4 py-4">
          <ChatInput @send="handleSendMessage" />
        </footer>
      </div>

      <!-- 配置界面 -->
      <div v-show="activeTab === 'settings'" class="h-full overflow-auto">
        <SettingsPanel />
      </div>
    </main>
  </div>
</template>
