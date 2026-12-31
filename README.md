# 网页文档编辑器 | Web Documentation Editor

**中文**：一款运行在浏览器里的可视化文档编辑器。所见即所得的富文本编辑体验，支持表格、代码块、目录（TOC）、链接卡片、图片以及多平台音视频嵌入，并可与 Word 无缝互转——导入 .docx 编辑后再导出，轻松制作产品说明、教程与使用手册。

**English**: A visual documentation editor that runs entirely in your browser. WYSIWYG rich-text editing with tables, code blocks, table of contents, link cards, images and multi-platform audio/video embedding, plus seamless Word interop — import .docx, edit, and export back.

**技术栈 / Tech Stack**：React + Vite + Tailwind CSS + TipTap + Supabase

## ✨ 功能特性 / Features

- **📝 所见即所得编辑 / WYSIWYG editing**：标题、段落、列表、引用、加粗 / 斜体、上下标、分割线、特殊字符、查找替换、右键菜单、段落样式面板
- **📊 增强表格 / Enhanced tables**：行列增删、合并 / 拆分单元格、表头设置、悬浮工具栏、单元格选中操作
- **🎬 多平台音视频嵌入 / Multi-platform media**：视频支持 YouTube、Bilibili、优酷、腾讯视频、爱奇艺及直接链接；音频支持网易云音乐、QQ音乐、Spotify 及直接链接；音频可自定义歌名 / 歌手 / 封面等元数据
- **🖼️ 图片与多媒体 / Images & media**：图片上传与预览、播放器自动播放设置、一键删除悬浮按钮
- **📦 Word 双向转换 / Word interop**：导入 .docx（基于 mammoth，纯前端解析），编辑后导出标准 .docx；支持 A4 / A3 / Letter / Legal 纸张、横竖版式与自定义页边距
- **🧩 内容块 / Content blocks**：多语言语法高亮代码块（一键复制）、链接卡片、玻璃拟态卡片、附件、二维码
- **📑 目录导航 / TOC**：按标题层级自动生成目录，点击快速定位
- **🎨 主题外观 / Theming**：明暗主题切换、多种代码高亮主题、字体排版自定义、移动端适配
- **☁️ 云端可选 / Optional cloud**：接入 Supabase 后可使用云端图片存储等在线能力（不配置不影响本地核心功能）

## 🌐 在线使用 / Live Demo

**https://selling-surprises.github.io/web-doc-editor/**

无需安装，打开即用（数据保存在浏览器本地，云端功能需配置 Supabase）。

## 💻 本地部署 / Local Deployment

### 方式一：Windows 一键启动（推荐 / Recommended）

1. 安装 [Node.js](https://nodejs.org/zh-cn/download)（18 及以上版本）
2. 下载本仓库，双击根目录下的 **`start.bat`**
3. 按菜单选择：
   - **1、本机启动服务**：在 `127.0.0.1` 启动，仅本机可访问，自动打开浏览器
   - **2、局域网启动服务**：自动检测本机局域网 IP 启动，同一网络下的其他设备（手机 / 平板 / 电脑）可通过 `http://你的IP:端口` 访问
   - **3、停止服务**：结束所有 Node 服务进程
   - **0、退出**

首次运行会自动使用 npmmirror 国内镜像安装依赖，端口每次随机生成（避开常用端口），无需手动配置。

### 方式二：命令行启动 / Manual (CLI)

```bash
# 安装依赖（需 Node.js 18+，建议启用 pnpm）
pnpm install

# 启动开发服务器
pnpm dev
```

浏览器访问 **http://localhost:3015**

### 生产构建 / Production Build

```bash
pnpm build     # 构建产物输出到 dist/ 目录，可部署到任意静态服务器
```

### 云端功能配置（可选）/ Optional Cloud Setup

如需启用云端图片存储等在线能力，在项目根目录创建 `.env` 文件：

```env
VITE_SUPABASE_URL=你的 Supabase 项目地址
VITE_SUPABASE_ANON_KEY=你的 Supabase Anon Key
```
