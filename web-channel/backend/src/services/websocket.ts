import { WebSocket } from 'ws';
import type { WebSocketClient, PluginConnection } from '../types/index.js';

/**
 * 前端WebSocket客户端存储
 * key: userId
 */
const frontendClients = new Map<string, WebSocketClient>();

/**
 * 插件WebSocket连接
 */
let pluginConnection: PluginConnection | null = null;

/**
 * 添加前端WebSocket客户端
 * @param userId 用户ID
 * @param ws WebSocket连接
 */
export function addFrontendClient(userId: string, ws: WebSocket): void {
  frontendClients.set(userId, {
    userId,
    ws,
    connectedAt: Date.now(),
  });
  console.log(`[WebSocket] 前端客户端已连接: ${userId}`);
}

/**
 * 移除前端WebSocket客户端
 * @param userId 用户ID
 */
export function removeFrontendClient(userId: string): void {
  frontendClients.delete(userId);
  console.log(`[WebSocket] 前端客户端已断开: ${userId}`);
}

/**
 * 获取前端WebSocket客户端
 * @param userId 用户ID
 * @returns WebSocket客户端或null
 */
export function getFrontendClient(userId: string): WebSocketClient | undefined {
  return frontendClients.get(userId);
}

/**
 * 获取所有前端客户端
 * @returns 所有前端客户端
 */
export function getAllFrontendClients(): Map<string, WebSocketClient> {
  return frontendClients;
}

/**
 * 设置插件连接
 * @param ws WebSocket连接
 */
export function setPluginConnection(ws: WebSocket): void {
  pluginConnection = {
    ws,
    connectedAt: Date.now(),
    authenticated: false,
  };
  console.log('[WebSocket] 插件已连接');
}

/**
 * 获取插件连接
 * @returns 插件连接或null
 */
export function getPluginConnection(): PluginConnection | null {
  return pluginConnection;
}

/**
 * 清除插件连接
 */
export function clearPluginConnection(): void {
  pluginConnection = null;
  console.log('[WebSocket] 插件已断开');
}

/**
 * 验证插件连接
 */
export function authenticatePlugin(): void {
  if (pluginConnection) {
    pluginConnection.authenticated = true;
    console.log('[WebSocket] 插件已鉴权');
  }
}

/**
 * 发送消息给前端用户
 * @param userId 用户ID
 * @param message 消息
 * @returns 是否发送成功
 */
export function sendToFrontend(userId: string, message: any): boolean {
  const client = frontendClients.get(userId);
  if (!client) {
    console.warn(`[WebSocket] 客户端未找到: ${userId}`);
    return false;
  }

  if (client.ws.readyState !== WebSocket.OPEN) {
    console.warn(`[WebSocket] 客户端未就绪: ${userId}`);
    return false;
  }

  try {
    client.ws.send(JSON.stringify(message));
    return true;
  } catch (error) {
    console.error(`[WebSocket] 发送错误: ${error}`);
    return false;
  }
}

/**
 * 广播消息给所有前端用户
 * @param message 消息
 */
export function broadcastToFrontend(message: any): void {
  const messageStr = JSON.stringify(message);
  for (const [userId, client] of frontendClients.entries()) {
    if (client.ws.readyState === WebSocket.OPEN) {
      try {
        client.ws.send(messageStr);
      } catch (error) {
        console.error(`[WebSocket] 广播错误 ${userId}: ${error}`);
      }
    }
  }
}

/**
 * 发送消息给插件
 * @param message 消息
 * @returns 是否发送成功
 */
export function sendToPlugin(message: any): boolean {
  if (!pluginConnection || !pluginConnection.authenticated) {
    console.warn('[WebSocket] 插件未连接或未鉴权');
    return false;
  }

  if (pluginConnection.ws.readyState !== WebSocket.OPEN) {
    console.warn('[WebSocket] 插件未就绪');
    return false;
  }

  try {
    pluginConnection.ws.send(JSON.stringify(message));
    return true;
  } catch (error) {
    console.error(`[WebSocket] 发送到插件错误: ${error}`);
    return false;
  }
}
