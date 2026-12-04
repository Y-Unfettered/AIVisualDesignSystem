// AI署名: doubao | 2026-12-04 | 动效实现表的按需加载器：把整套动效（56 个实现、约 78 个模块）从首屏拆出去
/**
 * `lib/motion` 会把第三方 registry（25 张卡）与项目自有、UI 动效（31 个）全部拉进来，
 * 供 `MotionStage` 按 id 取组件。首屏只是资产列表时并不需要它，所以改成第一次真正要渲染
 * 动效舞台时才加载；同一个 Promise 在模块级缓存，多个舞台共享一次请求。
 */
let pending: Promise<typeof import("./motion")> | null = null;

export function loadMotionLib(): Promise<typeof import("./motion")> {
  if (!pending) pending = import("./motion");
  return pending;
}
