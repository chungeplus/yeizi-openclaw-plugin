import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import authRouter from './routes/auth.js';
import configRouter from './routes/config.js';
import {
  addFrontendClient,
  removeFrontendClient,
  setPluginConnection,
  clearPluginConnection,
  authenticatePlugin,
  sendToPlugin,
  sendToFrontend,
} from './services/websocket.js';
import { getAppConfig } from './services/config.js';

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/api/auth', authRouter);
app.use('/api/config', configRouter);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// 创建HTTP服务器
const server = createServer(app);

// 创建WebSocket服务器
const wss = new WebSocketServer({ server });

/**
 * WebSocket连接处理
 */
wss.on('connection', (ws, req) => {
  const url = new URL(req.url || '', `http://${req.headers.host}`);
  const path = url.pathname;

  console.log(`[WebSocket] 新连接: ${path}`);

  // 前端WebSocket连接
  if (path === '/ws/frontend' || path === '/ws') {
    const userId = url.searchParams.get('userId');

    if (!userId) {
      console.warn('[WebSocket] 前端连接缺少userId');
      ws.close(4000, '缺少userId');
      return;
    }

    // 添加前端客户端
    addFrontendClient(userId, ws);

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log(`[WebSocket] 收到前端消息 ${userId}:`, message);

        // 验证消息格式
        if (message.type !== 'message' || !message.payload) {
          console.warn('[WebSocket] 无效的消息格式');
          return;
        }

        // 转发消息给插件
        // 插件需要自己处理鉴权和消息路由
        const pluginMessage = {
          type: 'message',
          text: message.payload.content,
          to: userId,
          from: userId,
          messageId: message.payload.messageId,
          chatType: 'dm',
        };

        const sent = sendToPlugin(pluginMessage);
        if (!sent) {
          console.warn('[WebSocket] 发送到插件失败');
          // 发送错误消息给前端
          ws.send(JSON.stringify({
            type: 'error',
            payload: {
              content: '发送消息失败，请重试',
              messageId: message.payload.messageId,
            },
          }));
        }
      } catch (error) {
        console.error('[WebSocket] 解析消息错误:', error);
      }
    });

    ws.on('close', () => {
      removeFrontendClient(userId);
    });

    ws.on('error', (error) => {
      console.error(`[WebSocket] 前端错误 ${userId}:`, error);
      removeFrontendClient(userId);
    });

  }
  // 插件WebSocket连接
  else if (path === '/ws/plugin') {
    const pluginToken = url.searchParams.get('token');

    // 简单验证token
    if (!pluginToken) {
      console.warn('[WebSocket] 插件连接缺少token');
      ws.close(4000, '缺少token');
      return;
    }

    // 设置插件连接
    setPluginConnection(ws);

    // 标记为已鉴权（内部测试代码，简化验证）
    authenticatePlugin();

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log('[WebSocket] 插件消息:', message);

        // 处理插件发送的消息
        if (message.type === 'response' && message.payload) {
          // 从消息中提取目标用户
          const targetUserId = message.to || message.payload.to;

          if (targetUserId) {
            // 发送给指定用户
            const sent = sendToFrontend(targetUserId, message);
            if (!sent) {
              console.warn(`[WebSocket] 发送到前端失败: ${targetUserId}`);
            }
          } else {
            // 广播给所有前端用户
            // 这里可以根据实际需求调整
            console.warn('[WebSocket] 插件消息中无目标用户ID');
          }
        }
      } catch (error) {
        console.error('[WebSocket] 解析插件消息错误:', error);
      }
    });

    ws.on('close', () => {
      clearPluginConnection();
    });

    ws.on('error', (error) => {
      console.error('[WebSocket] 插件错误:', error);
      clearPluginConnection();
    });
  }
  // 未知路径
  else {
    console.warn(`[WebSocket] 未知路径: ${path}`);
    ws.close(4000, 'Unknown path');
  }
});

// 启动服务器
server.listen(PORT, () => {
  const config = getAppConfig();
  
  console.log('');
  console.log('========================================');
  console.log('       Web Channel 后端服务已启动');
  console.log('========================================');
  console.log(`端口: ${PORT}`);
  console.log('');
  console.log('接口信息:');
  console.log(`  配置查询: http://localhost:${PORT}/api/config`);
  console.log(`  鉴权接口: http://localhost:${PORT}/api/auth/token`);
  console.log(`  健康检查: http://localhost:${PORT}/health`);
  console.log('');
  console.log('WebSocket:');
  console.log(`  前端连接: ws://localhost:${PORT}/ws`);
  console.log(`  插件连接: ws://localhost:${PORT}/ws/plugin`);
  console.log('');
  console.log('插件安装配置:');
  console.log(`  App Key:      ${config.appKey}`);
  console.log(`  App Secret:   ${config.appSecret}`);
  console.log(`  Base URL:     ${config.baseUrl}`);
  console.log(`  WebSocket URL: ${config.websocketUrl}`);
  console.log('');
  console.log('提示: 上述配置信息可在 /api/config 接口查看');
  console.log('========================================');
  console.log('');
});

// 错误处理
process.on('uncaughtException', (error) => {
  console.error('[Server] 未捕获的异常:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Server] 未处理的拒绝:', promise, '原因:', reason);
});
