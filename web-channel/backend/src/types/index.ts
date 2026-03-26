import { z } from 'zod';

/**
 * 鉴权请求schema
 */
export const AuthRequestSchema = z.object({
  appKey: z.string(),
  appSecret: z.string(),
});

/**
 * 鉴权请求类型
 */
export type AuthRequest = z.infer<typeof AuthRequestSchema>;

/**
 * 鉴权响应
 */
export interface AuthResponse {
  token: string;
  expiresIn: number;
}

/**
 * WebSocket客户端消息
 */
export interface ClientMessage {
  type: 'message';
  payload: {
    content: string;
    messageId: string;
  };
}

/**
 * WebSocket服务端消息（发送给前端）
 */
export interface ServerMessage {
  type: 'response';
  payload: {
    content: string;
    messageId: string;
  };
}

/**
 * 插件发送的消息格式
 */
export interface PluginMessage {
  type: 'response';
  payload: {
    content: string;
    messageId: string;
  };
}

/**
 * WebSocket客户端连接信息
 */
export interface WebSocketClient {
  userId: string;
  ws: any;
  connectedAt: number;
}

/**
 * 插件WebSocket连接
 */
export interface PluginConnection {
  ws: any;
  connectedAt: number;
  authenticated: boolean;
}

/**
 * 错误响应
 */
export interface ErrorResponse {
  error: string;
  code: number;
}
