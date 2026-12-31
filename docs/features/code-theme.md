# 代码块与代码主题

> 本文档由根目录多个过程文档合并整理（2026-12-01），各来源内容原样保留、分节存放，未改写原文。


---

<!-- 来源：CODE_BLOCK_FEATURES.md -->

# 代码块功能更新说明

## 更新内容

### 1. 代码主题切换功能（最新 - v1.2）
- 提供**23种**代码高亮主题供用户选择（从8种扩展到23种）
- **新增**：主题分类功能（经典、现代、复古、明亮、特殊5大类）
- **新增**：15种全新主题，包括Solarized、Gruvbox、Night Owl、Shades of Purple、Rainbow等
- **新增**：A11y无障碍高对比度主题，符合WCAG标准
- **新增**：插入代码对话框内置实时预览功能
- **新增**：在对话框中可直接切换主题并查看效果
- 支持在设置面板中切换主题，立即生效
- 导出HTML时自动应用选择的主题
- 详细说明请查看 [CODE_THEME_FEATURE.md](./CODE_THEME_FEATURE.md)

### 2. 新增 VBScript 语言支持
- 在代码插入对话框中新增了 VBScript 语言选项
- 支持 VBScript 代码的语法高亮显示
- 适用于 Windows 脚本编程场景

### 3. 新增 PowerShell 语言支持
- 在代码插入对话框中新增了 PowerShell 语言选项
- 支持 PowerShell 代码的语法高亮显示

### 4. 修复语言名称显示问题
- 修复了语言名称前面出现多余空格的问题
- 所有语言现在都显示正确的格式化名称（如 "JavaScript"、"PowerShell"、"VBScript" 等）

### 5. 代码块交互功能
#### 编辑模式
- **删除按钮**：在文档编辑时，每个代码块右上角显示红色"删除"按钮
  - 点击后会弹出确认对话框
  - 确认后删除整个代码块
  
- **复制按钮**：每个代码块右上角显示蓝色"复制"按钮
  - 点击后自动复制代码到剪贴板
  - 复制成功后按钮会短暂显示"已复制"并变为绿色
  - 修复了"复制失败"的误报问题

#### 导出模式
- **删除按钮**：导出的 HTML 文件中不显示删除按钮（类似链接卡片的处理方式）
- **复制按钮**：导出的 HTML 文件中保留复制按钮，方便读者复制代码
  - 包含完整的复制功能实现
  - 支持现代浏览器的 Clipboard API
  - 提供降级方案支持旧版浏览器
  - 复制成功后按钮会显示视觉反馈

### 6. 代码高亮增强
- 支持动态切换代码高亮主题（8种主题可选）
- 使用 highlight.js 进行语法高亮
- 支持 24 种编程语言的语法高亮：
  - JavaScript, TypeScript, Python, Java
  - C++, C#, PHP, Ruby, Go, Rust
  - Swift, Kotlin, HTML, CSS, SQL
  - Bash, PowerShell, VBScript, JSON, XML, YAML
  - Markdown, 纯文本

### 7. 导出功能优化
- 导出的 HTML 文件包含完整的代码高亮样式
- 导出的 HTML 文件包含代码复制功能的 JavaScript 实现
- 导出时自动应用用户选择的代码主题
- 确保导出的文档可以独立使用，无需额外依赖

## 修复的问题

### 问题：复制成功但提示"复制失败"
**原因**：在 Promise 回调中无法正确访问 `event.target` 对象

**解决方案**：
1. 修改按钮的 `onclick` 事件，将按钮元素 `this` 作为参数传递给 `copyCodeBlock` 函数
2. 在 `copyCodeBlock` 函数中接受 `buttonElement` 参数
3. 使用传入的按钮元素来更新按钮状态，而不是依赖 `event.target`
4. 添加错误日志输出，方便调试

**技术细节**：
```javascript
// 修改前（有问题）
onclick="window.copyCodeBlock('code-id')"
// 在函数内部使用 event.target（可能不可用）

// 修改后（正确）
onclick="window.copyCodeBlock('code-id', this)"
// 显式传递按钮元素
```

## 支持的语言列表

| 语言 | 显示名称 | 语法高亮 |
|------|---------|---------|
| javascript | JavaScript | ✅ |
| typescript | TypeScript | ✅ |
| python | Python | ✅ |
| java | Java | ✅ |
| cpp | C++ | ✅ |
| csharp | C# | ✅ |
| php | PHP | ✅ |
| ruby | Ruby | ✅ |
| go | Go | ✅ |
| rust | Rust | ✅ |
| swift | Swift | ✅ |
| kotlin | Kotlin | ✅ |
| html | HTML | ✅ |
| css | CSS | ✅ |
| sql | SQL | ✅ |
| bash | Bash | ✅ |
| powershell | PowerShell | ✅ |
| vbscript | VBScript | ✅ |
| json | JSON | ✅ |
| xml | XML | ✅ |
| yaml | YAML | ✅ |
| markdown | Markdown | ✅ |
| plaintext | 纯文本 | - |

## 使用方法

### 切换代码主题

**方法一：在插入代码对话框中切换（推荐）**
1. 点击工具栏中的"插入代码"按钮
2. 在对话框右上方选择"代码主题"
3. 左侧输入代码，右侧实时预览高亮效果
4. 切换主题立即看到预览变化
5. 选择的主题自动应用到整个编辑器

**方法二：在设置面板中切换**
1. 打开右侧设置面板
2. 在"基本设置"部分找到"代码高亮主题"
3. 从下拉菜单中选择喜欢的主题
4. 编辑器中的代码块立即应用新主题
5. 导出的HTML文件也会使用选择的主题

### 插入代码块
1. 点击工具栏中的代码图标（`</>`）
2. 在对话框中选择编程语言
3. 输入或粘贴代码
4. 点击"插入代码"按钮

### 复制代码
- **编辑模式**：点击代码块右上角的蓝色"复制"按钮
- **导出后**：在导出的 HTML 文件中点击"复制"按钮
- 复制成功后，按钮会短暂变为绿色并显示"已复制"

### 删除代码块
- **编辑模式**：点击代码块右上角的红色"删除"按钮，确认后删除
- **导出后**：导出的 HTML 文件中不显示删除按钮

## 技术实现

### 代码主题
- 动态加载主题CSS，避免打包所有主题
- 使用CDN加速主题资源加载
- 支持8种精选主题（浅色和深色）
- 主题切换时自动清理旧样式

### 代码高亮
- 使用 highlight.js 库进行语法高亮
- 采用 Atom One Dark 配色方案
- 支持按需加载语言模块

### 代码存储
- 代码内容存储在 `data-code` 属性中
- 语言类型存储在 `data-language` 属性中
- 确保特殊字符正确转义

### 复制功能实现
- 按钮元素通过 `this` 参数显式传递
- 避免依赖 `event.target`（在异步回调中可能不可用）
- 提供清晰的视觉反馈（按钮颜色和文本变化）

### 浏览器兼容性
- 现代浏览器：使用 Clipboard API
- 旧版浏览器：使用 document.execCommand 降级方案
- 支持 Chrome、Firefox、Safari、Edge 等主流浏览器

---

<!-- 来源：CODE_THEME_FEATURE.md -->

# 代码主题切换功能说明

## 功能概述

为离线Word文档编辑器添加了代码高亮主题切换功能，用户可以根据个人喜好选择不同的代码配色方案，提升代码阅读体验。

## 功能特性

### 多种主题选择

提供**23种**精心挑选的代码高亮主题，按风格分为5大类：

#### 经典主题（6种）
| 主题名称 | 类型 | 特点描述 |
|---------|------|---------|
| **Atom One Dark** | 深色 | 柔和对比，护眼舒适（默认） |
| **GitHub** | 浅色 | 清新简洁，GitHub风格 |
| **Monokai** | 深色 | 经典配色，高对比度 |
| **Dracula** | 深色 | 紫色调，优雅神秘 |
| **Visual Studio** | 浅色 | 专业风格，VS经典配色 |
| **VS 2015** | 深色 | 专业风格，VS深色主题 |

#### 现代主题（4种）
| 主题名称 | 类型 | 特点描述 |
|---------|------|---------|
| **Nord** | 深色 | 冷色调，北欧风格 |
| **Tokyo Night** | 深色 | 夜间主题，护眼舒适 |
| **Night Owl** | 深色 | 夜猫子主题，蓝紫色调 |
| **Shades of Purple** | 深色 | 紫色渐变，独特炫彩 |

#### 复古主题（5种）
| 主题名称 | 类型 | 特点描述 |
|---------|------|---------|
| **Solarized Light** | 浅色 | 经典Solarized浅色 |
| **Solarized Dark** | 深色 | 经典Solarized深色 |
| **Gruvbox Light** | 浅色 | 复古暖色调浅色 |
| **Gruvbox Dark** | 深色 | 复古暖色调深色 |
| **Zenburn** | 深色 | 低对比度，护眼舒适 |

#### 明亮主题（3种）
| 主题名称 | 类型 | 特点描述 |
|---------|------|---------|
| **Tomorrow Night Bright** | 深色 | 明亮的深色主题 |
| **Xcode** | 浅色 | Apple Xcode风格 |
| **Android Studio** | 浅色 | Android Studio风格 |

#### 特殊主题（5种）
| 主题名称 | 类型 | 特点描述 |
|---------|------|---------|
| **A11y Light** | 浅色 | 高对比度浅色，无障碍 |
| **A11y Dark** | 深色 | 高对比度深色，无障碍 |
| **Rainbow** | 彩色 | 彩虹配色，多彩炫丽 |
| **Gradient Light** | 浅色 | 渐变浅色，现代时尚 |
| **Gradient Dark** | 深色 | 渐变深色，现代时尚 |

### 实时预览（新增）

- **插入代码对话框内置预览**：输入代码时右侧实时显示高亮效果
- **主题即时切换**：在对话框中切换主题立即看到预览变化
- **所见即所得**：预览效果与插入后的显示完全一致
- **编辑器同步更新**：选择主题后编辑器中的所有代码块同步更新
- **无需刷新页面**：所有操作实时生效

### 导出保留

- 导出的HTML文件自动应用选择的主题
- 确保导出文档的代码显示与编辑器一致
- 导出文件可独立使用，无需额外配置

## 使用方法

### 方法一：在插入代码对话框中切换主题（推荐）

1. 点击工具栏中的"插入代码"按钮（`</>` 图标）
2. 在弹出的对话框中：
   - **左上方**：选择"编程语言"（JavaScript、Python等）
   - **右上方**：选择"代码主题"（Atom One Dark、GitHub等）
3. 在左侧文本框输入代码内容
4. **右侧实时预览区域**会立即显示应用主题后的效果
5. 切换不同主题可即时看到预览效果变化
6. 选择的主题会自动保存并应用到整个编辑器

**优势**：
- ✅ 实时预览效果，所见即所得
- ✅ 边输入代码边调整主题
- ✅ 直观对比不同主题的显示效果

### 方法二：在设置面板中切换主题

1. 打开右侧设置面板
2. 在"基本设置"部分找到"代码高亮主题"选项
3. 点击下拉菜单查看所有可用主题
4. 选择喜欢的主题
5. 编辑器中的所有代码块立即应用新主题

**优势**：
- ✅ 统一调整所有代码块的主题
- ✅ 快速切换查看整体效果

### 主题选择建议

#### 浅色主题（适合白天使用）
- **GitHub**：简洁清爽，适合长时间阅读
- **Visual Studio**：专业规范，适合正式文档
- **Solarized Light**：经典配色，护眼舒适
- **Gruvbox Light**：复古暖色，温馨柔和
- **Xcode**：Apple风格，简洁优雅
- **Android Studio**：现代风格，清晰明了
- **A11y Light**：高对比度，视觉清晰
- **Gradient Light**：渐变效果，时尚现代

#### 深色主题（适合夜间使用）
- **Atom One Dark**：柔和舒适，默认推荐
- **Tokyo Night**：护眼配色，夜间首选
- **Night Owl**：蓝紫色调，夜猫子最爱
- **Dracula**：独特紫调，个性鲜明
- **Monokai**：经典配色，高对比度
- **VS 2015**：专业深色，VS用户熟悉
- **Nord**：冷色调，清新淡雅
- **Solarized Dark**：经典深色，护眼舒适
- **Gruvbox Dark**：复古暖色，温馨护眼
- **Zenburn**：低对比度，长时间编码首选
- **Tomorrow Night Bright**：明亮深色，清晰可读
- **A11y Dark**：高对比度，视觉清晰
- **Gradient Dark**：渐变效果，时尚现代

#### 特殊风格主题
- **Shades of Purple**：紫色渐变，独特炫彩，适合追求个性的用户
- **Rainbow**：彩虹配色，多彩炫丽，适合演示和展示
- **Gradient Light/Dark**：渐变效果，现代时尚，适合追求视觉效果的用户

#### 无障碍主题
- **A11y Light/Dark**：高对比度设计，符合WCAG无障碍标准，适合视力障碍用户

## 技术实现

### 动态主题加载

使用动态CSS加载技术，避免打包所有主题文件：

```javascript
// 动态加载代码主题CSS
useEffect(() => {
  // 移除旧的主题样式
  const oldThemeLink = document.getElementById('hljs-theme');
  if (oldThemeLink) {
    oldThemeLink.remove();
  }

  // 添加新的主题样式
  const link = document.createElement('link');
  link.id = 'hljs-theme';
  link.rel = 'stylesheet';
  link.href = `https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/${settings.codeTheme}.min.css`;
  document.head.appendChild(link);
}, [settings.codeTheme]);
```

### 导出HTML集成

导出的HTML文件自动引入选择的主题：

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/${settings.codeTheme}.min.css">
```

### 类型安全

使用TypeScript类型定义确保主题选择的安全性：

```typescript
export type CodeTheme = 
  | 'atom-one-dark'
  | 'github'
  | 'monokai'
  | 'dracula'
  | 'vs'
  | 'vs2015'
  | 'nord'
  | 'tokyo-night';
```

## 修改的文件

### 1. src/types/editor.ts

**新增类型定义**：
- `CodeTheme` 类型：定义所有可用的主题值
- `CODE_THEMES` 常量：主题列表配置，包含值、标签和描述
- `EditorSettings` 接口：添加 `codeTheme` 字段

### 2. src/pages/Editor.tsx

**主题加载**：
- 移除静态导入的 `atom-one-dark.css`
- 添加 `useEffect` 动态加载主题CSS
- 主题切换时自动清理旧样式并加载新样式

**导出功能**：
- 在导出的HTML `<head>` 中添加主题CSS链接
- 确保导出文档使用选择的主题

**默认设置**：
- 设置默认主题为 `atom-one-dark`

### 3. src/components/editor/SettingsPanel.tsx

**UI组件**：
- 导入 `Select` 组件和 `CODE_THEMES` 配置
- 在基本设置部分添加代码主题选择器
- 显示主题名称和描述信息
- 绑定主题切换事件

### 4. src/components/editor/CodeDialog.tsx（新增）

**实时预览功能**：
- 添加 `currentTheme` 和 `onThemeChange` props
- 导入 `CODE_THEMES` 和 `hljs` 用于代码高亮
- 添加 `previewHtml` 状态存储预览内容
- 使用 `useEffect` 监听代码和语言变化，实时生成高亮预览

**UI增强**：
- 对话框宽度扩大至 `max-w-4xl`，容纳预览区域
- 采用左右分栏布局：左侧输入，右侧预览
- 顶部添加主题选择器，与语言选择器并排
- 预览区域使用 `hljs` 类名和动态HTML渲染

### 5. src/components/editor/EditorToolbar.tsx

**接口更新**：
- `EditorToolbarProps` 添加 `currentCodeTheme` 和 `onCodeThemeChange` 属性
- 函数参数中接收并传递主题相关props

**组件传递**：
- 将主题相关props传递给 `CodeDialog` 组件
- 确保工具栏和对话框的主题状态同步

## 兼容性

### 浏览器支持
- 所有现代浏览器（Chrome、Firefox、Safari、Edge）
- 需要支持动态CSS加载
- 需要网络连接以加载CDN资源

### 离线使用
- 编辑器需要网络连接以加载主题CSS
- 导出的HTML文件也需要网络连接以显示代码高亮
- 如需完全离线使用，可考虑将主题CSS内联到HTML中

## 注意事项

1. **网络依赖**
   - 主题CSS从CDN加载，需要网络连接
   - 首次切换主题时可能有短暂延迟

2. **主题切换**
   - 切换主题后立即生效
   - 不影响已有代码内容，仅改变显示样式

3. **导出一致性**
   - 导出的HTML使用当前选择的主题
   - 确保导出前选择合适的主题

4. **性能优化**
   - 使用CDN加速主题加载
   - 动态加载避免打包体积增大
   - 主题切换时自动清理旧样式

## 未来改进方向

1. **更多主题**
   - 添加更多流行的代码主题
   - 支持自定义主题配置

2. **离线支持**
   - 提供主题CSS内联选项
   - 支持完全离线使用

3. **主题预览**（已实现 ✅）
   - ~~添加主题预览功能~~
   - ~~在选择前查看主题效果~~
   - 已在插入代码对话框中实现实时预览

4. **自动切换**
   - 根据系统深色模式自动切换主题
   - 支持定时切换（白天/夜间）

## 版本历史

### v1.2 - 主题扩展版本（当前版本）
- **新增**：15种全新代码高亮主题，总数达到23种
- **新增**：主题分类功能，按经典、现代、复古、明亮、特殊5大类组织
- **新增**：Solarized、Gruvbox、Night Owl、Shades of Purple等流行主题
- **新增**：A11y无障碍高对比度主题
- **新增**：Rainbow彩虹主题和Gradient渐变主题
- **优化**：主题选择器支持分类显示，更易查找
- **优化**：显示主题总数，方便用户了解选择范围

### v1.1 - 实时预览版本
- **新增**：插入代码对话框内置实时预览功能
- **新增**：在对话框中可直接切换主题并查看效果
- **优化**：对话框布局改为左右分栏（输入区+预览区）
- **优化**：使用highlight.js实时渲染代码高亮
- **改进**：主题切换体验更加直观和便捷

### v1.0 - 初始版本
- 添加8种代码高亮主题
- 实现动态主题切换
- 支持导出HTML时应用主题
- 在设置面板中添加主题选择器

---

<!-- 来源：CODE_THEME_EXPANSION_v1.2.md -->

# 代码主题扩展说明（v1.2）

## 更新概述

在v1.2版本中，我们将代码高亮主题从8种扩展到**23种**，并引入了主题分类功能，让用户更容易找到适合自己的主题风格。

## 新增主题详解

### 现代主题类别

#### Night Owl（夜猫子）
- **风格**：深色主题，蓝紫色调
- **特点**：专为夜间编码设计，柔和的蓝紫色调减少眼睛疲劳
- **适用场景**：深夜编码、长时间工作
- **推荐人群**：夜猫子程序员、喜欢蓝紫色调的用户

#### Shades of Purple（紫色渐变）
- **风格**：深色主题，紫色渐变
- **特点**：独特的紫色渐变效果，炫彩夺目
- **适用场景**：演示、展示、个性化文档
- **推荐人群**：追求个性、喜欢炫彩效果的用户

### 复古主题类别

#### Solarized Light/Dark（经典Solarized）
- **风格**：浅色/深色主题，经典配色
- **特点**：Ethan Schoonover设计的经典配色方案，科学的色彩选择
- **适用场景**：长时间阅读、专业文档
- **推荐人群**：追求经典、注重护眼的用户

#### Gruvbox Light/Dark（复古暖色调）
- **风格**：浅色/深色主题，暖色调
- **特点**：复古风格，暖色调配色，温馨舒适
- **适用场景**：日常编码、文档编写
- **推荐人群**：喜欢复古风格、暖色调的用户

#### Zenburn（低对比度）
- **风格**：深色主题，低对比度
- **特点**：极低的对比度，长时间使用不易疲劳
- **适用场景**：长时间编码、深夜工作
- **推荐人群**：对高对比度敏感、追求舒适的用户

### 明亮主题类别

#### Tomorrow Night Bright（明亮深色）
- **风格**：深色主题，明亮配色
- **特点**：深色背景但保持明亮的代码高亮
- **适用场景**：需要清晰可读的深色主题
- **推荐人群**：喜欢深色但需要高可读性的用户

#### Xcode（Apple风格）
- **风格**：浅色主题，简洁优雅
- **特点**：Apple Xcode IDE的经典配色
- **适用场景**：iOS/macOS开发、专业文档
- **推荐人群**：Apple生态用户、iOS开发者

#### Android Studio（Android风格）
- **风格**：浅色主题，现代清晰
- **特点**：Android Studio IDE的配色方案
- **适用场景**：Android开发、专业文档
- **推荐人群**：Android开发者、喜欢现代风格的用户

### 特殊主题类别

#### A11y Light/Dark（无障碍高对比度）
- **风格**：浅色/深色主题，高对比度
- **特点**：符合WCAG无障碍标准，极高的对比度
- **适用场景**：无障碍文档、演示、打印
- **推荐人群**：视力障碍用户、需要高对比度的场景

#### Rainbow（彩虹）
- **风格**：彩色主题，多彩炫丽
- **特点**：彩虹般的多彩配色，每种语法元素都有独特颜色
- **适用场景**：演示、展示、教学
- **推荐人群**：追求视觉冲击、演示场景

#### Gradient Light/Dark（渐变）
- **风格**：浅色/深色主题，渐变效果
- **特点**：现代渐变效果，时尚前卫
- **适用场景**：现代化文档、创意展示
- **推荐人群**：追求时尚、喜欢渐变效果的用户

## 主题分类系统

### 分类标准

我们将23种主题按照风格特点分为5大类：

1. **经典主题**（6种）
   - 包含最常用、最经典的主题
   - 适合大多数用户的日常使用
   - 例如：Atom One Dark、GitHub、Monokai、Dracula

2. **现代主题**（4种）
   - 现代设计风格，追求视觉美感
   - 适合追求时尚、个性的用户
   - 例如：Nord、Tokyo Night、Night Owl、Shades of Purple

3. **复古主题**（5种）
   - 经典配色方案，注重舒适性
   - 适合长时间使用、追求护眼效果
   - 例如：Solarized、Gruvbox、Zenburn

4. **明亮主题**（3种）
   - 明亮清晰，高可读性
   - 适合需要清晰展示的场景
   - 例如：Tomorrow Night Bright、Xcode、Android Studio

5. **特殊主题**（5种）
   - 独特风格，满足特殊需求
   - 适合演示、无障碍、创意展示
   - 例如：A11y、Rainbow、Gradient

### 分类显示

在主题选择器中，主题按分类分组显示：

```
经典主题
  ├─ Atom One Dark - 柔和对比，护眼舒适
  ├─ GitHub - 清新简洁，GitHub风格
  └─ ...

现代主题
  ├─ Nord - 冷色调，北欧风格
  ├─ Tokyo Night - 夜间主题，护眼舒适
  └─ ...

复古主题
  ├─ Solarized Light - 经典Solarized浅色
  ├─ Solarized Dark - 经典Solarized深色
  └─ ...

明亮主题
  ├─ Tomorrow Night Bright - 明亮的深色主题
  └─ ...

特殊主题
  ├─ A11y Light - 高对比度浅色，无障碍
  ├─ Rainbow - 彩虹配色，多彩炫丽
  └─ ...
```

## 主题选择指南

### 按使用场景选择

#### 日常编码
- **推荐**：Atom One Dark、GitHub、Monokai、Solarized
- **理由**：经典配色，舒适耐看，适合长时间使用

#### 夜间工作
- **推荐**：Tokyo Night、Night Owl、Nord、Zenburn
- **理由**：深色背景，柔和配色，减少眼睛疲劳

#### 演示展示
- **推荐**：Shades of Purple、Rainbow、Gradient、Dracula
- **理由**：炫彩效果，视觉冲击，吸引注意力

#### 专业文档
- **推荐**：Visual Studio、Xcode、Android Studio、Solarized
- **理由**：专业风格，清晰规范，适合正式场合

#### 无障碍需求
- **推荐**：A11y Light、A11y Dark
- **理由**：高对比度，符合WCAG标准，视觉清晰

### 按个人喜好选择

#### 喜欢冷色调
- **推荐**：Nord、Night Owl、VS 2015、Tokyo Night

#### 喜欢暖色调
- **推荐**：Gruvbox、Zenburn、Monokai

#### 喜欢紫色
- **推荐**：Dracula、Shades of Purple、Night Owl

#### 喜欢简洁
- **推荐**：GitHub、Xcode、Visual Studio

#### 喜欢炫彩
- **推荐**：Rainbow、Shades of Purple、Gradient

### 按对比度选择

#### 高对比度
- **推荐**：A11y Light/Dark、Monokai、Tomorrow Night Bright
- **适合**：需要清晰可读、视力较弱的用户

#### 中对比度
- **推荐**：Atom One Dark、GitHub、Dracula、Nord
- **适合**：大多数用户的日常使用

#### 低对比度
- **推荐**：Zenburn、Solarized、Gruvbox
- **适合**：长时间使用、对高对比度敏感的用户

## 技术实现

### 类型定义扩展

```typescript
export type CodeTheme = 
  | 'atom-one-dark'
  | 'github'
  | 'monokai'
  | 'dracula'
  | 'vs'
  | 'vs2015'
  | 'nord'
  | 'tokyo-night'
  | 'solarized-light'
  | 'solarized-dark'
  | 'gruvbox-light'
  | 'gruvbox-dark'
  | 'tomorrow-night-bright'
  | 'zenburn'
  | 'androidstudio'
  | 'xcode'
  | 'night-owl'
  | 'shades-of-purple'
  | 'a11y-light'
  | 'a11y-dark'
  | 'rainbow'
  | 'gradient-light'
  | 'gradient-dark';
```

### 主题配置扩展

```typescript
export const CODE_THEMES: { 
  value: CodeTheme; 
  label: string; 
  description: string; 
  category: string 
}[] = [
  // 经典主题
  { value: 'atom-one-dark', label: 'Atom One Dark', description: '柔和对比，护眼舒适', category: '经典' },
  // ... 更多主题
];
```

### 分类显示实现

```tsx
{['经典', '现代', '复古', '明亮', '特殊'].map((category) => {
  const themesInCategory = CODE_THEMES.filter(t => t.category === category);
  if (themesInCategory.length === 0) return null;
  
  return (
    <div key={category}>
      <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
        {category}主题
      </div>
      {themesInCategory.map((theme) => (
        <SelectItem key={theme.value} value={theme.value}>
          <div className="flex flex-col">
            <span className="font-medium">{theme.label}</span>
            <span className="text-xs text-muted-foreground">{theme.description}</span>
          </div>
        </SelectItem>
      ))}
    </div>
  );
})}
```

## 用户反馈

### 问题：主题颜色大多相似

**用户反馈**：原有的8种主题中，深色主题占6种，且颜色风格较为相似，缺乏多样性。

**解决方案**：
1. 新增15种主题，覆盖更多风格
2. 增加浅色主题数量（从2种增加到8种）
3. 引入特殊风格主题（彩虹、渐变、高对比度）
4. 添加主题分类，方便用户按风格查找

### 改进效果

- ✅ 主题总数从8种增加到23种，增长187.5%
- ✅ 浅色主题从2种增加到8种，增长300%
- ✅ 新增4个主题分类，覆盖更多使用场景
- ✅ 引入无障碍主题，提升可访问性
- ✅ 添加特殊风格主题，满足个性化需求

## 兼容性

### 浏览器支持
- ✅ 所有现代浏览器（Chrome、Firefox、Safari、Edge）
- ✅ 所有主题均来自highlight.js官方CDN
- ✅ 自动降级处理，确保兼容性

### 性能影响
- ✅ 动态加载，不增加打包体积
- ✅ CDN缓存，加载速度快
- ✅ 主题切换流畅，无卡顿

## 未来计划

### v1.3 计划
- [ ] 添加主题预览缩略图
- [ ] 支持自定义主题配色
- [ ] 添加主题收藏功能
- [ ] 支持主题搜索和过滤

### 长期计划
- [ ] 支持主题导入/导出
- [ ] 社区主题分享平台
- [ ] AI推荐主题功能
- [ ] 根据时间自动切换主题

## 版本信息

- **版本号**：v1.2
- **发布日期**：2025-12-06
- **更新类型**：功能扩展
- **向后兼容**：完全兼容v1.0和v1.1
- **主题总数**：23种
- **新增主题**：15种
- **主题分类**：5大类

---

<!-- 来源：CODE_DIALOG_PREVIEW_FEATURE.md -->

# 插入代码对话框实时预览功能

## 功能概述

在插入代码对话框中新增了实时预览和主题切换功能，用户可以在输入代码的同时查看高亮效果，并即时切换不同的代码主题，实现所见即所得的编辑体验。

## 主要特性

### 1. 实时代码预览
- **左右分栏布局**：左侧输入代码，右侧实时预览
- **即时高亮渲染**：使用highlight.js实时渲染代码高亮
- **语言自动识别**：根据选择的编程语言自动应用对应的语法高亮
- **预览同步**：输入内容变化时预览区域自动更新

### 2. 主题即时切换
- **对话框内切换**：在插入代码对话框中直接选择主题
- **预览即时更新**：切换主题后预览区域立即显示新主题效果
- **全局同步应用**：选择的主题自动应用到整个编辑器
- **8种主题可选**：支持浅色和深色多种主题风格

### 3. 优化的用户体验
- **所见即所得**：预览效果与插入后的显示完全一致
- **直观对比**：可以快速切换主题对比不同效果
- **更大对话框**：扩展至max-w-4xl，提供更舒适的编辑空间
- **响应式布局**：预览区域自动适应内容高度

## 使用流程

1. **打开对话框**
   - 点击工具栏中的"插入代码"按钮（`</>` 图标）

2. **选择语言和主题**
   - 左上方：选择编程语言（JavaScript、Python等）
   - 右上方：选择代码主题（Atom One Dark、GitHub等）

3. **输入代码并预览**
   - 在左侧文本框输入代码
   - 右侧预览区域实时显示高亮效果

4. **调整主题（可选）**
   - 切换不同主题查看效果
   - 选择最满意的主题

5. **插入代码**
   - 点击"插入代码"按钮
   - 代码以选择的主题插入到文档中

## 技术实现

### 核心技术
```typescript
// 实时预览实现
useEffect(() => {
  if (code.trim() && language) {
    try {
      const highlighted = hljs.highlight(code, { language }).value;
      setPreviewHtml(highlighted);
    } catch (error) {
      // 降级处理：使用纯文本
      setPreviewHtml(code.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
    }
  } else {
    setPreviewHtml('');
  }
}, [code, language]);
```

### 布局结构
```tsx
<DialogContent className="max-w-4xl">
  {/* 顶部：语言和主题选择器 */}
  <div className="grid grid-cols-2 gap-4">
    <Select value={language} onValueChange={setLanguage}>...</Select>
    <Select value={currentTheme} onValueChange={onThemeChange}>...</Select>
  </div>
  
  {/* 主体：输入和预览区域 */}
  <div className="grid grid-cols-2 gap-4">
    <Textarea value={code} onChange={...} />
    <div className="preview">
      <pre><code dangerouslySetInnerHTML={{ __html: previewHtml }} /></pre>
    </div>
  </div>
</DialogContent>
```

### 状态管理
- **本地状态**：`code`（代码内容）、`language`（编程语言）、`previewHtml`（预览HTML）
- **全局状态**：`currentTheme`（当前主题）通过props传递
- **状态同步**：主题变化通过`onThemeChange`回调同步到全局

## 修改的文件

### src/components/editor/CodeDialog.tsx
- 添加`currentTheme`和`onThemeChange` props
- 导入`CODE_THEMES`和`hljs`
- 新增`previewHtml`状态和实时预览逻辑
- 扩展对话框宽度至`max-w-4xl`
- 实现左右分栏布局
- 添加主题选择器

### src/components/editor/EditorToolbar.tsx
- 接口添加`currentCodeTheme`和`onCodeThemeChange`属性
- 将主题相关props传递给CodeDialog

### src/pages/Editor.tsx
- 传递`settings.codeTheme`和主题切换回调给EditorToolbar
- 确保主题状态在整个应用中同步

## 用户价值

### 提升效率
- ✅ 无需插入后再调整主题
- ✅ 实时预览减少试错成本
- ✅ 一次性完成代码输入和主题选择

### 改善体验
- ✅ 所见即所得，直观可靠
- ✅ 即时反馈，操作流畅
- ✅ 对比方便，选择轻松

### 增强功能
- ✅ 预览功能补充了主题切换的完整性
- ✅ 对话框成为独立的代码编辑环境
- ✅ 降低了主题选择的学习成本

## 兼容性

- ✅ 所有现代浏览器（Chrome、Firefox、Safari、Edge）
- ✅ 支持所有24种编程语言
- ✅ 兼容所有8种代码主题
- ✅ 响应式布局适配不同屏幕尺寸

## 注意事项

1. **预览准确性**
   - 预览效果与插入后的显示完全一致
   - 使用相同的highlight.js渲染引擎
   - 应用相同的主题CSS

2. **性能优化**
   - 使用useEffect避免不必要的重新渲染
   - 预览仅在代码或语言变化时更新
   - 主题CSS通过CDN缓存加速加载

3. **错误处理**
   - 高亮失败时自动降级为纯文本显示
   - 确保预览区域始终有内容显示
   - 避免因语法错误导致预览崩溃

## 版本信息

- **版本号**：v1.1
- **发布日期**：2025-12-06
- **更新类型**：功能增强
- **向后兼容**：完全兼容v1.0
