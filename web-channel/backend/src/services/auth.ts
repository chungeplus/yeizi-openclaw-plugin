import { v4 as uuidv4 } from 'uuid';
import type { AuthRequest, AuthResponse } from '../types/index.js';
import { validateCredentials } from './config.js';

/**
 * 简单的内存存储存储token
 * 内部测试代码，不使用复杂的token机制
 */
const tokenStore = new Map<string, { appKey: string; expiresAt: number }>();

/**
 * 验证鉴权请求
 * 使用配置服务验证 appKey 和 appSecret
 * @param request 鉴权请求
 * @returns 鉴权响应或null
 */
export function authenticate(request: AuthRequest): AuthResponse | null {
  // 验证凭证
  if (!validateCredentials(request.appKey, request.appSecret)) {
    console.warn('[Auth] 凭证验证失败');
    return null;
  }

  // 生成token
  const token = uuidv4();
  const expiresIn = 3600; // 1小时
  const expiresAt = Date.now() + expiresIn * 1000;

  // 存储token
  tokenStore.set(token, {
    appKey: request.appKey,
    expiresAt,
  });

  console.log(`[Auth] 鉴权成功，生成 token: ${token.substring(0, 8)}...`);

  return {
    token,
    expiresIn,
  };
}

/**
 * 验证token是否有效
 * @param token token字符串
 * @returns 是否有效
 */
export function validateToken(token: string): boolean {
  const tokenData = tokenStore.get(token);
  if (!tokenData) {
    return false;
  }

  // 检查是否过期
  if (Date.now() > tokenData.expiresAt) {
    tokenStore.delete(token);
    return false;
  }

  return true;
}

/**
 * 清理过期的token
 */
export function cleanupExpiredTokens(): void {
  const now = Date.now();
  for (const [token, data] of tokenStore.entries()) {
    if (now > data.expiresAt) {
      tokenStore.delete(token);
    }
  }
}

// 每小时清理一次过期token
setInterval(cleanupExpiredTokens, 3600000);
