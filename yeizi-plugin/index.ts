/**
 * Yeizi Plugin 入口点
 */

import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk";
import { plugin, yeiziDock } from "./src/channel.js";
import { setRuntime } from "./src/runtime.js";

export { plugin, yeiziDock } from "./src/channel.js";

const yeizi: any = {
    id: "yeizi",
    name: "Yeizi",
    description: "Yeizi Channel 插件",
    configSchema: emptyPluginConfigSchema(),
    register(api: OpenClawPluginApi) {
        setRuntime(api.runtime);
        api.registerChannel({ plugin, dock: yeiziDock });
    },
};

export function register(api: OpenClawPluginApi) {
    yeizi.register(api);
}

export function activate(api: OpenClawPluginApi) {
    register(api);
}

export default yeizi;
