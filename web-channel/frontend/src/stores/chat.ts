import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

/**
 * 消息接口
 */
export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: number;
}

/**
 * 聊天状态管理
 */
export const useChatStore = defineStore('chat', () => {
  // 消息列表
  const messages = ref<Message[]>([]);

  // 连接状态
  const connectionStatus = ref<'connected' | 'connecting' | 'disconnected'>('disconnected');

  // 计算属性：消息数量
  const messageCount = computed(() => messages.value.length);

  /**
   * 添加消息
   * @param message 消息内容
   * @param role 角色
   */
  function addMessage(content: string, role: 'user' | 'assistant'): void {
    const message: Message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      content,
      role,
      timestamp: Date.now(),
    };
    messages.value.push(message);
    saveToStorage();
  }

  /**
   * 设置连接状态
   * @param status 状态
   */
  function setConnectionStatus(status: 'connected' | 'connecting' | 'disconnected'): void {
    connectionStatus.value = status;
  }

  /**
   * 清空消息
   */
  function clearMessages(): void {
    messages.value = [];
    saveToStorage();
  }

  /**
   * 保存到localStorage
   */
  function saveToStorage(): void {
    try {
      localStorage.setItem('web-channel-messages', JSON.stringify(messages.value));
    } catch (error) {
      console.error('[ChatStore] 保存到存储失败:', error);
    }
  }

  /**
   * 从localStorage加载
   */
  function loadFromStorage(): void {
    try {
      const stored = localStorage.getItem('web-channel-messages');
      if (stored) {
        messages.value = JSON.parse(stored);
      }
    } catch (error) {
      console.error('[ChatStore] 从存储加载失败:', error);
    }
  }

  // 初始化时加载
  loadFromStorage();

  return {
    messages,
    connectionStatus,
    messageCount,
    addMessage,
    setConnectionStatus,
    clearMessages,
    saveToStorage,
    loadFromStorage,
  };
});
