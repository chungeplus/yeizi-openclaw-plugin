<template>
  <div class="settings-panel">
    <div class="settings-header">
      <h2>插件安装配置</h2>
      <p class="subtitle">使用以下配置信息安装 Yeizi 插件</p>
    </div>

    <div v-if="loading" class="loading">
      正在加载配置...
    </div>

    <div v-else-if="error" class="error">
      {{ error }}
    </div>

    <div v-else class="config-list">
      <div class="config-item">
        <label>App Key</label>
        <div class="value-row">
          <code>{{ config.appKey }}</code>
          <button @click="copyToClipboard(config.appKey)" class="copy-btn" title="复制">
            📋
          </button>
        </div>
      </div>

      <div class="config-item">
        <label>App Secret</label>
        <div class="value-row">
          <code>{{ config.appSecret }}</code>
          <button @click="copyToClipboard(config.appSecret)" class="copy-btn" title="复制">
            📋
          </button>
        </div>
      </div>

      <div class="config-item">
        <label>Base URL</label>
        <div class="value-row">
          <code>{{ config.baseUrl }}</code>
          <button @click="copyToClipboard(config.baseUrl)" class="copy-btn" title="复制">
            📋
          </button>
        </div>
      </div>

      <div class="config-item">
        <label>WebSocket URL</label>
        <div class="value-row">
          <code>{{ config.websocketUrl }}</code>
          <button @click="copyToClipboard(config.websocketUrl)" class="copy-btn" title="复制">
            📋
          </button>
        </div>
      </div>
    </div>

    <div class="install-command">
      <h3>安装命令</h3>
      <div class="command-box">
        <code>npm run install:local -- {{ config.appKey }} {{ config.appSecret }} {{ config.baseUrl }} {{ config.websocketUrl }}</code>
        <button @click="copyCommand" class="copy-btn" title="复制命令">
          📋
        </button>
      </div>
    </div>

    <div class="tips">
      <h4>💡 安装提示</h4>
      <ul>
        <li>将上述配置复制到 OpenClaw 配置中使用</li>
        <li>或者使用安装脚本自动配置</li>
        <li>配置完成后请重启 OpenClaw Gateway</li>
      </ul>
    </div>

    <div v-if="copied" class="copied-toast">
      ✓ 已复制到剪贴板
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

interface Config {
  appKey: string;
  appSecret: string;
  baseUrl: string;
  websocketUrl: string;
}

const config = ref<Config>({
  appKey: '',
  appSecret: '',
  baseUrl: '',
  websocketUrl: '',
});

const loading = ref(true);
const error = ref('');
const copied = ref(false);

onMounted(async () => {
  try {
    const response = await fetch('/api/config');
    const data = await response.json();
    
    if (data.success) {
      config.value = data.data;
    } else {
      error.value = data.message || '获取配置失败';
    }
  } catch (err) {
    error.value = '无法连接到服务器';
    console.error('获取配置失败:', err);
  } finally {
    loading.value = false;
  }
});

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    showCopiedToast();
  } catch (err) {
    console.error('复制失败:', err);
  }
}

function copyCommand() {
  const cmd = `npm run install:local -- ${config.value.appKey} ${config.value.appSecret} ${config.value.baseUrl} ${config.value.websocketUrl}`;
  copyToClipboard(cmd);
}

function showCopiedToast() {
  copied.value = true;
  setTimeout(() => {
    copied.value = false;
  }, 2000);
}
</script>

<style scoped>
.settings-panel {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.settings-header {
  margin-bottom: 2rem;
  text-align: center;
}

.settings-header h2 {
  margin: 0 0 0.5rem 0;
  color: #333;
}

.subtitle {
  color: #666;
  margin: 0;
}

.loading, .error {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.error {
  color: #e74c3c;
}

.config-list {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.config-item {
  margin-bottom: 1.5rem;
}

.config-item:last-child {
  margin-bottom: 0;
}

.config-item label {
  display: block;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
}

.value-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.value-row code {
  flex: 1;
  background: #fff;
  padding: 0.75rem 1rem;
  border-radius: 4px;
  border: 1px solid #ddd;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  word-break: break-all;
}

.copy-btn {
  padding: 0.5rem 0.75rem;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.2s;
}

.copy-btn:hover {
  background: #0056b3;
}

.install-command {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.install-command h3 {
  margin: 0 0 1rem 0;
  color: #333;
}

.command-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #2d3748;
  color: #e2e8f0;
  padding: 1rem;
  border-radius: 4px;
}

.command-box code {
  flex: 1;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  word-break: break-all;
}

.command-box .copy-btn {
  background: #48bb78;
}

.command-box .copy-btn:hover {
  background: #38a169;
}

.tips {
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  padding: 1.5rem;
}

.tips h4 {
  margin: 0 0 1rem 0;
  color: #333;
}

.tips ul {
  margin: 0;
  padding-left: 1.5rem;
  color: #666;
}

.tips li {
  margin-bottom: 0.5rem;
}

.tips li:last-child {
  margin-bottom: 0;
}

.copied-toast {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: #28a745;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-weight: 500;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}
</style>
