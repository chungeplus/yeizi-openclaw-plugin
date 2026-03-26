import { z } from 'zod';

/**
 * 账户配置 Schema
 */
export const AccountConfigSchema = z.object({
    /**
     * 账户名称
     */
    name: z.string().optional(),
    
    /**
     * 应用唯一标识符
     */
    appKey: z.string().describe('应用唯一标识符'),
    
    /**
     * 应用密钥
     */
    appSecret: z.string().describe('应用密钥'),
    
    /**
     * 后端 HTTP 服务地址
     */
    baseUrl: z.string().url().describe('后端 HTTP 服务地址'),
    
    /**
     * WebSocket 服务地址
     */
    websocketUrl: z.string().describe('WebSocket 服务地址'),
    
    /**
     * 是否启用
     */
    enabled: z.boolean().optional().describe('是否启用此账户'),
});

/**
 * 配置 Schema
 */
export const ConfigSchema = z.object({
    /**
     * 应用唯一标识符
     */
    appKey: z.string().describe('应用唯一标识符'),
    
    /**
     * 应用密钥
     */
    appSecret: z.string().describe('应用密钥'),
    
    /**
     * 后端 HTTP 服务地址
     */
    baseUrl: z.string().url().describe('后端 HTTP 服务地址'),
    
    /**
     * WebSocket 服务地址
     */
    websocketUrl: z.string().describe('WebSocket 服务地址'),
    
    /**
     * 是否启用
     */
    enabled: z.boolean().optional().describe('是否启用'),
    
    /**
     * 账户配置映射表
     */
    accounts: z.record(z.string(), AccountConfigSchema).optional().describe('账户配置'),
});

/**
 * 配置类型
 */
export type ConfigType = z.infer<typeof ConfigSchema>;
