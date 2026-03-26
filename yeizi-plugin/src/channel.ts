/**
 * Yeizi Channel Plugin
 * 
 * 这是一个 OpenClaw 插件，用于通过 WebSocket 连接将 Web 前端与 OpenClaw 智能代理连接。
 * 插件接收来自 Web 前端的消息，通过 OpenClaw 处理后返回响应。
 */

import type { ChannelDock, ChannelGatewayContext, ChannelPlugin } from 'openclaw/plugin-sdk';
import { buildChannelConfigSchema } from 'openclaw/plugin-sdk';
import type { ResolvedAccount, WebSocketMessage } from './types.js';
import { ConfigSchema } from './config-schema.js';
import { getRuntime } from './runtime.js';
import { WebSocketClient } from './websocket-client.js';
import {
    listAccountIds,
    resolveAccount,
    isAccountConfigured,
} from './accounts.js';

/**
 * 账户 WebSocket 连接映射
 * 用于存储每个账户的 WebSocket 客户端实例
 */
const accountConnections = new Map<string, WebSocketClient>();

export const yeiziDock: ChannelDock = {
    id: "yeizi",
    capabilities: {
        chatTypes: ["direct"],
        blockStreaming: true,
    },
};

/**
 * Yeizi Channel Plugin
 * 
 * 主要配置项说明：
 * - id: 插件标识符，必须唯一
 * - meta: 插件的显示信息
 * - capabilities: 插件支持的功能特性
 * - configSchema: 配置验证规则
 * - config: 账户管理配置
 * - security: 安全策略配置
 * - status: 状态快照配置
 * - outbound: 出站消息处理
 * - gateway: 网关配置（启动账户、处理消息）
 */
export const plugin: ChannelPlugin<ResolvedAccount> = {
    /**
     * 插件唯一标识符
     * 用于 OpenClaw 内部识别此插件
     */
    id: 'yeizi',

    /**
     * 插件元数据
     * 包含插件的显示信息、文档链接等
     */
    meta: {
        // 插件唯一标识符
        id: 'yeizi',
        // 显示名称
        label: 'Yeizi',
        // 选择标签
        selectionLabel: 'Yeizi',
        // 文档路径
        docsPath: '/channels/yeizi',
        // 文档标签
        docsLabel: 'Yeizi',
        // 简短描述
        blurb: 'Yeizi Web Channel 插件',
        // 别名（用于搜索）
        aliases: [],
        // 显示顺序
        order: 100,
    },

    /**
     * 插件能力配置
     * 定义此通道支持的功能
     */
    capabilities: {
        // 支持的聊天类型：direct=私聊
        chatTypes: ["direct", "group"],
        // 不支持媒体消息
        media: false,
        // 不支持消息反应          
        reactions: false,
        // 不支持消息线程
        threads: false,
        // 不支持投票
        polls: false,
        // 不支持原生命令
        nativeCommands: false,
        // 支持块流式响应
        blockStreaming: true,
    },

    /**
     * 配置热重载前缀
     * 当配置项匹配此前缀时，插件会自动重载
     */
    reload: {
        // 当配置项匹配此前缀时，插件会自动重载
        configPrefixes: ['channels.yeizi']
    },

    /**
     * 配置验证 Schema
     * 使用 buildChannelConfigSchema 包装 Zod Schema
     */
    configSchema: buildChannelConfigSchema(ConfigSchema as any),

    /**
     * 账户管理配置
     * 提供账户的列表、解析、状态检查等功能
     */
    config: {
        /**
         * 列出所有账户 ID
         * @param cfg - OpenClaw 配置对象
         * @returns 账户 ID 数组
         */
        listAccountIds: (cfg) => listAccountIds(cfg),

        /**
         * 解析账户配置
         * 将配置对象转换为完整的账户信息
         * @param cfg - OpenClaw 配置对象
         * @param accountId - 账户 ID（可选）
         * @returns 解析后的账户信息
         */
        resolveAccount: (cfg, accountId) => resolveAccount(cfg, accountId),

        /**
         * 检查账户是否已配置
         * @param account - 已解析的账户对象
         * @returns 是否已正确配置
         */
        isConfigured: (account) => isAccountConfigured(account.config),

        /**
         * 描述账户信息
         * 用于在管理界面显示账户状态
         * @param account - 已解析的账户对象
         * @returns 账户描述对象
         */
        describeAccount: (account) => ({
            accountId: account.accountId,
            name: account.name ?? 'Yeizi Account',
            enabled: account.enabled,
            configured: account.configured,
        }),
    },

    /**
     * 安全策略配置
     * 定义 DM（私聊）消息的访问控制策略
     */
    security: {
        /**
         * 解析 DM 策略
         * 决定谁可以向此通道发送消息
         * 
         * @returns DM 策略配置
         */
        resolveDmPolicy: () => {
            return {
                /**
                 * 策略类型
                 * - 'allow': 允许所有消息
                 * - 'deny': 拒绝所有消息
                 * - 'allowlist': 仅允许白名单中的发送者
                 */
                policy: 'allow' as const,

                /**
                 * 白名单发送者列表
                 * 仅在 policy 为 'allowlist' 时使用
                 */
                allowFrom: [] as string[],

                /**
                 * 策略配置路径
                 * 用于存储和读取策略配置
                 */
                policyPath: 'channels.yeizi.dmPolicy',

                /**
                 * 白名单配置路径
                 * 用于存储和读取白名单配置
                 */
                allowFromPath: 'channels.yeizi.allowFrom',

                /**
                 * 条目标准化函数
                 * 用于规范化白名单中的条目（如去除空格、转小写等）
                 */
                normalizeEntry: (raw: string) => raw,

                /**
                 * 审批提示
                 * 当需要审批时显示的提示信息
                 */
                approveHint: '',
            };
        },
    },

    /**
     * 状态管理配置
     * 提供账户状态的实时快照
     */
    status: {
        /**
         * 构建账户状态快照
         * 用于在管理界面显示账户的实时状态
         * 
         * @param account - 账户对象
         * @returns 账户状态快照
         */
        buildAccountSnapshot: async ({ account }) => {
            // 获取该账户的 WebSocket 连接
            const ws = accountConnections.get(account.accountId);
            // 检查是否已连接
            const isConnected = ws && ws.isConnected();

            return {
                // 账户 ID
                accountId: account.accountId,
                // 账户名称
                name: account.name ?? 'Yeizi Account',
                // 是否启用
                enabled: account.enabled,
                // 是否已配置
                configured: account.configured,
                // WebSocket 是否已连接
                connected: isConnected,
                // 是否正在运行
                running: account.enabled && account.configured,
            };
        },
    },

    outbound: {
        deliveryMode: 'direct' as const,
        chunker: (text: string, _limit: number) => [text],
        textChunkLimit: 4096,
        sendText: async ({ to, text, accountId }) => {
            const wsClient = accountConnections.get(accountId ?? 'default');
            const messageId = Date.now().toString();

            const runtime = getRuntime();
            
            // 使用全局 logger 或从 runtime 获取 logger
            const logger = (runtime as any).logger || console;
            logger.info(`[Yeizi] sendText called: to=${to}, text=${text}, accountId=${accountId}`);
            
            if (!wsClient || !wsClient.isConnected()) {
                logger.info(`[Yeizi] sendText: WebSocket not connected, returning failure`);
                return { channel: 'yeizi', ok: false, messageId };
            }

            const sent = wsClient.send({
                type: 'response',
                payload: { content: text, messageId, to },
            });

            logger.info(`[Yeizi] sendText: sent=${sent}`);
            return { channel: 'yeizi', ok: sent, messageId };
        },
    },

    /**
     * 网关配置
     * 管理账户的启动、停止和消息处理
     */
    gateway: {
        /**
         * 启动账户
         * 建立与后端服务的连接（鉴权 + WebSocket）
         * 
         * @param ctx - 网关上下文，包含配置、日志、状态管理等
         */
        startAccount: async (ctx: ChannelGatewayContext<ResolvedAccount>) => {
            // 从上下文解构所需属性
            const { account, accountId, cfg, log, setStatus } = ctx;

            // 设置账户状态为启动中
            setStatus({ accountId });
            log?.info(`starting yeizi[${accountId}]`);

            try {
                // ========== 第一步：鉴权 ==========
                // 向后端 API 发送鉴权请求，获取访问令牌
                const authResponse = await fetch(`${account.config.baseUrl}/api/auth/token`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        // 应用标识
                        appKey: account.config.appKey,
                        // 应用密钥    
                        appSecret: account.config.appSecret,
                    }),
                });

                // 检查鉴权是否成功
                if (!authResponse.ok) {
                    throw new Error(`鉴权失败: ${authResponse.status}`);
                }

                // 解析鉴权响应，提取 token
                const authData = await authResponse.json() as { token: string };
                const token = authData.token;
                log?.info(`[Yeizi] Auth success, token: ${token.substring(0, 10)}...`);

                // ========== 第二步：建立 WebSocket 连接 ==========
                const wsClient = new WebSocketClient({
                    // WebSocket 连接地址
                    url: `${account.config.websocketUrl}/ws/plugin`,
                    // 访问令牌
                    token,

                    // WebSocket 连接打开回调
                    onOpen: () => {
                        log?.info(`[Yeizi] WebSocket connected`);
                    },

                    // 收到消息回调
                    onMessage: async (message: WebSocketMessage) => {
                        log?.info(`[Yeizi] Received WebSocket message: ${JSON.stringify(message)}`);

                        // 只处理文本消息
                        if (message.type === 'message' && message.text) {
                            const runtime = getRuntime();

                            // 从 bindings 中查找匹配的 AgentId
                            const binding = cfg.bindings?.find(
                                (b) =>
                                    b.match?.channel === 'yeizi' &&
                                    b.match?.accountId === accountId
                            );
                            const agentId = binding?.agentId ?? 'main';

                            // 构建入站上下文载荷
                            // 将 WebSocket 消息转换为 OpenClaw 内部格式
                            const ctxPayload = {
                                // 消息正文
                                Body: message.text,
                                // 给 Agent 的消息
                                BodyForAgent: message.text,
                                // 原始载荷
                                RawBody: JSON.stringify(message),
                                // 发送者
                                From: message.from ?? 'unknown',
                                // 接收者
                                To: message.to ?? 'yeizi',
                                // 聊天类型：私聊
                                ChatType: 'dm' as const,
                                // 提供者
                                Provider: 'yeizi',
                                // 界面类型
                                Surface: 'yeizi',
                                // 智能体 ID
                                AgentId: agentId,
                                // 时间戳
                                Timestamp: Date.now(),
                                // 账户 ID
                                AccountId: accountId,
                                // 消息 ID
                                MessageSid: message.messageId ?? Date.now().toString(),
                                // 来源通道
                                OriginatingChannel: 'yeizi',
                                // 原始接收者
                                OriginatingTo: message.to ?? 'yeizi',
                            };


                            // 完成入站上下文
                            const finalized = runtime.channel.reply.finalizeInboundContext(ctxPayload);

                            // Debug: 打印 ctxPayload 和 finalized
                            log?.info(`[Yeizi] ctxPayload: ${JSON.stringify(ctxPayload)}`);
                            log?.info(`[Yeizi] finalized: ${JSON.stringify(finalized)}`);

                            // 分发回复并缓冲块调度器
                            // 将 AI 的响应发送回 Web 前端
                            log?.info(`[Yeizi] Calling dispatchReplyWithBufferedBlockDispatcher...`);
                            try {
                                const result = await runtime.channel.reply.dispatchReplyWithBufferedBlockDispatcher({
                                    ctx: finalized,
                                    cfg,
                                    dispatcherOptions: {
                                        /**
                                         * 投递函数
                                         * 当 AI 生成完整响应时调用
                                         */
                                        deliver: async (payload: any, info?: any) => {
                                            log?.info(`[Yeizi] deliver called! payload: ${JSON.stringify(payload)}, info: ${JSON.stringify(info)}`);

                                            // 提取响应文本
                                            const textOut = String(payload.text ?? payload.body ?? '');

                                            if (!textOut.trim()) {
                                                log?.info(`[Yeizi] Empty text, skipping`);
                                                return;
                                            }

                                            // 确定回复目标（发给原消息的发送者）
                                            const target = message.from;

                                            log?.info(`[Yeizi] AI reply: ${textOut}`);

                                            // 获取 WebSocket 连接并发送响应
                                            const wsClient = accountConnections.get(accountId);
                                            if (wsClient && wsClient.isConnected()) {
                                                wsClient.send({
                                                    type: 'response',
                                                    payload: {
                                                        content: textOut,
                                                        messageId: message.messageId,
                                                        to: target,
                                                    },
                                                });
                                            }
                                        },
                                    },
                                });
                                log?.info(`[Yeizi] dispatchReplyWithBufferedBlockDispatcher completed, result: ${JSON.stringify(result)}`);
                            } catch (error) {
                                log?.error(`[Yeizi] dispatchReplyWithBufferedBlockDispatcher error: ${error}`);
                            }
                        }
                    },

                    // WebSocket 错误回调
                    onError: (error: Error) => {
                        log?.error(`[Yeizi] WebSocket error: ${error.message}`);
                    },

                    // WebSocket 关闭回调
                    onClose: () => {
                        log?.info(`[Yeizi] WebSocket disconnected`);
                    },
                });

                // 发起 WebSocket 连接
                wsClient.connect();
                // 保存连接引用
                accountConnections.set(accountId, wsClient);

                // ========== 第三步：等待停止信号 ==========
                // 返回一个 Promise，当收到 abort 信号时才会 resolve
                // 这确保账户在 OpenClaw 运行时一直保持活动状态
                return new Promise<void>((resolve) => {
                    ctx.abortSignal?.addEventListener('abort', () => {
                        log?.info(`[Yeizi] Stopping account: ${accountId}`);

                        // 断开 WebSocket 连接
                        const wsClient = accountConnections.get(accountId);
                        if (wsClient) {
                            wsClient.disconnect();
                            accountConnections.delete(accountId);
                        }

                        // 完成清理，resolve Promise
                        resolve();
                    });
                });
            } catch (error) {
                // 记录错误并抛出
                log?.error(`[Yeizi] Failed to start account: ${error}`);
                throw error;
            }
        },
    },
};

export default plugin;
