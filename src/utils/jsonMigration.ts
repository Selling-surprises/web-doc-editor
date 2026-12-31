import type { EditorSettings } from '@/types/editor';

/** 当前数据格式版本（与 package.json 版本保持一致） */
export const CURRENT_VERSION = '5.1.0';

/** 默认设置（导入时作为合并基底，避免新增字段缺失） */
export const DEFAULT_SETTINGS: EditorSettings = {
  pageTitle: '文档1',
  favicon: '',
  backgroundImage: '',
  opacity: 100,
  enableMobileAdaptation: false,
  mobileBackgroundImage: '',
  enableGlassEffect: false,
  glassBlur: 10,
  enableFloatingToc: true,
  useBlackMask: false,
  tocTitleColor: '#4361ee',
  codeTheme: 'atom-one-dark',
  tocStyle: 'block',
  enableScrollButtons: true,
  wordPageSize: 'A4',
  wordPageOrientation: 'portrait',
};

/**
 * 对旧版内容 HTML 进行规范化，使其兼容当前版本。
 *
 * 历史结构变更统一在此处理，保证导入任意旧版本 JSON 均能正常显示：
 * - 文本链接补全 link-wrapper / link-edit-icon（早期版本部分链接无编辑图标）
 * - 卡片链接统一为内联样式结构（早期版本使用 Tailwind 类，导出 HTML 不可用）
 * - 图片对齐 class 保留（img-left/center/right）
 * - 表格边框/背景尊重既有行内样式
 */
export function migrateContent(content: string): string {
  if (!content) return content;

  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = content;

  // 1. 文本链接：补全 link-wrapper 包裹与编辑图标
  //    旧版/裸 <a>（无 link-wrapper 祖先、非卡片链接）需包裹
  const anchors = Array.from(tempDiv.querySelectorAll('a'));
  anchors.forEach((anchor) => {
    // 跳过卡片链接内部的 a（卡片用 div.link-card 结构）
    if (anchor.closest('.link-card')) return;
    // 已在 link-wrapper 内则跳过
    if (anchor.parentElement?.classList.contains('link-wrapper')) return;

    const href = anchor.getAttribute('href') || '';
    const text = anchor.textContent || href;
    const wrapper = document.createElement('span');
    wrapper.className = 'link-wrapper';
    wrapper.style.cssText = 'display: inline-block; position: relative;';

    const icon = document.createElement('span');
    icon.className = 'link-edit-icon';
    icon.setAttribute('contenteditable', 'false');
    icon.setAttribute('unselectable', 'on');
    icon.setAttribute('data-ignore-count', 'true');
    icon.style.cssText =
      'position: absolute; left: -18px; top: 0; cursor: pointer; opacity: 0; transition: opacity 0.2s; font-size: inherit; display: inline-block; white-space: nowrap; user-select: none; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; pointer-events: auto; width: 0; overflow: visible;';
    icon.textContent = '✏️';

    // 规范化 anchor 内联样式
    anchor.setAttribute('target', '_blank');
    anchor.setAttribute('rel', 'noopener noreferrer');
    anchor.setAttribute('data-link-text', text);
    anchor.style.color = '#4361ee';
    anchor.style.textDecoration = 'underline';
    anchor.style.display = 'inline';

    wrapper.appendChild(icon);
    anchor.parentNode?.insertBefore(wrapper, anchor);
    wrapper.appendChild(anchor);
  });

  // 2. 卡片链接：早期 Tailwind 类结构（link-card-container）转为内联样式
  //    识别特征：<div class="link-card-container"> 内含 <a class="link-card flex ...">
  const oldCards = Array.from(tempDiv.querySelectorAll('.link-card-container'));
  oldCards.forEach((container) => {
    const anchor = container.querySelector('a.link-card');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    const img = container.querySelector('img');
    const titleEl = container.querySelector('h4');
    const descEl = container.querySelector('p');
    const urlEl = container.querySelector('span');

    const title = titleEl?.textContent || href;
    const description = descEl?.textContent || '';
    const image = img?.getAttribute('src') || '';

    const cardId = `card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const newCard = document.createElement('div');
    newCard.className = 'link-card';
    newCard.id = cardId;
    newCard.setAttribute('contenteditable', 'false');
    newCard.setAttribute('data-url', href);
    newCard.setAttribute('data-title', title);
    newCard.setAttribute('data-description', description);
    newCard.setAttribute('data-image', image);
    newCard.style.cssText =
      'border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; margin: 12px 0; display: block; width: 100%; max-height: 120px; box-sizing: border-box; text-decoration: none; color: inherit; transition: all 0.2s; background: #ffffff; position: relative; overflow: hidden;';

    newCard.innerHTML = `<div class="card-actions" style="position: absolute; top: 6px; right: 6px; display: flex; gap: 4px; transition: opacity 0.2s; z-index: 10;"><button class="card-edit-btn" style="padding: 2px 6px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px;">编辑</button><button class="card-delete-btn" style="padding: 2px 6px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px;">删除</button></div><div class="card-content" style="display: flex; gap: 12px; cursor: pointer; height: 100%; align-items: center;">${image ? `<div style="width: 72px; height: 72px; flex-shrink: 0; overflow: hidden; border-radius: 4px;"><img src="${image}" alt="${title}" style="width: 100%; height: 100%; object-fit: cover; display: block;" /></div>` : ''}<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center;"><div style="font-size: 15px; font-weight: 600; color: #1f2937; margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${title}</div>${description ? `<div style="font-size: 12px; color: #6b7280; line-height: 1.4; overflow: hidden; margin-bottom: 4px;">${description}</div>` : ''}<div style="font-size: 12px; color: #9ca3af; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${urlEl?.textContent || href}</div></div></div>`;

    // 保留尾部 <p><br></p>
    const trailing = container.nextElementSibling;
    container.parentNode?.replaceChild(newCard, container);
    // 若紧跟的不是空段落，补一个
    if (!trailing || trailing.tagName !== 'P') {
      const p = document.createElement('p');
      p.innerHTML = '<br>';
      newCard.parentNode?.insertBefore(p, newCard.nextSibling);
    }
  });

  return tempDiv.innerHTML;
}

/** 合并设置：以默认设置为基底，覆盖导入的设置（保证新增字段存在） */
export function migrateSettings(imported: Partial<EditorSettings> | undefined): EditorSettings {
  if (!imported) return { ...DEFAULT_SETTINGS };
  return { ...DEFAULT_SETTINGS, ...imported };
}

export interface ImportedDocument {
  content: string;
  settings: EditorSettings;
  version: string;
}

/**
 * 解析并迁移导入的 JSON 文档，返回与当前版本兼容的结构。
 * 兼容任意历史版本导出的 JSON。
 */
export function parseAndMigrate(jsonData: any): ImportedDocument {
  if (!jsonData || typeof jsonData.content !== 'string') {
    throw new Error('无效的JSON文件格式');
  }

  return {
    content: migrateContent(jsonData.content),
    settings: migrateSettings(jsonData.settings),
    version: CURRENT_VERSION,
  };
}
