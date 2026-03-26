/**
 * Yeizi Web Channel 插件安装脚本
 * 
 * 用于将 Yeizi 插件安装到 ~/.openclaw/extensions/yeizi
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PLUGIN_NAME = 'yeizi';
const CONFIG_FILE = 'openclaw.json';

function log(msg) {
    console.log(`[Yeizi] ${msg}`);
}

function logError(msg) {
    console.error(`[Yeizi Error] ${msg}`);
}

/**
 * 检查路径是否存在
 */
async function exists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

/**
 * 获取当前脚本目录
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


/**
 * node ./scripts/setup.mjs yeizi-app-key-2026 yeizi-app-secret-2026
 */

/**
 * 解析命令行参数
 * 
 */
function parseArgs() {
    const args = process.argv.slice(2);
    
    if (args.length < 2) {
        logError('参数不足！');
        console.log('');
        console.log('用法: node setup.mjs <app_key> <app_secret> [base_url] [websocket_url]');
        console.log('');
        console.log('示例:');
        console.log('  node setup.mjs my-key my-secret');
        console.log('  node setup.mjs my-key my-secret http://localhost:3000 ws://localhost:3000');
        process.exit(1);
    }

    return {
        appKey: args[0],
        appSecret: args[1],
        baseUrl: args[2] || 'http://localhost:3000',
        websocketUrl: args[3] || 'ws://localhost:3000',
    };
}

/**
 * 获取路径配置
 */
function getPaths(sourceDir) {
    const home = path.join(os.homedir(), '.openclaw');
    return {
        source: sourceDir,
        home: home,
        extensions: path.join(home, 'extensions'),
        target: path.join(home, 'extensions', PLUGIN_NAME),
        config: path.join(home, CONFIG_FILE),
    };
}

/**
 * 主安装流程
 */
async function main() {
    console.log('');
    console.log('========================================');
    console.log('Yeizi 插件安装脚本');
    console.log('========================================');
    console.log('');

    // 1. 解析参数
    const config = parseArgs();
    log(`App Key: ${config.appKey.substring(0, 8)}...`);
    log(`Base URL: ${config.baseUrl}`);
    log(`WebSocket URL: ${config.websocketUrl}`);

    // 2. 查找源码目录
    let sourceDir = __dirname;
    if (!(await exists(path.join(sourceDir, 'package.json')))) {
        sourceDir = path.resolve(__dirname, '..');
        if (!(await exists(path.join(sourceDir, 'package.json')))) {
            logError('找不到 package.json，请确保脚本位于插件目录下');
            process.exit(1);
        }
    }
    log(`源码目录: ${sourceDir}`);

    const paths = getPaths(sourceDir);
    log(`安装目录: ${paths.target}`);
    log(`配置目录: ${paths.config}`);

    // 3. 检查 npm
    log('检查 npm...');
    try {
        execSync('npm --version', { stdio: 'ignore' });
    } catch {
        logError('未检测到 npm，请先安装 Node.js');
        process.exit(1);
    }

    // 4. 创建目录
    log('创建扩展目录...');
    await fs.mkdir(paths.extensions, { recursive: true });

    // 5. 清理旧文件
    if (await exists(paths.target)) {
        log('清理旧插件文件...');
        await fs.rm(paths.target, { recursive: true, force: true });
    }

    // 6. 复制文件
    log('复制插件文件...');
    await fs.cp(sourceDir, paths.target, {
        recursive: true,
        filter: (src) => {
            const name = path.basename(src);
            return !['node_modules', '.git', '.trae', '.vscode', 'scripts', 'examples'].includes(name);
        }
    });

    // 7. 安装依赖
    log('安装依赖...');
    try {
        execSync('npm install --production', { 
            cwd: paths.target, 
            stdio: 'inherit' 
        });
    } catch {
        log('npm install 可能有警告，但继续...');
    }

    // 8. 更新配置文件
    log('更新 OpenClaw 配置...');
    
    let openclawConfig = {};
    if (await exists(paths.config)) {
        try {
            const content = await fs.readFile(paths.config, 'utf8');
            openclawConfig = JSON.parse(content);
        } catch {
            log('配置文件格式错误，将创建新配置');
        }
    }

    // 初始化结构
    openclawConfig.channels = openclawConfig.channels || {};
    openclawConfig.plugins = openclawConfig.plugins || {};
    openclawConfig.bindings = openclawConfig.bindings || [];

    // 添加通道配置
    openclawConfig.channels[PLUGIN_NAME] = {
        enabled: true,
        appKey: config.appKey,
        appSecret: config.appSecret,
        baseUrl: config.baseUrl,
        websocketUrl: config.websocketUrl,
        accounts: {
            default: {
                name: '默认账户',
                enabled: true,
                appKey: config.appKey,
                appSecret: config.appSecret,
                baseUrl: config.baseUrl,
                websocketUrl: config.websocketUrl,
            }
        }
    };

    // 添加到 plugins.allow
    if (!Array.isArray(openclawConfig.plugins.allow)) {
        openclawConfig.plugins.allow = [];
    }
    if (!openclawConfig.plugins.allow.includes(PLUGIN_NAME)) {
        openclawConfig.plugins.allow.push(PLUGIN_NAME);
    }

    // 添加到 plugins.installs
    openclawConfig.plugins.installs = openclawConfig.plugins.installs || {};
    openclawConfig.plugins.installs[PLUGIN_NAME] = {
        source: 'path',
        sourcePath: paths.source,
        installPath: paths.target,
        version: '1.0.0',
        installedAt: new Date().toISOString(),
    };

    // 添加到 plugins.entries
    openclawConfig.plugins.entries = openclawConfig.plugins.entries || {};
    openclawConfig.plugins.entries[PLUGIN_NAME] = { enabled: true };

    // 添加绑定
    const binding = {
        agentId: 'main',
        match: {
            channel: PLUGIN_NAME,
            accountId: 'default'
        }
    };
    const bindingExists = openclawConfig.bindings.some(b =>
        b.agentId === 'main' &&
        b.match?.channel === PLUGIN_NAME &&
        b.match?.accountId === 'default'
    );
    if (!bindingExists) {
        openclawConfig.bindings.push(binding);
        log('已添加默认绑定: main <-> yeizi.default');
    }

    // 写入配置
    await fs.writeFile(paths.config, JSON.stringify(openclawConfig, null, 4), 'utf8');

    console.log('');
    console.log('========================================');
    console.log('安装成功！');
    console.log('========================================');
    console.log('');
    console.log('下一步:');
    console.log('1. 重启 OpenClaw Gateway');
    console.log('2. 确保后端服务正在运行');
    console.log('');
}

main().catch((error) => {
    logError(`安装失败: ${error.message}`);
    process.exit(1);
});
