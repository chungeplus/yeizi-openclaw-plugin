import { ref, onMounted, onUnmounted } from 'vue';
import { useChatStore } from '../stores/chat';

/**
 * WebSocket配置
 */
const WEBSOCKET_URL = 'ws://localhost:3000/ws';

/**
 * WebSocket Hook
 */
export function useWebSocket() {
  const chatStore = useChatStore();
  const ws = ref<WebSocket | null>(null);
  const userId = ref<string>('');
  const reconnectAttempts = ref(0);
  const maxReconnectAttempts = 5;

  /**
   * 生成用户ID
   */
  function generateUserId(): string {
    let storedUserId = localStorage.getItem('web-channel-user-id');
    if (!storedUserId) {
      // 生成UUID
      storedUserId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
      localStorage.setItem('web-channel-user-id', storedUserId);
    }
    return storedUserId;
  }

  /**
   * 连接WebSocket
   */
  function connect(): void {
    if (ws.value && ws.value.readyState === WebSocket.OPEN) {
      console.log('[WebSocket] 已连接');
      return;
    }

    userId.value = generateUserId();
    chatStore.setConnectionStatus('connecting');

    const wsUrl = `${WEBSOCKET_URL}?userId=${userId.value}`;
    console.log('[WebSocket] 正在连接:', wsUrl);

    ws.value = new WebSocket(wsUrl);

    ws.value.onopen = () => {
      console.log('[WebSocket] 已连接');
      chatStore.setConnectionStatus('connected');
      reconnectAttempts.value = 0;
    };

    ws.value.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log('[WebSocket] 收到消息:', message);

        if (message.type === 'response' && message.payload) {
          chatStore.addMessage(message.payload.content, 'assistant');
        } else if (message.type === 'error') {
          console.error('[WebSocket] 错误:', message.payload?.content);
        }
      } catch (error) {
        console.error('[WebSocket] 解析错误:', error);
      }
    };

    ws.value.onclose = () => {
      console.log('[WebSocket] 已断开');
      chatStore.setConnectionStatus('disconnected');
      attemptReconnect();
    };

    ws.value.onerror = (error) => {
      console.error('[WebSocket] 错误:', error);
      chatStore.setConnectionStatus('disconnected');
    };
  }

  /**
   * 断开连接
   */
  function disconnect(): void {
    if (ws.value) {
      ws.value.close();
      ws.value = null;
    }
    chatStore.setConnectionStatus('disconnected');
  }

  /**
   * 发送消息
   * @param content 消息内容
   */
  function sendMessage(content: string): void {
    if (!ws.value || ws.value.readyState !== WebSocket.OPEN) {
      console.error('[WebSocket] 未连接');
      return;
    }

    const messageId = Date.now().toString();

    const message = {
      type: 'message',
      payload: {
        content,
        messageId,
      },
    };

    ws.value.send(JSON.stringify(message));
  }

  /**
   * 尝试重连
   */
  function attemptReconnect(): void {
    if (reconnectAttempts.value >= maxReconnectAttempts) {
      console.log('[WebSocket] 已达到最大重连次数');
      return;
    }

    reconnectAttempts.value++;
    const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.value), 30000);

    console.log(`[WebSocket] 正在重连，${delay}毫秒后...`);

    setTimeout(() => {
      connect();
    }, delay);
  }

  onMounted(() => {
    connect();
  });

  onUnmounted(() => {
    disconnect();
  });

  return {
    userId,
    reconnectAttempts,
    connect,
    disconnect,
    sendMessage,
  };
}
