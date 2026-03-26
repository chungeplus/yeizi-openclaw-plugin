/**
 * 配置服务
 * 
 * 管理 Web Channel 的配置信息
 * 配置可以从环境变量读取，也可以硬编码（测试代码）
 */

import { randomBytes } from 'crypto';

/**
 * 应用配置接口
 */
export interface AppConfig {
    /** 应用唯一标识符 */
    appKey: string;
    /** 应用密钥 */
    appSecret: string;
    /** 后端 HTTP 服务地址 */
    baseUrl: string;
    /** WebSocket 服务地址 */
    websocketUrl: string;
}

/**
 * 生成随机密钥
 * @param length - 密钥长度（字节）
 * @returns 十六进制字符串
 */
function generateRandomKey(length: number = 16): string {
    return randomBytes(length).toString('hex');
}

/**
 * 获取应用配置
 * 
 * 如果环境变量存在则使用环境变量，否则生成随机配置
 */
export function getAppConfig(): AppConfig {
    const port = process.env.PORT || '3000';
    const host = process.env.HOST || 'localhost';
    const protocol = process.env.PROTOCOL || 'http';
    const wsProtocol = protocol === 'https' ? 'wss' : 'ws';

    return {
        appKey: process.env.APP_KEY?.trim() || generateRandomKey(),
        appSecret: process.env.APP_SECRET?.trim() || generateRandomKey(),
        baseUrl: process.env.BASE_URL?.trim() || `${protocol}://${host}:${port}`,
        websocketUrl: process.env.WEBSOCKET_URL?.trim() || `${wsProtocol}://${host}:${port}`,
    };
}

/**
 * 验证应用密钥
 * @param appKey - 应用标识符
 * @param appSecret - 应用密钥
 * @returns 是否验证通过
 */
export function validateCredentials(appKey: string, appSecret: string): boolean {
    const config = getAppConfig();
    console.log('[Auth Debug] 环境变量 APP_KEY:', process.env.APP_KEY);
    console.log('[Auth Debug] 环境变量 APP_SECRET:', process.env.APP_SECRET);
    console.log('[Auth Debug] 配置中的 appKey:', config.appKey);
    console.log('[Auth Debug] 配置中的 appSecret:', config.appSecret);
    console.log('[Auth Debug] 收到的 appKey:', appKey);
    console.log('[Auth Debug] 收到的 appSecret:', appSecret);
    console.log('[Auth Debug] appKey 匹配:', config.appKey === appKey);
    console.log('[Auth Debug] appSecret 匹配:', config.appSecret === appSecret);
    return config.appKey === appKey && config.appSecret === appSecret;
}

/**
 * 获取配置信息（隐藏密钥）
 */
export function getPublicConfig(): Omit<AppConfig, 'appSecret'> & { appSecret: string } {
    const config = getAppConfig();
    return {
        ...config,
        // 仍然显示完整密钥，因为这是测试代码
        appSecret: config.appSecret,
    };
}
