/**
 * 配置路由
 * 
 * 提供配置查询接口
 */

import { Router } from 'express';
import { getPublicConfig } from '../services/config.js';

const router = Router();

/**
 * 获取当前配置
 * 
 * 返回应用配置信息，包括 appKey、appSecret、baseUrl、websocketUrl
 * 用于插件安装时获取必要的配置信息
 */
router.get('/', (req, res) => {
    try {
        const config = getPublicConfig();
        
        res.json({
            success: true,
            data: {
                appKey: config.appKey,
                appSecret: config.appSecret,
                baseUrl: config.baseUrl,
                websocketUrl: config.websocketUrl,
            },
        });
    } catch (error) {
        console.error('[Config] 获取配置失败:', error);
        res.status(500).json({
            success: false,
            message: '获取配置失败',
        });
    }
});

export default router;
