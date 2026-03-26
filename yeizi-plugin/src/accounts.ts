import type { OpenClawConfig } from 'openclaw/plugin-sdk';
import { DEFAULT_ACCOUNT_ID, normalizeAccountId } from 'openclaw/plugin-sdk';
import type { Config, AccountConfig, ResolvedAccount } from './types.js';

/**
 * 列出所有已配置的账户 ID
 */
function listConfiguredAccountIds(cfg: OpenClawConfig): string[] {
    const accounts = (cfg.channels?.yeizi as Config)?.accounts;
    if (!accounts || typeof accounts !== 'object') {
        return [];
    }
    return Object.keys(accounts).filter(Boolean);
}

/**
 * 检查账户是否已配置（需要 appKey, appSecret, baseUrl, websocketUrl）
 */
export function isAccountConfigured(config: {
    appKey?: string;
    appSecret?: string;
    baseUrl?: string;
    websocketUrl?: string;
}): boolean {
    const appKey = typeof config.appKey === 'string' ? config.appKey.trim() : '';
    const appSecret = typeof config.appSecret === 'string' ? config.appSecret.trim() : '';
    const baseUrl = typeof config.baseUrl === 'string' ? config.baseUrl.trim() : '';
    const websocketUrl = typeof config.websocketUrl === 'string' ? config.websocketUrl.trim() : '';
    return Boolean(appKey && appSecret && baseUrl && websocketUrl);
}

/**
 * 列出所有账户 ID
 * 如果没有配置账户，返回默认账户
 */
export function listAccountIds(cfg: OpenClawConfig): string[] {
    const ids = listConfiguredAccountIds(cfg);
    if (ids.length === 0) {
        return [DEFAULT_ACCOUNT_ID];
    }
    return [...ids].sort((a, b) => a.localeCompare(b));
}

/**
 * 获取原始账户配置
 */
function resolveAccountConfig(
    cfg: OpenClawConfig,
    accountId: string,
): AccountConfig | undefined {
    const accounts = (cfg.channels?.yeizi as Config)?.accounts;
    if (!accounts || typeof accounts !== 'object') {
        return undefined;
    }
    return accounts[accountId];
}

/**
 * 合并顶级配置和账户级别配置
 * 账户级别字段会覆盖顶级字段
 */
function mergeAccountConfig(cfg: OpenClawConfig, accountId: string): AccountConfig {
    const yeiziCfg = cfg.channels?.yeizi as Config | undefined;

    const base: AccountConfig = {
        appKey: yeiziCfg?.appKey ?? '',
        appSecret: yeiziCfg?.appSecret ?? '',
        baseUrl: yeiziCfg?.baseUrl ?? '',
        websocketUrl: yeiziCfg?.websocketUrl ?? '',
        enabled: yeiziCfg?.enabled,
    };

    const account = resolveAccountConfig(cfg, accountId) ?? {};

    return {
        ...base,
        ...account,
    };
}

/**
 * 解析完整的账户信息
 */
export function resolveAccount(
    cfg: OpenClawConfig,
    accountId?: string | null,
): ResolvedAccount {
    const resolvedAccountId = normalizeAccountId(accountId);
    const yeiziCfg = cfg.channels?.yeizi as Config | undefined;

    const baseEnabled = yeiziCfg?.enabled !== false;

    const merged = mergeAccountConfig(cfg, resolvedAccountId);

    const accountEnabled = merged.enabled !== false;
    const enabled = baseEnabled && accountEnabled;

    return {
        accountId: resolvedAccountId,
        enabled,
        configured: isAccountConfigured(merged),
        name: merged.name?.trim() || undefined,
        config: merged,
    };
}

/**
 * 列出所有已启用且已配置的账户
 */
export function listEnabledAccounts(cfg: OpenClawConfig): ResolvedAccount[] {
    return listConfiguredAccountIds(cfg)
        .map((accountId) => resolveAccount(cfg, accountId))
        .filter((account) => account.enabled && account.configured);
}
