/**
 * 基础配置类型（插件级别）
 * 
 * 用于定义 Yeizi 插件的全局配置
 * 配置可以放在插件级别（所有账户共享），也可以在账户级别单独配置
 */
export interface Config {
    /**
     * 应用唯一标识符
     * 用于后端 API 鉴权
     */
    appKey?: string;
    
    /**
     * 应用密钥
     * 用于后端 API 鉴权
     */
    appSecret?: string;
    
    /**
     * 后端 HTTP 服务地址
     * 例如：http://localhost:3000
     */
    baseUrl?: string;
    
    /**
     * WebSocket 服务地址
     * 例如：ws://localhost:3000
     */
    websocketUrl?: string;
    
    /**
     * 是否启用此插件
     */
    enabled?: boolean;
    
    /**
     * 账户配置映射表
     */
    accounts?: Record<string, AccountConfig>;
}

/**
 * 账户配置类型
 * 
 * 用于定义单个账户的详细配置
 * 账户级别配置会覆盖插件级别配置
 */
export interface AccountConfig {
    /**
     * 账户显示名称
     * 用于管理界面标识
     */
    name?: string;
    
    /**
     * 应用唯一标识符
     * 用于后端 API 鉴权
     */
    appKey: string;
    
    /**
     * 应用密钥
     * 用于后端 API 鉴权
     */
    appSecret: string;
    
    /**
     * 后端 HTTP 服务地址
     * 例如：http://localhost:3000
     */
    baseUrl: string;
    
    /**
     * WebSocket 服务地址
     * 例如：ws://localhost:3000
     */
    websocketUrl: string;
    
    /**
     * 是否启用此账户
     */
    enabled?: boolean;
}

/**
 * 已解析的账户类型
 * 
 * 表示经过合并和验证后的完整账户信息
 * 包含配置状态、启用状态等运行时信息
 */
export interface ResolvedAccount {
    /**
     * 账户唯一标识符
     */
    accountId: string;
    
    /**
     * 账户是否启用
     * 由插件级别和账户级别的 enabled 共同决定
     */
    enabled: boolean;
    
    /**
     * 账户是否已正确配置
     * 所有必填字段都已填写时为 true
     */
    configured: boolean;
    
    /**
     * 账户显示名称
     */
    name?: string;
    
    /**
     * 账户配置
     * 合并后的配置（账户级别覆盖插件级别）
     */
    config: AccountConfig;
}

/**
 * 入站消息类型
 * 
 * 表示从 Web 前端接收到的消息
 * 用于在 OpenClaw 内部传递消息
 */
export interface InboundMessage {
    /**
     * 消息文本内容
     */
    text: string;
    
    /**
     * 消息接收者
     * 通常是插件 ID
     */
    to: string;
    
    /**
     * 消息发送者
     * 即用户 ID
     */
    from: string;
    
    /**
     * 聊天类型
     * dm=私聊，group=群聊
     */
    chatType: 'dm' | 'group';
    
    /**
     * 消息唯一标识符
     */
    messageId: string;
    
    /**
     * 原始消息载荷
     * JSON 字符串格式
     */
    rawPayload: string;
    
    /**
     * 消息时间戳
     * 毫秒级时间戳
     */
    timestamp: number;
}

/**
 * WebSocket 消息类型
 * 
 * 表示通过 WebSocket 传输的消息格式
 * 用于插件与后端服务之间的通信
 */
export interface WebSocketMessage {
    /**
     * 消息类型
     * message=用户消息，response=AI 响应
     */
    type: string;
    
    /**
     * 消息文本内容
     * 仅文本消息有
     */
    text?: string;
    
    /**
     * 消息接收者
     * 仅在响应消息中有
     */
    to?: string;
    
    /**
     * 消息发送者
     * 仅在用户消息中有
     */
    from?: string;
    
    /**
     * 消息唯一标识符
     */
    messageId?: string;
    
    /**
     * 聊天类型
     */
    chatType?: string;
    
    /**
     * 消息载荷
     */
    payload?: {
        /**
         * 响应文本内容
         */
        content?: string;
        
        /**
         * 关联的消息 ID
         */
        messageId?: string;
        
        /**
         * 接收者
         */
        to?: string;
    };
}
