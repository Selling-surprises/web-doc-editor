# 右键菜单

> 本文档由根目录多个过程文档合并整理（2026-12-01），各来源内容原样保留、分节存放，未改写原文。


---

<!-- 来源：CONTEXT_MENU_GUIDE.md -->

# Word 风格右键菜单系统 - 完整实现文档

## 版本信息
- **版本号**: v4.0.0
- **更新日期**: 2026-03-03
- **新增功能**: 完整的上下文敏感右键菜单系统

---

## 一、系统概述

### 1.1 核心特性

✅ **上下文敏感**：根据点击位置自动识别并显示对应菜单
- 段落文本菜单
- 表格操作菜单
- 图片编辑菜单
- 空白处菜单
- 选区菜单

✅ **Word 风格设计**：完全模仿 Microsoft Word 2010+ 的菜单外观和交互
- 蓝白配色方案
- 快捷键提示
- 下划线字母标识
- 子菜单支持
- 禁用状态显示

✅ **完整功能**：
- 基本编辑（剪切、复制、粘贴）
- 段落格式化（缩进、间距、对齐）
- 表格操作（插入/删除行列、合并/拆分单元格、9种对齐方式）
- 图片处理（环绕文字、旋转、翻转、对齐）
- 列表格式（项目符号、编号）

---

## 二、架构设计

### 2.1 核心组件

```
右键菜单系统
├── 类型定义 (types/contextMenu.ts)
│   ├── ContextMenuItem - 菜单项接口
│   ├── ContextType - 上下文类型
│   └── ContextInfo - 上下文信息
│
├── 工具类
│   ├── ContextDetector - 上下文检测器
│   └── ContextMenuBuilder - 菜单构建器
│
├── UI 组件
│   ├── ContextMenu - 右键菜单组件
│   ├── ParagraphDialog - 段落对话框
│   └── TablePropertiesDialog - 表格属性对话框
│
└── Hooks
    └── useContextMenu - 右键菜单管理 Hook
```

### 2.2 工作流程

```
用户右键点击
    ↓
ContextDetector 检测上下文
    ↓
ContextMenuBuilder 构建菜单项
    ↓
ContextMenu 渲染菜单
    ↓
用户选择菜单项
    ↓
useContextMenu 执行命令
    ↓
更新编辑器内容
```

---

## 三、使用指南

### 3.1 基本集成

在编辑器组件中使用右键菜单：

```tsx
import { useContextMenu } from '@/hooks/useContextMenu';
import { ContextMenu } from '@/components/editor/ContextMenu';
import { ParagraphDialog } from '@/components/editor/ParagraphDialog';
import { TablePropertiesDialog } from '@/components/editor/TablePropertiesDialog';

function Editor() {
  const editorRef = useRef<HTMLDivElement>(null);
  
  const {
    menuState,
    closeMenu,
    executeCommand,
    paragraphDialogOpen,
    setParagraphDialogOpen,
    applyParagraphSettings,
    tablePropertiesDialogOpen,
    setTablePropertiesDialogOpen,
    applyTableSettings
  } = useContextMenu({
    editorRef,
    onCommand: (command, item, context) => {
      // 处理自定义命令
      console.log('自定义命令:', command, item, context);
    }
  });

  return (
    <>
      <div
        ref={editorRef}
        contentEditable
        className="editor-content"
      >
        {/* 编辑器内容 */}
      </div>

      {/* 右键菜单 */}
      {menuState.visible && (
        <ContextMenu
          items={menuState.items}
          position={menuState.position}
          onClose={closeMenu}
          onCommand={executeCommand}
        />
      )}

      {/* 段落对话框 */}
      <ParagraphDialog
        open={paragraphDialogOpen}
        onClose={() => setParagraphDialogOpen(false)}
        onApply={applyParagraphSettings}
      />

      {/* 表格属性对话框 */}
      <TablePropertiesDialog
        open={tablePropertiesDialogOpen}
        onClose={() => setTablePropertiesDialogOpen(false)}
        onApply={applyTableSettings}
      />
    </>
  );
}
```

### 3.2 自定义命令处理

```tsx
const handleCustomCommand = (command: string, item: ContextMenuItem, context: ContextInfo) => {
  switch (command) {
    case 'insertSymbol':
      // 打开符号选择器
      openSymbolPicker();
      break;
      
    case 'newComment':
      // 创建批注
      createComment(context);
      break;
      
    case 'hyperlink':
      // 打开超链接对话框
      openHyperlinkDialog();
      break;
      
    default:
      console.log('未处理的命令:', command);
  }
};

const contextMenu = useContextMenu({
  editorRef,
  onCommand: handleCustomCommand
});
```

---

## 四、上下文类型详解

### 4.1 段落上下文 (paragraph)

**触发条件**：点击普通文本段落

**菜单功能**：
- 剪切、复制、粘贴
- 字体对话框
- 段落对话框
- 项目符号（5种样式）
- 编号（5种样式）
- 插入（分页符、图片、表格等）
- 删除、全选
- 新建批注、链接

**示例代码**：
```tsx
// 检测到段落上下文
{
  type: 'paragraph',
  element: HTMLElement,  // 段落元素
  position: { x: 100, y: 200 }
}
```

### 4.2 表格上下文 (table-cell / table-multi-select)

**触发条件**：点击表格单元格

**菜单功能**：
- 插入行/列（上方、下方、左侧、右侧）
- 删除单元格/行/列/表格
- 选择单元格/行/列/表格
- 合并单元格（需选中多个）
- 拆分单元格（需已合并）
- 表格属性对话框
- 边框和底纹
- 单元格对齐方式（9种）
- 自动调整（根据内容/窗口/固定）
- 文字方向、排序

**示例代码**：
```tsx
// 单个单元格
{
  type: 'table-cell',
  table: HTMLTableElement,
  cell: HTMLTableCellElement,
  row: 0,
  col: 1,
  position: { x: 100, y: 200 }
}

// 多选单元格
{
  type: 'table-multi-select',
  table: HTMLTableElement,
  cells: [HTMLTableCellElement, ...],
  position: { x: 100, y: 200 }
}
```

### 4.3 图片上下文 (image)

**触发条件**：点击图片

**菜单功能**：
- 更改图片、另存为图片
- 大小和位置对话框
- 设置图片格式
- 环绕文字（7种方式）
- 对齐方式（左、中、右）
- 旋转（±90°）、翻转（水平、垂直）
- 裁剪
- 插入题注、超链接

**示例代码**：
```tsx
{
  type: 'image',
  element: HTMLImageElement,
  position: { x: 100, y: 200 }
}
```

### 4.4 空白处上下文 (blank)

**触发条件**：点击空白区域

**菜单功能**：
- 粘贴
- 粘贴选项（保留源格式、合并格式、只保留文本）
- 段落对话框
- 制表位对话框
- 插入符号
- 编号、项目符号
- 全选、字体

**示例代码**：
```tsx
{
  type: 'blank',
  position: { x: 100, y: 200 }
}
```

---

## 五、对话框详解

### 5.1 段落对话框 (ParagraphDialog)

#### 功能选项卡

**缩进和间距**：
- 左侧缩进（字符）
- 右侧缩进（字符）
- 特殊格式：无、首行缩进、悬挂缩进
- 段前间距（行）
- 段后间距（行）
- 行距：单倍、1.5倍、2倍、固定值、多倍

**对齐方式**：
- 左对齐
- 居中
- 右对齐
- 两端对齐

#### 实时预览

对话框底部显示实时预览效果，方便用户查看设置结果。

#### 使用示例

```tsx
<ParagraphDialog
  open={open}
  onClose={() => setOpen(false)}
  onApply={(settings) => {
    console.log('段落设置:', settings);
    // 应用设置到选中段落
  }}
  initialSettings={{
    leftIndent: 2,
    rightIndent: 0,
    specialIndent: 'first-line',
    specialIndentValue: 2,
    spaceBefore: 0,
    spaceAfter: 0.5,
    lineSpacing: '1.5',
    lineSpacingValue: 1.5,
    alignment: 'justify'
  }}
/>
```

### 5.2 表格属性对话框 (TablePropertiesDialog)

#### 功能选项卡

**尺寸**：
- 宽度（px / %）
- 高度（自动 / px）
- 对齐方式（左、中、右）

**边框**：
- 边框宽度（0-10px）
- 边框样式（实线、虚线、点线、双线、无）
- 边框颜色（颜色选择器）
- 实时预览

**样式**：
- 单元格内边距（0-30px）
- 单元格间距（0-20px）
- 背景颜色（颜色选择器）
- 样式预览

#### 使用示例

```tsx
<TablePropertiesDialog
  open={open}
  onClose={() => setOpen(false)}
  onApply={(settings) => {
    console.log('表格设置:', settings);
    // 应用设置到表格
  }}
  initialSettings={{
    width: 100,
    widthUnit: '%',
    height: 0,
    heightUnit: 'auto',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: '#333333',
    alignment: 'center',
    cellPadding: 8,
    cellSpacing: 0,
    backgroundColor: '#ffffff'
  }}
/>
```

---

## 六、表格操作详解

### 6.1 插入行列

```tsx
// 在上方插入行
executeCommand('insertRow', { position: 'above' });

// 在下方插入行
executeCommand('insertRow', { position: 'below' });

// 在左侧插入列
executeCommand('insertCol', { position: 'left' });

// 在右侧插入列
executeCommand('insertCol', { position: 'right' });
```

### 6.2 删除操作

```tsx
// 删除当前行
executeCommand('deleteRow', {});

// 删除当前列
executeCommand('deleteCol', {});

// 删除整个表格
executeCommand('deleteTable', {});
```

### 6.3 合并拆分

```tsx
// 合并选中的单元格（需先选中多个单元格）
executeCommand('mergeCells', {});

// 拆分合并的单元格
executeCommand('splitCell', {});
```

### 6.4 单元格对齐（9种方式）

```tsx
// 顶端左对齐
executeCommand('cellAlign', { align: 'top-left' });

// 顶端居中
executeCommand('cellAlign', { align: 'top-center' });

// 顶端右对齐
executeCommand('cellAlign', { align: 'top-right' });

// 中部左对齐
executeCommand('cellAlign', { align: 'middle-left' });

// 中部居中
executeCommand('cellAlign', { align: 'middle-center' });

// 中部右对齐
executeCommand('cellAlign', { align: 'middle-right' });

// 底端左对齐
executeCommand('cellAlign', { align: 'bottom-left' });

// 底端居中
executeCommand('cellAlign', { align: 'bottom-center' });

// 底端右对齐
executeCommand('cellAlign', { align: 'bottom-right' });
```

### 6.5 选择操作

```tsx
// 选择当前单元格
executeCommand('selectCell', {});

// 选择当前行
executeCommand('selectRow', {});

// 选择当前列
executeCommand('selectCol', {});

// 选择整个表格
executeCommand('selectTable', {});
```

---

## 七、图片操作详解

### 7.1 环绕文字（7种方式）

```tsx
// 嵌入型
executeCommand('wrapText', { value: 'inline' });

// 四周型
executeCommand('wrapText', { value: 'square' });

// 紧密型
executeCommand('wrapText', { value: 'tight' });

// 穿越型
executeCommand('wrapText', { value: 'through' });

// 上下型环绕
executeCommand('wrapText', { value: 'top-bottom' });

// 衬于文字下方
executeCommand('wrapText', { value: 'behind' });

// 浮于文字上方
executeCommand('wrapText', { value: 'in-front' });
```

### 7.2 旋转和翻转

```tsx
// 向右旋转 90°
executeCommand('rotate', { angle: 90 });

// 向左旋转 90°
executeCommand('rotate', { angle: -90 });

// 垂直翻转
executeCommand('flip', { direction: 'vertical' });

// 水平翻转
executeCommand('flip', { direction: 'horizontal' });
```

### 7.3 对齐方式

```tsx
// 左对齐
executeCommand('alignImage', { align: 'left' });

// 居中
executeCommand('alignImage', { align: 'center' });

// 右对齐
executeCommand('alignImage', { align: 'right' });
```

---

## 八、样式定制

### 8.1 菜单样式

右键菜单使用 Tailwind CSS 类，可以通过修改 `ContextMenu.tsx` 中的类名来定制样式：

```tsx
// 菜单容器
className="fixed bg-card border border-border shadow-xl rounded-md py-1 min-w-[180px] max-w-[280px] z-[10000]"

// 菜单项
className="px-3 py-1.5 flex items-center justify-between cursor-pointer transition-colors text-sm hover:bg-[#e5f3ff] hover:text-foreground"

// 禁用状态
className="text-muted-foreground cursor-not-allowed"

// 分隔线
className="h-px bg-border my-1"
```

### 8.2 Word 风格配色

```css
/* 悬浮背景色 */
--hover-bg: #e5f3ff;

/* 边框颜色 */
--border-color: #c0c0c0;

/* 阴影 */
--shadow: 2px 2px 8px rgba(0,0,0,0.15);

/* 字体 */
--font-family: 'Microsoft YaHei', 'Segoe UI', sans-serif;
```

---

## 九、高级功能

### 9.1 自定义上下文检测

```tsx
import { ContextDetector } from '@/utils/contextDetector';

// 扩展上下文检测器
class CustomContextDetector extends ContextDetector {
  static detectContext(event: MouseEvent, editorElement: HTMLElement): ContextInfo {
    // 自定义检测逻辑
    const target = event.target as HTMLElement;
    
    // 检测自定义元素
    if (target.classList.contains('custom-element')) {
      return {
        type: 'custom' as any,
        element: target,
        position: { x: event.clientX, y: event.clientY }
      };
    }
    
    // 调用默认检测
    return super.detectContext(event, editorElement);
  }
}
```

### 9.2 自定义菜单项

```tsx
import { ContextMenuBuilder } from '@/utils/contextMenuBuilder';

// 扩展菜单构建器
class CustomMenuBuilder extends ContextMenuBuilder {
  static buildMenu(context: ContextInfo): ContextMenuItem[] {
    // 获取默认菜单
    const defaultMenu = super.buildMenu(context);
    
    // 添加自定义菜单项
    if (context.type === 'paragraph') {
      defaultMenu.push({
        label: '自定义功能',
        command: 'customCommand',
        icon: '⚡',
        divider: true
      });
    }
    
    return defaultMenu;
  }
}
```

### 9.3 命令拦截和修改

```tsx
const handleCommand = (command: string, item: ContextMenuItem, context: ContextInfo) => {
  // 拦截特定命令
  if (command === 'delete') {
    // 显示确认对话框
    if (!confirm('确定要删除吗？')) {
      return; // 取消操作
    }
  }
  
  // 修改命令参数
  if (command === 'insertRow') {
    console.log('插入行，位置:', item.position);
    // 执行自定义逻辑
  }
  
  // 调用默认处理
  defaultCommandHandler(command, item, context);
};
```

---

## 十、测试指南

### 10.1 功能测试清单

#### 段落菜单
- [ ] 剪切、复制、粘贴
- [ ] 打开字体对话框
- [ ] 打开段落对话框
- [ ] 应用项目符号（5种样式）
- [ ] 应用编号（5种样式）
- [ ] 插入子菜单功能
- [ ] 删除、全选

#### 表格菜单
- [ ] 插入行（上方、下方）
- [ ] 插入列（左侧、右侧）
- [ ] 删除行、列、表格
- [ ] 选择单元格、行、列、表格
- [ ] 合并单元格（多选）
- [ ] 拆分单元格
- [ ] 打开表格属性对话框
- [ ] 9种单元格对齐方式
- [ ] 自动调整功能

#### 图片菜单
- [ ] 7种环绕文字方式
- [ ] 旋转（±90°）
- [ ] 翻转（水平、垂直）
- [ ] 3种对齐方式
- [ ] 打开大小和位置对话框

#### 对话框
- [ ] 段落对话框：所有设置项生效
- [ ] 段落对话框：实时预览
- [ ] 表格属性对话框：所有设置项生效
- [ ] 表格属性对话框：实时预览

### 10.2 交互测试

- [ ] 右键菜单正确显示
- [ ] 菜单边界检测（不超出视口）
- [ ] 子菜单正确展开
- [ ] 悬浮效果正常
- [ ] 禁用项不可点击
- [ ] 点击外部关闭菜单
- [ ] ESC 键关闭菜单
- [ ] 快捷键提示正确显示

---

## 十一、常见问题

### Q1: 右键菜单不显示？

**A**: 检查以下几点：
1. 确保 `editorRef` 正确绑定到编辑器元素
2. 确保编辑器元素有 `contentEditable` 属性
3. 检查是否有其他事件监听器阻止了默认行为

### Q2: 菜单位置不正确？

**A**: 菜单组件会自动进行边界检测，如果位置不正确：
1. 检查父容器是否有 `overflow: hidden`
2. 确保菜单的 `z-index` 足够高（默认 10000）
3. 检查是否有 CSS transform 影响定位

### Q3: 对话框不显示？

**A**: 确保：
1. 对话框组件已正确导入
2. 对话框的 `open` 状态正确管理
3. 没有其他元素遮挡对话框

### Q4: 表格操作不生效？

**A**: 检查：
1. 表格结构是否正确（`<table><tbody><tr><td>`）
2. 单元格是否正确选中（`.selected` 类）
3. 是否有其他脚本干扰表格操作

### Q5: 如何添加自定义菜单项？

**A**: 扩展 `ContextMenuBuilder` 类：
```tsx
class CustomMenuBuilder extends ContextMenuBuilder {
  static buildMenu(context: ContextInfo): ContextMenuItem[] {
    const menu = super.buildMenu(context);
    menu.push({ label: '自定义', command: 'custom' });
    return menu;
  }
}
```

---

## 十二、性能优化

### 12.1 菜单渲染优化

- 使用 React Portal 避免重排
- 菜单项使用 `React.memo` 优化
- 子菜单懒加载

### 12.2 事件处理优化

- 使用事件委托减少监听器数量
- 防抖处理频繁触发的事件
- 及时清理事件监听器

### 12.3 内存管理

- 关闭菜单时清理 DOM
- 避免循环引用
- 使用 WeakMap 存储临时数据

---

## 十三、浏览器兼容性

| 浏览器 | 版本 | 支持情况 |
|--------|------|---------|
| Chrome | 90+ | ✅ 完全支持 |
| Firefox | 88+ | ✅ 完全支持 |
| Safari | 14+ | ✅ 完全支持 |
| Edge | 90+ | ✅ 完全支持 |
| IE | 11 | ❌ 不支持 |

---

## 十四、更新日志

### v4.0.0 (2026-03-03)

#### 🎉 新增功能
- ✅ 完整的上下文敏感右键菜单系统
- ✅ 段落对话框（缩进、间距、对齐）
- ✅ 表格属性对话框（尺寸、边框、样式）
- ✅ 表格操作（插入/删除行列、合并/拆分、9种对齐）
- ✅ 图片操作（环绕文字、旋转、翻转、对齐）
- ✅ 列表格式（项目符号、编号）

#### 🎨 UI 改进
- ✅ Word 2010 风格菜单设计
- ✅ 蓝白配色方案
- ✅ 快捷键提示
- ✅ 子菜单支持
- ✅ 禁用状态显示

#### ⚡ 性能优化
- ✅ React Portal 渲染
- ✅ 事件委托
- ✅ 菜单懒加载

---

## 十五、相关文件

### 核心文件
- `/src/types/contextMenu.ts` - 类型定义
- `/src/utils/contextDetector.ts` - 上下文检测器
- `/src/utils/contextMenuBuilder.ts` - 菜单构建器
- `/src/components/editor/ContextMenu.tsx` - 右键菜单组件
- `/src/components/editor/ParagraphDialog.tsx` - 段落对话框
- `/src/components/editor/TablePropertiesDialog.tsx` - 表格属性对话框
- `/src/hooks/useContextMenu.ts` - 右键菜单 Hook

---

## 十六、下一步计划

### 待实现功能
- [ ] 字体对话框
- [ ] 拆分单元格对话框（指定行列数）
- [ ] 图片大小和位置对话框
- [ ] 边框和底纹对话框
- [ ] 制表位对话框
- [ ] 符号选择器
- [ ] 批注功能
- [ ] 超链接对话框

### 功能增强
- [ ] 粘贴选项（保留源格式、合并格式、只保留文本）
- [ ] 表格自动调整（根据内容/窗口）
- [ ] 图片裁剪功能
- [ ] 表格排序功能
- [ ] 文字方向设置

---

**享受 Word 级别的编辑体验！** 📝

---

<!-- 来源：CONTEXT_MENU_QUICKSTART.md -->

# 右键菜单系统 - 快速集成指南

## 一、5分钟快速集成

### 步骤 1: 导入必要的组件和 Hook

```tsx
import { useRef } from 'react';
import { useContextMenu } from '@/hooks/useContextMenu';
import { ContextMenu } from '@/components/editor/ContextMenu';
import { ParagraphDialog } from '@/components/editor/ParagraphDialog';
import { TablePropertiesDialog } from '@/components/editor/TablePropertiesDialog';
```

### 步骤 2: 在编辑器组件中使用

```tsx
function YourEditor() {
  // 1. 创建编辑器引用
  const editorRef = useRef<HTMLDivElement>(null);
  
  // 2. 使用右键菜单 Hook
  const {
    menuState,
    closeMenu,
    executeCommand,
    paragraphDialogOpen,
    setParagraphDialogOpen,
    applyParagraphSettings,
    tablePropertiesDialogOpen,
    setTablePropertiesDialogOpen,
    applyTableSettings
  } = useContextMenu({
    editorRef,
    onCommand: (command, item, context) => {
      // 可选：处理自定义命令
      console.log('命令:', command, '上下文:', context);
    }
  });

  return (
    <div>
      {/* 3. 编辑器内容区域 */}
      <div
        ref={editorRef}
        contentEditable
        className="editor-content p-8 min-h-[500px] border rounded-lg"
      >
        <p>在这里右键点击试试！</p>
      </div>

      {/* 4. 右键菜单 */}
      {menuState.visible && (
        <ContextMenu
          items={menuState.items}
          position={menuState.position}
          onClose={closeMenu}
          onCommand={executeCommand}
        />
      )}

      {/* 5. 段落对话框 */}
      <ParagraphDialog
        open={paragraphDialogOpen}
        onClose={() => setParagraphDialogOpen(false)}
        onApply={applyParagraphSettings}
      />

      {/* 6. 表格属性对话框 */}
      <TablePropertiesDialog
        open={tablePropertiesDialogOpen}
        onClose={() => setTablePropertiesDialogOpen(false)}
        onApply={applyTableSettings}
      />
    </div>
  );
}
```

### 步骤 3: 完成！

现在你的编辑器已经支持完整的右键菜单功能了！

---

## 二、功能演示

### 测试段落菜单

1. 在编辑器中输入一些文字
2. 右键点击文字
3. 选择"段落(P)..."打开段落对话框
4. 调整缩进、间距、对齐等设置
5. 点击"确定"应用设置

### 测试表格菜单

1. 在编辑器中插入一个表格：
```html
<table style="border-collapse: collapse; width: 100%;">
  <tr>
    <td style="border: 1px solid #333; padding: 8px;">单元格 1</td>
    <td style="border: 1px solid #333; padding: 8px;">单元格 2</td>
  </tr>
  <tr>
    <td style="border: 1px solid #333; padding: 8px;">单元格 3</td>
    <td style="border: 1px solid #333; padding: 8px;">单元格 4</td>
  </tr>
</table>
```

2. 右键点击表格单元格
3. 尝试以下操作：
   - 插入行/列
   - 删除行/列
   - 选择多个单元格后合并
   - 打开表格属性对话框

### 测试图片菜单

1. 在编辑器中插入图片：
```html
<img src="https://via.placeholder.com/300x200" alt="测试图片" />
```

2. 右键点击图片
3. 尝试以下操作：
   - 环绕文字（选择不同的环绕方式）
   - 旋转图片（±90°）
   - 翻转图片（水平/垂直）
   - 对齐图片（左/中/右）

---

## 三、常用命令速查表

### 基本编辑命令

| 命令 | 快捷键 | 说明 |
|------|--------|------|
| cut | Ctrl+X | 剪切 |
| copy | Ctrl+C | 复制 |
| paste | Ctrl+V | 粘贴 |
| selectAll | Ctrl+A | 全选 |
| delete | Delete | 删除 |

### 段落命令

| 命令 | 说明 |
|------|------|
| paragraphDialog | 打开段落对话框 |
| fontDialog | 打开字体对话框 |
| bullet | 应用项目符号 |
| numbering | 应用编号 |

### 表格命令

| 命令 | 说明 |
|------|------|
| insertRow | 插入行 |
| insertCol | 插入列 |
| deleteRow | 删除行 |
| deleteCol | 删除列 |
| deleteTable | 删除表格 |
| mergeCells | 合并单元格 |
| splitCell | 拆分单元格 |
| cellAlign | 单元格对齐 |
| tableProperties | 表格属性 |

### 图片命令

| 命令 | 说明 |
|------|------|
| wrapText | 环绕文字 |
| rotate | 旋转图片 |
| flip | 翻转图片 |
| alignImage | 对齐图片 |
| imageSizeDialog | 大小和位置 |

---

## 四、自定义配置

### 修改菜单样式

编辑 `src/components/editor/ContextMenu.tsx`：

```tsx
// 修改菜单容器样式
<div
  className="fixed bg-card border border-border shadow-xl rounded-md py-1 min-w-[180px]"
  style={{
    // 自定义样式
    fontFamily: "'Your Font', sans-serif",
    fontSize: '14px'
  }}
>
```

### 添加自定义菜单项

创建自定义菜单构建器：

```tsx
// src/utils/customMenuBuilder.ts
import { ContextMenuBuilder } from '@/utils/contextMenuBuilder';
import { ContextMenuItem, ContextInfo } from '@/types/contextMenu';

export class CustomMenuBuilder extends ContextMenuBuilder {
  static buildMenu(context: ContextInfo): ContextMenuItem[] {
    const menu = super.buildMenu(context);
    
    // 在段落菜单中添加自定义项
    if (context.type === 'paragraph') {
      menu.push({
        label: '我的自定义功能',
        command: 'myCustomCommand',
        icon: '⚡',
        divider: true
      });
    }
    
    return menu;
  }
}
```

然后在 Hook 中使用：

```tsx
import { CustomMenuBuilder } from '@/utils/customMenuBuilder';

// 在 useContextMenu 中
const items = CustomMenuBuilder.buildMenu(context);
```

### 处理自定义命令

```tsx
const contextMenu = useContextMenu({
  editorRef,
  onCommand: (command, item, context) => {
    if (command === 'myCustomCommand') {
      alert('执行自定义命令！');
      // 你的自定义逻辑
    }
  }
});
```

---

## 五、故障排除

### 问题 1: 右键菜单不显示

**解决方案**：
```tsx
// 确保编辑器元素有正确的 ref
<div ref={editorRef} contentEditable>
  {/* 内容 */}
</div>

// 检查 Hook 是否正确初始化
const contextMenu = useContextMenu({ editorRef });
```

### 问题 2: 菜单位置错误

**解决方案**：
```tsx
// 确保菜单容器没有被遮挡
// 检查 z-index 是否足够高（默认 10000）

// 如果父容器有 transform，可能影响 fixed 定位
// 移除父容器的 transform 或使用 absolute 定位
```

### 问题 3: 表格操作不生效

**解决方案**：
```tsx
// 确保表格结构正确
<table>
  <tbody>
    <tr>
      <td>内容</td>
    </tr>
  </tbody>
</table>

// 确保单元格可以被选中
// 添加 .selected 类来标记选中的单元格
```

### 问题 4: 对话框不显示

**解决方案**：
```tsx
// 确保对话框组件已导入
import { ParagraphDialog } from '@/components/editor/ParagraphDialog';

// 确保状态正确管理
const [open, setOpen] = useState(false);

// 确保对话框在 DOM 中渲染
<ParagraphDialog
  open={open}
  onClose={() => setOpen(false)}
  onApply={handleApply}
/>
```

---

## 六、完整示例代码

```tsx
import { useRef } from 'react';
import { useContextMenu } from '@/hooks/useContextMenu';
import { ContextMenu } from '@/components/editor/ContextMenu';
import { ParagraphDialog } from '@/components/editor/ParagraphDialog';
import { TablePropertiesDialog } from '@/components/editor/TablePropertiesDialog';

export function MyEditor() {
  const editorRef = useRef<HTMLDivElement>(null);
  
  const {
    menuState,
    closeMenu,
    executeCommand,
    paragraphDialogOpen,
    setParagraphDialogOpen,
    applyParagraphSettings,
    tablePropertiesDialogOpen,
    setTablePropertiesDialogOpen,
    applyTableSettings
  } = useContextMenu({
    editorRef,
    onCommand: (command, item, context) => {
      console.log('执行命令:', command);
      
      // 处理自定义命令
      switch (command) {
        case 'insertSymbol':
          // 打开符号选择器
          break;
        case 'hyperlink':
          // 打开超链接对话框
          break;
        default:
          console.log('未处理的命令:', command);
      }
    }
  });

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">我的编辑器</h1>
      
      {/* 编辑器 */}
      <div
        ref={editorRef}
        contentEditable
        className="
          min-h-[600px] 
          p-8 
          bg-white 
          border 
          border-gray-300 
          rounded-lg 
          shadow-md
          focus:outline-none
          focus:ring-2
          focus:ring-blue-500
        "
        style={{
          fontSize: '16px',
          lineHeight: '1.8',
          fontFamily: "'Microsoft YaHei', sans-serif"
        }}
      >
        <h2>欢迎使用编辑器</h2>
        <p>在这里右键点击试试！</p>
        
        <h3>功能列表：</h3>
        <ul>
          <li>段落格式化</li>
          <li>表格操作</li>
          <li>图片编辑</li>
          <li>列表格式</li>
        </ul>
        
        <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: '20px' }}>
          <tbody>
            <tr>
              <td style={{ border: '1px solid #333', padding: '8px' }}>单元格 1</td>
              <td style={{ border: '1px solid #333', padding: '8px' }}>单元格 2</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #333', padding: '8px' }}>单元格 3</td>
              <td style={{ border: '1px solid #333', padding: '8px' }}>单元格 4</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 右键菜单 */}
      {menuState.visible && (
        <ContextMenu
          items={menuState.items}
          position={menuState.position}
          onClose={closeMenu}
          onCommand={executeCommand}
        />
      )}

      {/* 段落对话框 */}
      <ParagraphDialog
        open={paragraphDialogOpen}
        onClose={() => setParagraphDialogOpen(false)}
        onApply={applyParagraphSettings}
      />

      {/* 表格属性对话框 */}
      <TablePropertiesDialog
        open={tablePropertiesDialogOpen}
        onClose={() => setTablePropertiesDialogOpen(false)}
        onApply={applyTableSettings}
      />
    </div>
  );
}
```

---

## 七、下一步

### 学习更多

- 阅读完整文档：`CONTEXT_MENU_GUIDE.md`
- 查看类型定义：`src/types/contextMenu.ts`
- 研究源代码：`src/hooks/useContextMenu.ts`

### 扩展功能

- 添加更多对话框（字体、超链接等）
- 自定义菜单项和命令
- 集成到你的应用中

### 获取帮助

- 查看常见问题章节
- 检查浏览器控制台错误
- 参考示例代码

---

**开始使用吧！** 🚀

---

<!-- 来源：RIGHT_CLICK_MENU_USAGE.md -->

# 右键菜单使用说明

## 🎉 右键菜单已成功集成！

现在您可以在编辑器中使用完整的右键菜单功能了。

---

## 📝 如何使用

### 1. 段落文本右键菜单

**操作步骤**：
1. 在编辑器中输入一些文字
2. 右键点击文字
3. 您将看到以下菜单选项：
   - 剪切(T) - Ctrl+X
   - 复制(C) - Ctrl+C
   - 粘贴(P) - Ctrl+V
   - 字体(F)...
   - 段落(P)...
   - 项目符号(N) ▶
   - 编号(G) ▶
   - 插入(I) ▶
   - 删除(D)
   - 全选(A) - Ctrl+A
   - 新建批注(M)
   - 链接(K)...

**段落对话框功能**：
- 点击"段落(P)..."打开段落设置对话框
- 可以设置：
  - 左右缩进
  - 首行缩进/悬挂缩进
  - 段前段后间距
  - 行距（单倍、1.5倍、2倍等）
  - 对齐方式（左、中、右、两端）
- 实时预览效果

---

### 2. 表格右键菜单

**操作步骤**：
1. 在编辑器中插入一个表格（使用工具栏的表格按钮）
2. 右键点击表格单元格
3. 您将看到以下菜单选项：
   - 剪切(T) / 复制(C) / 粘贴(P)
   - 插入(I) ▶
     - 在上方插入行
     - 在下方插入行
     - 在左侧插入列
     - 在右侧插入列
   - 删除单元格(D) ▶
     - 删除单元格
     - 删除行
     - 删除列
     - 删除表格
   - 选择(S) ▶
     - 选择单元格
     - 选择列
     - 选择行
     - 选择表格
   - 合并单元格(M)
   - 拆分单元格(P)...
   - 表格属性(R)...
   - 边框和底纹(B)...
   - 单元格对齐方式(A) ▶
     - 顶端左对齐
     - 顶端居中
     - 顶端右对齐
     - 中部左对齐
     - 中部居中
     - 中部右对齐
     - 底端左对齐
     - 底端居中
     - 底端右对齐
   - 自动调整(F) ▶
   - 文字方向(X)
   - 排序(O)...

**表格属性对话框功能**：
- 点击"表格属性(R)..."打开表格设置对话框
- 可以设置：
  - 表格尺寸（宽度、高度）
  - 边框样式（宽度、样式、颜色）
  - 单元格间距（内边距、间距）
  - 背景颜色
- 实时预览效果

**合并单元格**：
1. 选中多个单元格（按住 Shift 点击）
2. 右键点击
3. 选择"合并单元格(M)"

**拆分单元格**：
1. 右键点击已合并的单元格
2. 选择"拆分单元格(P)..."

---

### 3. 图片右键菜单

**操作步骤**：
1. 在编辑器中插入图片（使用工具栏的图片按钮）
2. 右键点击图片
3. 您将看到以下菜单选项：
   - 剪切(T) / 复制(C) / 粘贴(P)
   - 更改图片(C)
   - 另存为图片(S)...
   - 大小和位置(Z)...
   - 设置图片格式(F)...
   - 环绕文字(W) ▶
     - 嵌入型
     - 四周型
     - 紧密型
     - 穿越型
     - 上下型环绕
     - 衬于文字下方
     - 浮于文字上方
   - 对齐方式(G) ▶
     - 左对齐
     - 居中
     - 右对齐
   - 旋转(R) ▶
     - 向右旋转 90°
     - 向左旋转 90°
     - 垂直翻转
     - 水平翻转
   - 裁剪(P)
   - 插入题注(N)...
   - 超链接(K)...

**环绕文字功能**：
- 选择不同的环绕方式可以改变图片与文字的关系
- 例如：选择"四周型"会让文字环绕在图片四周

**旋转和翻转**：
- 向右/左旋转 90°：旋转图片
- 垂直/水平翻转：镜像翻转图片

---

### 4. 空白处右键菜单

**操作步骤**：
1. 在编辑器的空白区域右键点击
2. 您将看到以下菜单选项：
   - 粘贴(P) - Ctrl+V
   - 粘贴选项 ▶
     - 保留源格式
     - 合并格式
     - 只保留文本
   - 段落(P)...
   - 制表位(T)...
   - 插入符号(I)
   - 编号(N)
   - 项目符号(B)
   - 全选(A) - Ctrl+A
   - 字体(F)...

---

## 🎨 菜单特性

### 视觉设计
- ✅ Word 2010 风格的蓝白配色
- ✅ 悬浮时高亮显示（浅蓝色背景）
- ✅ 快捷键提示（如 Ctrl+C）
- ✅ 下划线字母标识（如 复制(C)）
- ✅ 子菜单箭头指示（▶）
- ✅ 禁用项灰色显示

### 交互功能
- ✅ 自动边界检测（菜单不会超出视口）
- ✅ 子菜单自动展开
- ✅ 点击外部自动关闭
- ✅ ESC 键关闭菜单
- ✅ 上下文敏感（根据点击位置显示不同菜单）

---

## 🔧 故障排除

### 问题：右键菜单不显示

**解决方案**：
1. 确保您在编辑器内容区域右键点击
2. 刷新页面重试
3. 检查浏览器控制台是否有错误信息

### 问题：菜单位置不正确

**解决方案**：
- 菜单会自动进行边界检测
- 如果菜单超出屏幕，会自动调整位置

### 问题：某些菜单项是灰色的

**说明**：
- 灰色菜单项表示当前不可用
- 例如："合并单元格"需要先选中多个单元格
- 例如："拆分单元格"需要单元格已经合并过

---

## 📚 快捷键参考

| 功能 | 快捷键 |
|------|--------|
| 剪切 | Ctrl+X |
| 复制 | Ctrl+C |
| 粘贴 | Ctrl+V |
| 全选 | Ctrl+A |
| 撤销 | Ctrl+Z |
| 重做 | Ctrl+Y |

---

## 🎯 使用技巧

### 1. 快速格式化段落
1. 选中文字
2. 右键点击
3. 选择"段落(P)..."
4. 在对话框中调整设置
5. 点击"确定"应用

### 2. 快速调整表格
1. 右键点击表格单元格
2. 选择"表格属性(R)..."
3. 调整边框、间距等
4. 实时预览效果
5. 点击"确定"应用

### 3. 快速插入行列
1. 右键点击表格单元格
2. 选择"插入(I)"
3. 选择插入位置（上方/下方/左侧/右侧）

### 4. 快速合并单元格
1. 选中多个单元格
2. 右键点击
3. 选择"合并单元格(M)"

---

## 🚀 即将推出的功能

- [ ] 字体对话框
- [ ] 拆分单元格对话框（指定行列数）
- [ ] 图片大小和位置对话框
- [ ] 边框和底纹对话框
- [ ] 制表位对话框
- [ ] 符号选择器
- [ ] 批注功能
- [ ] 超链接对话框（完整版）

---

## 💡 提示

- 右键菜单会根据您点击的位置自动识别上下文
- 在段落、表格、图片、空白处右键会显示不同的菜单
- 所有操作都支持撤销（Ctrl+Z）
- 对话框中的设置会实时预览

---

**享受 Word 级别的编辑体验！** 📝✨
