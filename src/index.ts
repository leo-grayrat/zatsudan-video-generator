import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";
import { mountStudioConfigPanel } from "./studio";

registerRoot(RemotionRoot);

// 副作用：把配置面板挂到 #studio-config-root（index.html 引入）
if (typeof document !== "undefined") {
  mountStudioConfigPanel();
}
