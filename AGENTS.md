# AGENTS.md

## 文档管理纪律（用户 2026-12-01 指定，长期遵守）
1. 禁止在根目录新建任何 .md：功能说明 → docs/features/<feature>.md；Bug 修复 → docs/archive/fixes/<date>-<topic>.md；变更记录 → 追加到根目录 CHANGELOG.md，禁止新建 CHANGELOG_v*.md。
2. 一个功能只允许一份文档：改已有功能时更新原文件，禁止新建 GUIDE / QUICKSTART / DEMO / USAGE / TEST 等变体。
3. 禁止生成仪式性文档（FINAL_SUMMARY / IMPLEMENTATION_SUMMARY / DELIVERY_CHECKLIST / VERIFICATION_CHECKLIST / COMPLETION_CHECKLIST / *_REPORT），除非用户明确要求。
4. 任务完成默认交付物只有代码本身；总结写在对话回复中，不落盘成文件。
5. 每次会话结束前自检新建的 .md 并说明理由，无理由立即删除。
6. 文档结构变更时同步更新 docs/DOCUMENTATION_MAP.md。

## 文档布局
- 根目录仅保留 README.md / CHANGELOG.md / AGENTS.md；功能文档在 docs/features/（link-card、toc、context-menu、code-theme、glass-effect、import-export、editor-features、user-guide），过程文档在 docs/（demo-script、test-guide、final-summary、verification-checklist、project-status），Bug 修复记录在 docs/archive/fixes/（含 INDEX.md 索引），文档索引见 docs/DOCUMENTATION_MAP.md。2026-12-01 由 145 个根目录散落文档整理而成。

## 依赖
- 原项目依赖齐全（React 18 + Vite 5 + Tailwind 3），表格相关新增仅使用项目已有依赖（lucide-react、Tailwind），未新增第三方包。
- pnpm v10 需要 `pnpm.onlyBuiltDependencies: ["esbuild"]` 放行 esbuild 安装脚本，否则 vite 启动报 esbuild 二进制不可用。

## 架构
- 基于 contentEditable + document.execCommand 的自研富文本编辑器，核心页面 `src/pages/Editor.tsx`（约 3900 行）承担命令分发。
- 表格交互链路：`src/hooks/useTableInteraction.ts`（鼠标+触屏拖选/整行整列选/列宽拖拽/tableCommand 入口）→ `src/components/editor/TableFloatingToolbar.tsx`（桌面悬浮工具条 / 移动端底部横滑工具条）→ `src/utils/tableUtils.ts`（网格模型 buildTableGrid、合并/拆分、快照 restoreTable、列宽读写）。插入入口为 `TableGridPicker`（工具栏网格选择器，已替换 EnhancedTableDialog）。
- 表格选区用 `.selected` CSS 类标记，contextDetector 通过该类识别多选上下文。
- 移动端：底部工具栏 `MobileToolbar` 为唯一工具入口（顶部 EditorToolbar 用 `hidden md:block` 隐藏）。插入类对话框（Link/Image/Video/Audio/SpecialChars/FindReplace/TableGridPicker）在 Editor.tsx 以隐藏节点挂载（`mobileDialogRefs` + `openMobileDialog` 程序化点击 DialogTrigger 打开）；新增插入类弹窗需同步挂载，否则移动端打不开。
- EditorToolbar 内部持有自己的对话框实例，其 open 状态不可从外部控制；移动端复用需另挂隐藏实例。
- 右键菜单：`useContextMenu` + `contextMenuBuilder` + `contextDetector`，表格属性对话框（TablePropertiesDialog）仍由右键菜单触发。
- 内容变更统一回调 `handleContentChange(innerHTML)` 持久化。
- 代码高亮主题走 highlight.js 11.9.0 CDN 样式 + `.code-theme-<name>` 作用域前缀（loadScopedTheme）；CDN 无 rainbow / gradient-* 样式文件（fetch 404 会退化成默认白底，视觉雷同）。本地自定义主题集中在 `src/utils/customCodeThemes.ts`（自带作用域前缀，styleId 命名为 `scoped-hljs-theme-<name>` 才能被导出 HTML 收集），编辑器与 CodeDialog 预览均通过 ensureCustomThemeStyle 注入。

## What Didn't Work
- ❌ 原项目 package.json 的 dev/build 脚本被作者禁用为 echo 占位 → 平台 start-dev 直接执行 `pnpm run dev` 会白屏；已改回真实 vite 命令（dev 监听 0.0.0.0:3015）。
- ❌ `pnpm run dev` 沿用旧脚本会提示 "only use lint" → 一律用真实 vite 脚本，mise.toml 任务直调 vite。
- ❌ pnpm 默认阻止 esbuild postinstall，顶层 .bin 缺 esbuild 链接导致 vite 失败 → package.json 声明 onlyBuiltDependencies 后重新安装即可，无需手工软链。

## Lessons
- 焦点丢失旧 BUG 根因：EditorContent 的 useEffect 在 content 状态变化时重设 innerHTML，自触发的输入/命令也会走该链路导致光标被破坏；修复方式是 lastEmittedRef 记录自身 emit 的内容并跳过重设。工具栏按钮需 `onPointerDown preventDefault` 防止点击时编辑器失焦。
- 移动端通过 `pointer: coarse` / 视口宽度判断，编辑器自带右键菜单（useContextMenu）在移动端直接忽略；表格浮动工具条在移动端返回 null，表格操作统一走底部工具栏「插入 → 表格」子面板。
- 触屏表格选区必须在 touchstart 命中单元格时 `preventDefault()` 并注册 `{ passive: false }`，否则浏览器同时启动原生文字选择（出现光标），用户会误以为表格选不中。
- 触屏上 `preventDefault` 会抑制原生 dblclick，双击进编辑需在 touchend 自行检测（同一单元格 300ms 内两次点按）；编辑态（cell-editing 类）下 touchstart 对同格不再拦截，恢复原生光标。
- 原始 zip 导入的第三方历史项目常带禁用的 npm scripts，导入后先核对 package.json scripts 与平台启动命令（pnpm run dev）是否匹配。
