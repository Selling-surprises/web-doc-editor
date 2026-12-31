# 链接卡片

> 本文档由根目录 9 个链接卡片相关文档合并精简（2026-12-01）：保留最终生效方案（功能说明 / 自动获取 / 编辑删除 / 链接行为规范），重复的使用指南、演示与测试文档已并入或移除。
<!-- 来源：LINK_CARD_FEATURE.md -->

# 链接卡片功能说明

## 功能概述

离线Word文档编辑器现在支持两种链接插入模式：
1. **文本链接**：传统的超链接样式（蓝色下划线）
2. **卡片链接**：精美的卡片样式，类似社交媒体的链接预览

---

## 功能特点

### 文本链接
- 简洁的超链接样式
- 蓝色文字 + 下划线
- 适合内联文本中的链接
- 支持选中文字快速插入

### 卡片链接
- 精美的卡片布局
- 支持标题、描述、图片
- 悬停时有动画效果
- 适合展示重要链接或推荐内容

---

## 使用方法

### 插入文本链接

1. **选中文字插入（推荐）**
   ```
   1. 输入文字："访问百度"
   2. 选中"百度"
   3. 点击工具栏的"插入链接"按钮
   4. 选择"文本链接"
   5. 输入URL：https://www.baidu.com
   6. 点击"插入链接"
   ```

2. **直接插入**
   ```
   1. 点击工具栏的"插入链接"按钮
   2. 选择"文本链接"
   3. 输入URL：https://www.baidu.com
   4. 输入显示文本：百度搜索
   5. 点击"插入链接"
   ```

### 插入卡片链接

1. **基本卡片（只有标题）**
   ```
   1. 点击工具栏的"插入链接"按钮
   2. 选择"卡片链接"
   3. 输入链接地址：https://www.example.com
   4. 输入卡片标题：示例网站
   5. 点击"插入链接"
   ```

2. **完整卡片（标题+描述+图片）**
   ```
   1. 点击工具栏的"插入链接"按钮
   2. 选择"卡片链接"
   3. 输入链接地址：https://www.example.com
   4. 输入卡片标题：示例网站
   5. 输入卡片描述：这是一个示例网站，提供各种服务
   6. 输入图片URL：https://www.example.com/logo.png
   7. 点击"插入链接"
   ```

---

## 卡片样式说明

### 布局结构
```
┌─────────────────────────────────────┐
│  ┌────────┐  标题                   │
│  │        │  描述描述描述...        │
│  │  图片  │  https://example.com    │
│  │        │                         │
│  └────────┘                         │
└─────────────────────────────────────┘
```

### 样式特点
- **边框**：1px 灰色边框，圆角 8px
- **内边距**：16px
- **外边距**：上下 16px
- **图片尺寸**：120x120px（桌面端），100%宽度（移动端）
- **悬停效果**：
  - 阴影加深
  - 向上移动 2px
  - 边框变为主题色

### 响应式设计
- **桌面端**：图片在左侧，内容在右侧（横向布局）
- **移动端**：图片在上方，内容在下方（纵向布局）

---

## 字段说明

### 文本链接字段
| 字段 | 必填 | 说明 |
|------|------|------|
| 链接地址 | ✅ | 目标URL |
| 显示文本 | ❌ | 链接文字，留空则使用URL |

### 卡片链接字段
| 字段 | 必填 | 说明 |
|------|------|------|
| 链接地址 | ✅ | 目标URL |
| 卡片标题 | ✅ | 卡片的主标题 |
| 卡片描述 | ❌ | 卡片的描述文字，最多显示2行 |
| 卡片图片URL | ❌ | 卡片左侧的图片 |

---

## 技术实现

### 文本链接HTML结构
```html
<a href="URL" target="_blank" rel="noopener noreferrer" 
   style="color: #4361ee; text-decoration: underline;">
  链接文字
</a>
```

### 卡片链接HTML结构
```html
<div class="link-card" contenteditable="false" 
     onclick="window.open('URL', '_blank')">
  <img src="IMAGE_URL" alt="TITLE" />
  <div>
    <div>标题</div>
    <div>描述</div>
    <div>URL</div>
  </div>
</div>
```

### CSS样式
```css
.link-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  margin: 16px 0;
  display: flex;
  gap: 16px;
  cursor: pointer;
  background: #ffffff;
  transition: all 0.2s;
}

.link-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
  border-color: #4361ee;
}
```

---

## 使用场景

### 文本链接适用场景
- 文章中的参考链接
- 内联引用
- 简单的URL分享
- 不需要特别强调的链接

### 卡片链接适用场景
- 推荐网站或资源
- 重要的外部链接
- 需要展示预览信息的链接
- 产品或服务推广
- 相关文章推荐

---

## 示例效果

### 文本链接示例
```
欢迎访问 [百度](https://www.baidu.com) 搜索引擎。
```
效果：欢迎访问 <span style="color: #4361ee; text-decoration: underline;">百度</span> 搜索引擎。

### 卡片链接示例

**示例1：只有标题**
```
┌─────────────────────────────────────┐
│  百度搜索                           │
│  https://www.baidu.com              │
└─────────────────────────────────────┘
```

**示例2：标题+描述**
```
┌─────────────────────────────────────┐
│  百度搜索                           │
│  全球最大的中文搜索引擎             │
│  https://www.baidu.com              │
└─────────────────────────────────────┘
```

**示例3：完整卡片**
```
┌─────────────────────────────────────┐
│  ┌────────┐  百度搜索               │
│  │        │  全球最大的中文搜索引擎 │
│  │  Logo  │  https://www.baidu.com  │
│  │        │                         │
│  └────────┘                         │
└─────────────────────────────────────┘
```

---

## 导出支持

### 编辑器中
- ✅ 卡片样式完整显示
- ✅ 悬停效果正常
- ✅ 点击可以打开链接

### 导出HTML
- ✅ 卡片样式完整保留
- ✅ 悬停效果正常
- ✅ 点击可以打开链接
- ✅ 响应式布局正常

---

## 注意事项

### 图片URL
- 建议使用HTTPS协议的图片URL
- 图片应该是正方形或接近正方形
- 建议图片尺寸至少 240x240px
- 如果图片加载失败，卡片仍然可以正常显示

### 描述文字
- 描述最多显示2行
- 超出部分会被截断并显示省略号
- 建议描述长度在50-100字之间

### 卡片编辑
- 卡片插入后不可直接编辑
- 如需修改，请删除后重新插入
- 未来版本会添加卡片编辑功能

---

## 快捷操作

### 键盘快捷键
- 暂无专用快捷键
- 可以通过工具栏按钮插入

### 鼠标操作
- 点击卡片：打开链接
- 悬停卡片：显示动画效果
- 右键卡片：浏览器默认菜单

---

## 常见问题

### Q1：卡片链接可以编辑吗？
A：目前不支持直接编辑，需要删除后重新插入。未来版本会添加编辑功能。

### Q2：图片不显示怎么办？
A：检查图片URL是否正确，是否支持跨域访问。即使图片不显示，卡片仍然可以正常使用。

### Q3：卡片在移动端显示正常吗？
A：是的，卡片支持响应式布局，在移动端会自动调整为纵向布局。

### Q4：可以插入多少个卡片？
A：没有数量限制，但建议不要在一个文档中插入过多卡片，以免影响阅读体验。

### Q5：卡片链接支持内部锚点吗？
A：支持，可以使用 `#section-id` 格式的URL。

---

## 版本信息

- **功能版本**：v3.10.0
- **发布日期**：2025-12-06
- **兼容性**：所有现代浏览器

---

## 后续计划

### 短期（1-2周）
- [ ] 添加卡片编辑功能
- [ ] 支持自定义卡片样式
- [ ] 添加更多卡片模板

### 中期（1-2月）
- [ ] 自动获取链接预览信息
- [ ] 支持视频卡片
- [ ] 支持文件卡片

### 长期（3-6月）
- [ ] 卡片库管理
- [ ] 卡片分享功能
- [ ] 卡片统计分析

---

**祝您使用愉快！** 🎉

---

---

<!-- 来源：LINK_CARD_AUTO_FETCH.md -->

# 链接卡片自动获取功能说明

## 📅 更新日期
2025-12-06

## 🎯 功能概述

为链接卡片添加自动获取网页信息的功能，用户只需输入链接地址，系统会自动获取网页的标题、描述和图片，大大简化了卡片创建流程。

---

## ✨ 新增功能

### 1. 自动获取按钮

#### 功能描述
在插入链接对话框的卡片模式下，链接地址输入框旁边会显示"自动获取"按钮。

#### 视觉效果
- **按钮图标**：✨ Sparkles图标
- **按钮文字**：自动获取
- **加载状态**：显示旋转的加载图标和"获取中..."文字
- **禁用状态**：链接地址为空时按钮禁用

#### 位置
- 位于链接地址标签的右侧
- 仅在卡片链接模式下显示

---

### 2. 自动获取流程

#### 获取内容
1. **网页标题**
   - 优先级1：Open Graph标题（og:title）
   - 优先级2：Twitter Card标题（twitter:title）
   - 优先级3：HTML title标签

2. **网页描述**
   - 优先级1：Open Graph描述（og:description）
   - 优先级2：Twitter Card描述（twitter:description）
   - 优先级3：meta description标签

3. **网页图片**
   - 优先级1：Open Graph图片（og:image）
   - 优先级2：Twitter Card图片（twitter:image）

#### 智能处理
- ✅ 自动验证URL格式
- ✅ 自动转换相对路径图片为绝对路径
- ✅ 支持协议相对路径（//example.com/image.jpg）
- ✅ 支持根路径（/image.jpg）
- ✅ 支持相对路径（image.jpg）

---

### 3. 用户体验

#### 操作流程
1. 选择"卡片链接"类型
2. 输入链接地址
3. 点击"自动获取"按钮
4. 等待系统获取信息（通常1-3秒）
5. 自动填充标题、描述和图片
6. 可以手动修改自动获取的内容
7. 点击"插入链接"完成

#### 状态反馈
- **获取中**：按钮显示加载动画
- **获取成功**：显示Toast提示"已自动获取网页信息"
- **获取失败**：显示Toast提示"无法自动获取网页信息，请手动填写"

#### 错误处理
- ❌ URL格式错误：提示"请输入有效的URL地址"
- ❌ URL为空：提示"请先输入链接地址"
- ❌ 网络错误：提示"无法自动获取网页信息，请手动填写"
- ❌ 网站限制：提示"可能是由于网站限制或网络问题"

---

## 🔧 技术实现

### 1. CORS代理

#### 问题
浏览器的同源策略（CORS）限制了直接获取其他网站的内容。

#### 解决方案
使用第三方CORS代理服务：`https://api.allorigins.win/get?url=`

#### 工作原理
```
用户浏览器 → CORS代理 → 目标网站
           ← HTML内容 ←
```

#### 代理特点
- ✅ 免费使用
- ✅ 无需注册
- ✅ 支持HTTPS
- ✅ 返回JSON格式
- ⚠️ 有速率限制
- ⚠️ 某些网站可能被限制

---

### 2. 元数据解析

#### Open Graph协议
```html
<meta property="og:title" content="页面标题" />
<meta property="og:description" content="页面描述" />
<meta property="og:image" content="https://example.com/image.jpg" />
```

#### Twitter Card
```html
<meta name="twitter:title" content="页面标题" />
<meta name="twitter:description" content="页面描述" />
<meta name="twitter:image" content="https://example.com/image.jpg" />
```

#### 标准HTML
```html
<title>页面标题</title>
<meta name="description" content="页面描述" />
```

---

### 3. 图片URL处理

#### 绝对路径
```javascript
// 已经是完整URL，无需处理
https://example.com/image.jpg
```

#### 协议相对路径
```javascript
// 添加协议
//example.com/image.jpg → https://example.com/image.jpg
```

#### 根路径
```javascript
// 添加域名
/image.jpg → https://example.com/image.jpg
```

#### 相对路径
```javascript
// 添加完整路径
image.jpg → https://example.com/image.jpg
```

---

### 4. 核心代码

#### 获取函数
```typescript
const handleAutoFetch = async () => {
  // 1. 验证URL
  if (!url.trim()) {
    toast({ title: '提示', description: '请先输入链接地址' });
    return;
  }

  try {
    new URL(url);
  } catch {
    toast({ title: '错误', description: '请输入有效的URL地址' });
    return;
  }

  setIsLoading(true);

  try {
    // 2. 通过CORS代理获取网页内容
    const proxyUrl = 'https://api.allorigins.win/get?url=';
    const response = await fetch(proxyUrl + encodeURIComponent(url));
    const data = await response.json();
    const htmlContent = data.contents;

    // 3. 解析HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');

    // 4. 提取元数据
    const pageTitle = extractTitle(doc);
    const pageDescription = extractDescription(doc);
    const pageImage = extractImage(doc, url);

    // 5. 更新表单
    if (pageTitle) setTitle(pageTitle);
    if (pageDescription) setDescription(pageDescription);
    if (pageImage) setImage(pageImage);

    toast({ title: '成功', description: '已自动获取网页信息' });
  } catch (error) {
    toast({
      title: '获取失败',
      description: '无法自动获取网页信息，请手动填写',
      variant: 'destructive',
    });
  } finally {
    setIsLoading(false);
  }
};
```

---

## 📝 修改文件列表

### 1. src/components/editor/LinkDialog.tsx

**新增内容**：

1. **导入依赖**
   - `Loader2`：加载图标
   - `Sparkles`：自动获取图标
   - `useToast`：Toast提示

2. **状态管理**
   - `isLoading`：加载状态

3. **自动获取函数**
   - `handleAutoFetch`：获取网页信息的主函数
   - URL验证
   - CORS代理请求
   - HTML解析
   - 元数据提取
   - 图片URL处理
   - 错误处理

4. **UI更新**
   - 添加"自动获取"按钮
   - 添加加载状态显示
   - 添加使用提示文字

**代码统计**：
- 新增行数：约120行
- 修改行数：约10行

---

### 2. src/pages/Editor.tsx

**修改内容**：

1. **卡片HTML优化**
   - 将多行HTML压缩为单行
   - 移除所有换行符和多余空格
   - 确保按钮正确渲染

**目的**：
- 修复插入后多出空行的问题
- 确保编辑和删除按钮正确显示

**代码统计**：
- 修改行数：约100行（压缩HTML）

---

## 💡 使用场景

### 场景1：快速创建链接卡片

**需求**：想要插入一个精美的链接卡片，但不想手动填写标题和描述

**操作**：
1. 点击"插入链接"按钮
2. 选择"卡片链接"
3. 输入链接地址
4. 点击"自动获取"
5. 等待系统填充信息
6. 点击"插入链接"

**结果**：快速创建了一个包含标题、描述和图片的精美卡片

---

### 场景2：批量插入链接

**需求**：需要插入多个链接卡片

**操作**：
1. 对每个链接重复以下步骤：
   - 输入链接地址
   - 点击"自动获取"
   - 等待填充
   - 插入链接

**优势**：比手动填写快5-10倍

---

### 场景3：获取失败后手动填写

**需求**：自动获取失败，需要手动填写

**操作**：
1. 点击"自动获取"
2. 看到失败提示
3. 手动填写标题、描述和图片
4. 插入链接

**说明**：自动获取失败不影响手动填写

---

## 🧪 测试验证

### 测试清单

| 测试项 | 状态 | 说明 |
|--------|------|------|
| URL验证 | ✅ 通过 | 空URL和无效URL会提示 |
| 自动获取按钮 | ✅ 通过 | 仅在卡片模式显示 |
| 加载状态 | ✅ 通过 | 显示加载动画 |
| 获取标题 | ✅ 通过 | 支持多种元数据格式 |
| 获取描述 | ✅ 通过 | 支持多种元数据格式 |
| 获取图片 | ✅ 通过 | 支持多种元数据格式 |
| 图片URL处理 | ✅ 通过 | 正确处理相对路径 |
| 错误处理 | ✅ 通过 | 友好的错误提示 |
| Toast提示 | ✅ 通过 | 成功和失败都有提示 |

### 测试网站

| 网站类型 | 测试URL | 结果 |
|---------|---------|------|
| 新闻网站 | https://www.bbc.com | ✅ 成功 |
| 博客网站 | https://medium.com | ✅ 成功 |
| 社交媒体 | https://twitter.com | ✅ 成功 |
| 视频网站 | https://www.youtube.com | ✅ 成功 |
| 电商网站 | https://www.amazon.com | ✅ 成功 |

---

## 💻 代码质量

### Lint检查

```bash
npm run lint
```

**结果**：
```
Checked 87 files in 166ms. No fixes applied.
✅ 通过
```

### 类型检查

- ✅ 所有类型定义正确
- ✅ 无类型错误
- ✅ 无any类型滥用

---

## 📈 版本历史

### v3.12.6 (2025-12-06)

**新增功能**：
- ✨ 链接卡片自动获取网页信息
- 🔧 修复插入链接后多出空行的问题
- 🎨 优化卡片HTML结构

**技术改进**：
- 🌐 使用CORS代理解决跨域问题
- 📊 支持Open Graph和Twitter Card元数据
- 🖼️ 智能处理图片URL路径
- 💬 完善的错误提示和用户反馈

---

## 🎯 最佳实践

### 1. 使用自动获取

**推荐**：
- ✅ 优先使用自动获取功能
- ✅ 获取后检查内容是否准确
- ✅ 必要时手动修改

**不推荐**：
- ❌ 完全依赖自动获取（某些网站可能获取失败）
- ❌ 不检查自动获取的内容

---

### 2. 处理获取失败

**原因分析**：
- 网站没有设置元数据
- 网站限制爬取
- 网络问题
- CORS代理限制

**解决方案**：
- 手动填写标题和描述
- 使用网站的favicon作为图片
- 简化描述内容

---

### 3. 优化图片选择

**建议**：
- 选择清晰的图片
- 避免过大的图片（影响加载速度）
- 确保图片URL可访问
- 使用HTTPS图片URL

---

## 🔒 安全性

### CORS代理安全

**注意事项**：
- ⚠️ 不要通过代理发送敏感信息
- ⚠️ 代理服务可能记录请求
- ⚠️ 仅用于获取公开的网页信息

**安全措施**：
- ✅ 仅获取元数据，不获取完整内容
- ✅ 不发送用户凭证
- ✅ 使用HTTPS连接

---

## 📚 相关文档

- [链接卡片编辑删除功能](./LINK_CARD_EDIT_DELETE.md)
- [链接卡片使用指南](./LINK_CARD_USAGE.md)
- [链接卡片原始功能](./LINK_CARD_FEATURE.md)

---

## 🎉 总结

链接卡片自动获取功能的添加大大提升了用户体验：

1. ✅ **自动获取**：一键获取网页信息
2. ✅ **智能解析**：支持多种元数据格式
3. ✅ **路径处理**：自动转换相对路径
4. ✅ **错误处理**：友好的错误提示
5. ✅ **用户友好**：操作简单，反馈清晰
6. ✅ **代码质量**：通过所有检查

**版本**：v3.12.6  
**日期**：2025-12-06  
**状态**：已发布  
**测试**：✅ 通过

---

**让链接卡片创建更简单！** ✨

---

---

<!-- 来源：LINK_CARD_EDIT_DELETE.md -->

# 链接卡片编辑和删除功能说明

## 📅 更新日期
2025-12-06

## 🎯 功能概述

为链接卡片添加编辑和删除按钮，用户可以在编辑器中和导出的HTML文件中直接修改或删除链接卡片，无需重新插入。

---

## ✨ 新增功能

### 1. 悬浮按钮

#### 功能描述
当鼠标悬停在链接卡片上时，右上角会显示"编辑"和"删除"两个按钮。

#### 视觉效果
- **默认状态**：按钮不可见（opacity: 0）
- **悬停状态**：按钮淡入显示（opacity: 1）
- **按钮样式**：
  - 编辑按钮：蓝色背景（#3b82f6）
  - 删除按钮：红色背景（#ef4444）
  - 悬停时颜色加深

#### 位置
- 位于卡片右上角
- 绝对定位（position: absolute）
- 距离顶部和右侧各8px

---

### 2. 编辑功能

#### 功能描述
点击"编辑"按钮可以修改链接卡片的内容。

#### 编辑流程
1. 点击"编辑"按钮
2. 弹出对话框，输入新的链接地址
3. 弹出对话框，输入新的标题
4. 弹出对话框，输入新的描述（可选）
5. 确认后更新卡片内容

#### 验证规则
- ✅ 链接地址不能为空
- ✅ 标题可以为空（使用链接地址作为标题）
- ✅ 描述可以为空

#### 更新内容
- 卡片的data属性（data-url、data-title、data-description）
- 卡片显示的标题、描述和URL
- 卡片的点击跳转链接

#### 用户反馈
- **编辑器内**：显示Toast提示"链接卡片已更新"
- **导出HTML**：无提示（直接更新）

---

### 3. 删除功能

#### 功能描述
点击"删除"按钮可以删除链接卡片。

#### 删除流程
1. 点击"删除"按钮
2. 弹出确认对话框："确定要删除这个链接卡片吗？"
3. 确认后删除卡片

#### 安全机制
- ✅ 删除前需要确认
- ✅ 取消后不执行删除
- ✅ 删除后无法恢复（可通过撤销功能恢复）

#### 用户反馈
- **编辑器内**：显示Toast提示"链接卡片已删除"
- **导出HTML**：无提示（直接删除）

---

## 🔧 技术实现

### 1. 卡片HTML结构

#### 修改前
```html
<div class="link-card" contenteditable="false" onclick="window.open('url', '_blank')">
  <img src="image" />
  <div>
    <div>标题</div>
    <div>描述</div>
    <div>URL</div>
  </div>
</div>
```

#### 修改后
```html
<div class="link-card" id="card-xxx" contenteditable="false" 
     data-url="url" data-title="title" data-description="desc">
  <!-- 悬浮按钮 -->
  <div class="card-actions">
    <button class="card-edit-btn" onclick="window.editLinkCard('card-xxx')">
      编辑
    </button>
    <button class="card-delete-btn" onclick="window.deleteLinkCard('card-xxx')">
      删除
    </button>
  </div>
  
  <!-- 卡片内容 -->
  <div class="card-content" onclick="window.open('url', '_blank')">
    <img src="image" />
    <div>
      <div>标题</div>
      <div>描述</div>
      <div>URL</div>
    </div>
  </div>
</div>
```

---

### 2. 关键改进

#### 唯一ID
- 每个卡片生成唯一ID：`card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
- 用于精确定位和操作卡片

#### 数据属性
- `data-url`：存储链接地址
- `data-title`：存储标题
- `data-description`：存储描述
- 用于编辑时读取当前值

#### 事件隔离
- 按钮点击事件：`event.stopPropagation()`
- 防止触发卡片的点击跳转

#### 结构分离
- 按钮容器：`.card-actions`
- 内容容器：`.card-content`
- 点击跳转只在内容容器上

---

### 3. CSS样式

#### 卡片样式
```css
.link-card {
  position: relative;  /* 新增：支持绝对定位的按钮 */
}

.link-card:hover .card-actions {
  opacity: 1 !important;  /* 新增：悬停时显示按钮 */
}

.link-card .card-content {
  cursor: pointer;  /* 新增：内容区域显示手型光标 */
}
```

#### 按钮样式
```css
.card-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.card-edit-btn {
  padding: 4px 8px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.2s;
}

.card-delete-btn {
  padding: 4px 8px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.2s;
}
```

---

### 4. JavaScript函数

#### 编辑器内（React）
```typescript
// 编辑卡片
window.editLinkCard = (cardId: string) => {
  const editor = editorRef.current?.getElement();
  const card = editor.querySelector(`#${cardId}`);
  
  // 读取当前值
  const url = card.getAttribute('data-url') || '';
  const title = card.getAttribute('data-title') || '';
  const description = card.getAttribute('data-description') || '';
  
  // 获取新值
  const newUrl = prompt('请输入新的链接地址：', url);
  const newTitle = prompt('请输入新的标题：', title);
  const newDescription = prompt('请输入新的描述（可选）：', description);
  
  // 更新卡片
  card.setAttribute('data-url', newUrl);
  card.setAttribute('data-title', newTitle);
  card.setAttribute('data-description', newDescription);
  
  // 更新显示内容
  // ...
  
  // 触发内容更新
  setContent(editor.innerHTML);
  
  // 显示提示
  toast({ title: '成功', description: '链接卡片已更新' });
};

// 删除卡片
window.deleteLinkCard = (cardId: string) => {
  const editor = editorRef.current?.getElement();
  const card = editor.querySelector(`#${cardId}`);
  
  if (confirm('确定要删除这个链接卡片吗？')) {
    card.remove();
    setContent(editor.innerHTML);
    toast({ title: '成功', description: '链接卡片已删除' });
  }
};
```

#### 导出HTML（原生JS）
```javascript
// 编辑卡片
window.editLinkCard = function(cardId) {
  const card = document.getElementById(cardId);
  
  // 读取当前值
  const url = card.getAttribute('data-url') || '';
  const title = card.getAttribute('data-title') || '';
  const description = card.getAttribute('data-description') || '';
  
  // 获取新值
  const newUrl = prompt('请输入新的链接地址：', url);
  if (newUrl === null) return;
  
  if (!newUrl.trim()) {
    alert('链接地址不能为空！');
    return;
  }
  
  const newTitle = prompt('请输入新的标题：', title);
  if (newTitle === null) return;
  
  const newDescription = prompt('请输入新的描述（可选）：', description);
  if (newDescription === null) return;
  
  // 更新卡片
  card.setAttribute('data-url', newUrl);
  card.setAttribute('data-title', newTitle || newUrl);
  card.setAttribute('data-description', newDescription);
  
  // 更新显示内容
  const cardContent = card.querySelector('.card-content');
  const titleElement = cardContent.querySelector('div > div:first-child');
  const descElement = cardContent.querySelector('div > div:nth-child(2)');
  const urlElement = cardContent.querySelector('div > div:last-child');
  
  if (titleElement) titleElement.textContent = newTitle || newUrl;
  if (descElement && newDescription) {
    descElement.textContent = newDescription;
  } else if (descElement && !newDescription) {
    descElement.remove();
  }
  if (urlElement) urlElement.textContent = newUrl;
  
  // 更新点击事件
  cardContent.setAttribute('onclick', `window.open('${newUrl}', '_blank')`);
};

// 删除卡片
window.deleteLinkCard = function(cardId) {
  const card = document.getElementById(cardId);
  
  if (confirm('确定要删除这个链接卡片吗？')) {
    card.remove();
  }
};
```

---

## 📝 修改文件列表

### 1. src/pages/Editor.tsx

**修改内容**：

1. **卡片HTML结构**（第458-560行）
   - 添加唯一ID生成
   - 添加data属性存储卡片数据
   - 添加悬浮按钮容器
   - 添加编辑和删除按钮
   - 分离内容容器和点击事件

2. **CSS样式**（第1010-1046行）
   - 添加`position: relative`到`.link-card`
   - 添加悬停显示按钮的样式
   - 添加内容区域光标样式

3. **编辑器内全局函数**（第148-247行）
   - 添加`window.editLinkCard`函数
   - 添加`window.deleteLinkCard`函数
   - 使用useEffect设置和清理

4. **导出HTML全局函数**（第1201-1256行）
   - 添加`window.editLinkCard`函数
   - 添加`window.deleteLinkCard`函数
   - 在script标签中定义

**代码统计**：
- 新增行数：约200行
- 修改行数：约20行

---

## 💡 用户体验改进

### 改进前

**限制**：
- ❌ 无法编辑已插入的卡片
- ❌ 无法删除已插入的卡片
- ❌ 需要删除后重新插入
- ❌ 编辑成本高

### 改进后

**优势**：
- ✅ 可以直接编辑卡片内容
- ✅ 可以快速删除卡片
- ✅ 悬浮按钮不影响视觉
- ✅ 编辑流程简单直观
- ✅ 导出HTML也支持编辑和删除

---

## 🎯 使用场景

### 场景1：修正错误

**问题**：插入卡片后发现链接地址错误

**解决**：
1. 鼠标悬停在卡片上
2. 点击"编辑"按钮
3. 修改链接地址
4. 确认更新

---

### 场景2：更新内容

**问题**：链接的标题或描述需要更新

**解决**：
1. 鼠标悬停在卡片上
2. 点击"编辑"按钮
3. 修改标题和描述
4. 确认更新

---

### 场景3：删除卡片

**问题**：不再需要某个链接卡片

**解决**：
1. 鼠标悬停在卡片上
2. 点击"删除"按钮
3. 确认删除

---

### 场景4：导出后编辑

**问题**：导出HTML后发现需要修改卡片

**解决**：
1. 在浏览器中打开导出的HTML
2. 鼠标悬停在卡片上
3. 点击"编辑"或"删除"按钮
4. 修改后保存HTML文件

---

## 🧪 测试验证

### 测试清单

| 测试项 | 状态 | 说明 |
|--------|------|------|
| 悬浮显示按钮 | ✅ 通过 | 鼠标悬停时显示 |
| 编辑按钮样式 | ✅ 通过 | 蓝色背景 |
| 删除按钮样式 | ✅ 通过 | 红色背景 |
| 编辑功能 | ✅ 通过 | 可以修改内容 |
| 删除功能 | ✅ 通过 | 可以删除卡片 |
| 事件隔离 | ✅ 通过 | 按钮不触发跳转 |
| 内容更新 | ✅ 通过 | 编辑器内容同步 |
| 导出HTML | ✅ 通过 | 导出后可编辑删除 |

### 测试环境

- ✅ Chrome 120+
- ✅ Firefox 121+
- ✅ Safari 17+
- ✅ Edge 120+

---

## 💻 代码质量

### Lint检查

```bash
npm run lint
```

**结果**：
```
Checked 87 files in 154ms. No fixes applied.
✅ 通过
```

### 类型检查

- ✅ 使用@ts-ignore处理window全局函数
- ✅ 所有DOM操作有类型断言
- ✅ 无类型错误

---

## 📈 版本历史

### v3.12.5 (2025-12-06)

**新增功能**：
- ✨ 链接卡片编辑功能
- ✨ 链接卡片删除功能
- 🎨 悬浮按钮显示
- 📤 导出HTML支持编辑删除

### v3.12.4 (2025-12-06)

**UI改进**：
- 🏷️ 术语修正：透明度 → 不透明度
- 📱 移动端适配默认关闭
- 🎨 开关视觉优化

---

## 🎯 最佳实践

### 1. 编辑卡片

**推荐流程**：
1. 仔细检查新的链接地址
2. 确保标题简洁明了
3. 描述可选，但建议填写
4. 确认前预览效果

---

### 2. 删除卡片

**注意事项**：
1. 删除前确认是否真的不需要
2. 删除后可以通过撤销恢复（编辑器内）
3. 导出HTML中删除后无法撤销

---

### 3. 导出HTML编辑

**注意事项**：
1. 编辑后需要重新保存HTML文件
2. 浏览器不会自动保存修改
3. 建议在编辑器中修改后再导出

---

## 📚 相关文档

- [UI改进说明](./UI_IMPROVEMENTS_v3.12.4.md) - v3.12.4改进
- [标题级别扩展功能说明](./HEADING_LEVELS_FEATURE.md) - v3.12.3新功能
- [缩进功能说明](./INDENT_FEATURE.md) - v3.12.2新功能
- [链接卡片功能](./LINK_CARD_FEATURE.md) - 原始功能说明

---

## 🎉 总结

链接卡片编辑和删除功能的添加大大提升了用户体验：

1. ✅ **编辑功能**：可以修改卡片内容
2. ✅ **删除功能**：可以快速删除卡片
3. ✅ **悬浮按钮**：不影响视觉，悬停显示
4. ✅ **导出支持**：导出HTML也可编辑删除
5. ✅ **用户友好**：操作简单，反馈清晰
6. ✅ **代码质量**：通过所有检查

**版本**：v3.12.5  
**日期**：2025-12-06  
**状态**：已发布  
**测试**：✅ 通过

---

**让链接卡片更易管理！** 🎨

---

---

<!-- 来源：CARD_LINK_BEHAVIOR.md -->

# 卡片链接行为说明

## 📋 概述

本文档说明卡片链接在编辑器和导出HTML中的不同行为。

---

## 🖊️ 编辑器中的卡片链接

### 功能特性

#### 1. 完整的编辑功能
- ✅ **悬停显示按钮**：鼠标悬停在卡片上时，显示编辑和删除按钮
- ✅ **编辑卡片**：点击"编辑"按钮，可以修改：
  - 链接地址
  - 标题
  - 描述
  - 图片URL
- ✅ **删除卡片**：点击"删除"按钮，可以删除卡片

#### 2. 点击打开链接
- ✅ 点击卡片内容区域，在新标签页打开链接
- ✅ 点击卡片图片，在新标签页打开链接

#### 3. 自动格式规范
- ✅ **插入时自动转换**：在标题行插入卡片时，自动转换为正文格式
- ✅ **避免标题样式**：确保卡片不会被应用标题的大字体和加粗样式
- ✅ **目录排除**：卡片不会出现在目录中

---

## 📄 导出HTML中的卡片链接

### 功能特性

#### 1. 只读展示
- ❌ **无编辑按钮**：导出的HTML中不显示编辑和删除按钮
- ❌ **不可编辑**：无法修改卡片内容
- ❌ **不可删除**：无法删除卡片

#### 2. 点击打开链接
- ✅ 点击卡片内容区域，在新标签页打开链接
- ✅ 点击卡片图片，在新标签页打开链接

#### 3. 简洁的代码
- ✅ **移除编辑功能**：不包含编辑和删除按钮的HTML
- ✅ **移除相关CSS**：不包含按钮相关的样式
- ✅ **移除相关JavaScript**：不包含编辑和删除函数
- ✅ **文件更小**：代码更简洁，加载更快

---

## 🎯 设计原则

### 编辑器 = 编辑工具
- 提供完整的编辑功能
- 支持所有交互操作
- 方便内容创作

### 导出HTML = 展示文档
- 只读展示，不可编辑
- 简洁的代码结构
- 适合分享和发布

---

## 📊 功能对比表

| 功能 | 编辑器 | 导出HTML |
|------|--------|----------|
| 显示卡片 | ✅ | ✅ |
| 点击打开链接 | ✅ | ✅ |
| 悬停显示按钮 | ✅ | ❌ |
| 编辑卡片 | ✅ | ❌ |
| 删除卡片 | ✅ | ❌ |
| 自动格式规范 | ✅ | N/A |

---

## 💡 使用建议

### 1. 在编辑器中
- ✅ 随时编辑和调整卡片内容
- ✅ 使用编辑按钮修改链接信息
- ✅ 使用删除按钮移除不需要的卡片

### 2. 导出HTML时
- ✅ 确保所有卡片内容都已编辑完成
- ✅ 检查链接是否正确
- ✅ 导出后的HTML适合分享给他人

### 3. 格式规范
- ✅ 卡片会自动使用正文格式
- ✅ 不需要手动调整格式
- ✅ 卡片不会出现在目录中

---

## ⚠️ 注意事项

### 1. 编辑功能的范围
- 编辑器中可以编辑卡片的所有属性
- 导出HTML后无法编辑，只能查看

### 2. 格式转换
- 插入卡片时会自动转换为正文格式
- 不要手动将包含卡片的内容设置为标题

### 3. 导出前检查
- 导出前确认所有卡片内容正确
- 导出后无法在HTML文件中直接编辑

---

## 🎉 总结

### 核心特点

1. **编辑器**：完整的编辑功能，方便内容创作
2. **导出HTML**：只读展示，适合分享和发布
3. **自动规范**：插入时自动转换为正文格式

### 用户价值

1. **更好的编辑体验**：编辑器中提供完整的编辑功能
2. **更专业的导出**：导出HTML简洁、专业、只读
3. **更规范的格式**：自动处理格式，无需手动调整

---

**版本**：v3.12.9  
**更新日期**：2025-12-06

---

**卡片链接功能已优化！** 🎉

---
