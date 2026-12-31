/**
 * 自定义代码高亮主题（highlight.js CDN 无对应样式文件，需本地注入）
 * - 每段 CSS 均自带 `.code-theme-<name>` 作用域前缀，与 loadScopedTheme 的 CDN 作用域方案一致，
 *   多个主题共存互不冲突；导出 HTML 时通过 style[id^="scoped-hljs-theme-"] 一并带走。
 * - 主题设计目标：背景色调与配色拉开档次（深色霓虹 / 暖色纸张 / 浅色薄荷）。
 */

const CUSTOM_THEME_CSS: Record<string, string> = {
  /* 霓虹赛博：深黑蓝底 + 青/品红霓虹光晕 */
  'neon-cyber': `
.code-theme-neon-cyber .hljs { background: #0a0e1a; color: #d8f3ff; display: block; padding: 1em; }
.code-theme-neon-cyber .hljs-comment,
.code-theme-neon-cyber .hljs-quote { color: #55688f; font-style: italic; }
.code-theme-neon-cyber .hljs-keyword,
.code-theme-neon-cyber .hljs-selector-tag,
.code-theme-neon-cyber .hljs-tag { color: #ff2d95; text-shadow: 0 0 8px rgba(255, 45, 149, 0.55); }
.code-theme-neon-cyber .hljs-string,
.code-theme-neon-cyber .hljs-attr,
.code-theme-neon-cyber .hljs-addition { color: #39ff9e; text-shadow: 0 0 6px rgba(57, 255, 158, 0.4); }
.code-theme-neon-cyber .hljs-number,
.code-theme-neon-cyber .hljs-literal { color: #ffd166; }
.code-theme-neon-cyber .hljs-title,
.code-theme-neon-cyber .hljs-title.function_,
.code-theme-neon-cyber .hljs-name { color: #00e5ff; text-shadow: 0 0 8px rgba(0, 229, 255, 0.5); }
.code-theme-neon-cyber .hljs-built_in,
.code-theme-neon-cyber .hljs-type,
.code-theme-neon-cyber .hljs-class { color: #b388ff; }
.code-theme-neon-cyber .hljs-variable,
.code-theme-neon-cyber .hljs-template-variable { color: #ff7edb; }
.code-theme-neon-cyber .hljs-section,
.code-theme-neon-cyber .hljs-doctag { color: #ff2d95; font-weight: bold; }
.code-theme-neon-cyber .hljs-deletion { color: #ff5c5c; }
.code-theme-neon-cyber .hljs-meta { color: #7f8ea8; }
`,

  /* 暖纸手账：米黄纸张底 + 棕/赭石暖色系 */
  'paper-warm': `
.code-theme-paper-warm .hljs { background: #faeed3; color: #5b4636; display: block; padding: 1em; }
.code-theme-paper-warm .hljs-comment,
.code-theme-paper-warm .hljs-quote { color: #a8987d; font-style: italic; }
.code-theme-paper-warm .hljs-keyword,
.code-theme-paper-warm .hljs-selector-tag { color: #b3541e; font-weight: bold; }
.code-theme-paper-warm .hljs-string,
.code-theme-paper-warm .hljs-addition { color: #8a7a2a; }
.code-theme-paper-warm .hljs-number,
.code-theme-paper-warm .hljs-literal { color: #c2571a; }
.code-theme-paper-warm .hljs-title,
.code-theme-paper-warm .hljs-title.function_,
.code-theme-paper-warm .hljs-name { color: #2e6e5e; font-weight: bold; }
.code-theme-paper-warm .hljs-built_in,
.code-theme-paper-warm .hljs-type,
.code-theme-paper-warm .hljs-class { color: #946a2c; }
.code-theme-paper-warm .hljs-attr,
.code-theme-paper-warm .hljs-attribute,
.code-theme-paper-warm .hljs-variable,
.code-theme-paper-warm .hljs-template-variable { color: #7d5a3c; }
.code-theme-paper-warm .hljs-section,
.code-theme-paper-warm .hljs-doctag { color: #b3541e; font-weight: bold; }
.code-theme-paper-warm .hljs-deletion { color: #a83a3a; }
.code-theme-paper-warm .hljs-meta { color: #9c8b6e; }
`,

  /* 薄荷清新：浅薄荷绿底 + 深绿主色 + 琥珀点缀 */
  'mint-fresh': `
.code-theme-mint-fresh .hljs { background: #eefaf3; color: #1d3a2a; display: block; padding: 1em; }
.code-theme-mint-fresh .hljs-comment,
.code-theme-mint-fresh .hljs-quote { color: #7fa98d; font-style: italic; }
.code-theme-mint-fresh .hljs-keyword,
.code-theme-mint-fresh .hljs-selector-tag { color: #0e7a4e; font-weight: bold; }
.code-theme-mint-fresh .hljs-string,
.code-theme-mint-fresh .hljs-addition { color: #a16207; }
.code-theme-mint-fresh .hljs-number,
.code-theme-mint-fresh .hljs-literal { color: #b45309; }
.code-theme-mint-fresh .hljs-title,
.code-theme-mint-fresh .hljs-title.function_,
.code-theme-mint-fresh .hljs-name { color: #1d6fa5; font-weight: bold; }
.code-theme-mint-fresh .hljs-built_in,
.code-theme-mint-fresh .hljs-type,
.code-theme-mint-fresh .hljs-class { color: #6d28d9; }
.code-theme-mint-fresh .hljs-attr,
.code-theme-mint-fresh .hljs-attribute,
.code-theme-mint-fresh .hljs-variable,
.code-theme-mint-fresh .hljs-template-variable { color: #356553; }
.code-theme-mint-fresh .hljs-section,
.code-theme-mint-fresh .hljs-doctag { color: #0e7a4e; font-weight: bold; }
.code-theme-mint-fresh .hljs-deletion { color: #c0392b; }
.code-theme-mint-fresh .hljs-meta { color: #6b8f7c; }
`,
};

export function isCustomCodeTheme(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(CUSTOM_THEME_CSS, name);
}

/** 带作用域前缀的主题 CSS（导出 HTML 时复用） */
export function getScopedCustomThemeCss(name: string): string | null {
  return CUSTOM_THEME_CSS[name] ?? null;
}

/** 幂等注入主题样式（与 loadScopedTheme 的 styleId 命名一致，可被导出流程收集） */
export function ensureCustomThemeStyle(name: string): void {
  if (!isCustomCodeTheme(name)) return;
  const styleId = `scoped-hljs-theme-${name}`;
  if (document.getElementById(styleId)) return;
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = getScopedCustomThemeCss(name);
  document.head.appendChild(style);
}
