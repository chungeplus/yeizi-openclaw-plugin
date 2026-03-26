# Yeizi 插件安装说明

## 快速开始

### 方式一：使用 npm 脚本（推荐）

```bash
# 进入插件目录
cd yeizi-plugin

# 安装插件（需要先配置参数）
npm run install:local -- <app_key> <app_secret> [base_url] [websocket_url]
```

示例：

```bash
# 使用默认地址
npm run install:local -- my-app-key my-app-secret

# 指定自定义地址
npm run install:local -- my-app-key my-app-secret http://localhost:3000 ws://localhost:3000
```

### 方式二：直接运行脚本

```bash
# 进入 scripts 目录
cd yeizi-plugin/scripts

# 运行安装脚本
node setup.mjs <app_key> <app_secret> [base_url] [websocket_url]
```

示例：

```bash
# 使用默认地址
node setup.mjs my-app-key my-app-secret

# 指定自定义地址
node setup.mjs my-app-key my-app-secret http://localhost:3000 ws://localhost:3000
```

## 参数说明

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| app_key | string | ✅ | - | 应用唯一标识符 |
| app_secret | string | ✅ | - | 应用密钥 |
| base_url | string | ❌ | http://localhost:3000 | 后端 HTTP 服务地址 |
| websocket_url | string | ❌ | ws://localhost:3000 | WebSocket 服务地址 |

## 安装步骤

安装脚本会执行以下步骤：

1. **清理旧版本文件** - 删除之前安装的插件文件
2. **清理旧版本配置** - 清理 openclaw.json 中的旧配置
3. **环境检查** - 检查 npm 是否可用
4. **复制文件** - 将插件复制到 OpenClaw 扩展目录
5. **安装依赖** - 安装生产环境依赖
6. **更新配置** - 更新 openclaw.json 配置文件

## 安装后配置

安装完成后，脚本会自动配置以下内容：

```json
{
  "channels": {
    "yeizi": {
      "enabled": true,
      "appKey": "your-app-key",
      "appSecret": "your-app-secret",
      "baseUrl": "http://localhost:3000",
      "websocketUrl": "ws://localhost:3000",
      "accounts": {
        "default": {
          "name": "默认账户",
          "enabled": true,
          ...
        }
      }
    }
  },
  "plugins": {
    "allow": ["yeizi"],
    "entries": {
      "yeizi": { "enabled": true }
    },
    "installs": {
      "yeizi": {
        "source": "path",
        "sourcePath": "...",
        "installPath": "...",
        "version": "1.0.0"
      }
    }
  },
  "bindings": [
    {
      "agentId": "main",
      "match": {
        "channel": "yeizi",
        "accountId": "default"
      }
    }
  ]
}
```

## 手动安装（不使用脚本）

如果需要手动安装，可以：

1. **复制插件文件**：
   ```bash
   cp -r yeizi-plugin ~/.openclaw/extensions/yeizi
   ```

2. **安装依赖**：
   ```bash
   cd ~/.openclaw/extensions/yeizi
   npm install --production
   ```

3. **手动配置 openclaw.json**：
   参考上方「安装后配置」章节

## 常见问题

### Q: 提示"参数不足"？

需要提供至少 2 个参数：app_key 和 app_secret

```bash
# 正确
node setup.mjs my-key my-secret

# 错误（会报错）
node setup.mjs my-key
```

### Q: 提示"未检测到 npm"？

确保已安装 Node.js 和 npm：

```bash
node --version  # 应该显示 v18.x.x 或更高
npm --version   # 应该显示 9.x.x 或更高
```

### Q: 安装后插件不生效？

需要重启 OpenClaw Gateway：

```bash
# 如果使用 systemd
systemctl restart openclaw

# 或者手动重启
openclaw restart
```

### Q: 如何卸载插件？

需要手动清理：

1. 删除插件目录：`rm -rf ~/.openclaw/extensions/yeizi`
2. 从 openclaw.json 中删除 yeizi 相关配置
3. 重启 OpenClaw

## 配置文件位置

- **插件安装目录**：`~/.openclaw/extensions/yeizi`
- **OpenClaw 配置**：`~/.openclaw/openclaw.json`
