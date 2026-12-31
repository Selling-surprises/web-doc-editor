import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import path from 'path';

import { miaodaDevPlugin } from "miaoda-sc-plugin";

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 部署时通过环境变量指定子路径，例如 VITE_BASE_PATH=/web-doc-editor/
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), svgr({
      svgrOptions: {
        icon: true, exportType: 'named', namedExport: 'ReactComponent', }, }), miaodaDevPlugin()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // 生产构建：保持语法/空白压缩，但禁用标识符重命名
  // 以规避部分构建环境中 esbuild minify 合并变量名导致的重复声明
  build: {
    minify: 'esbuild',
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        // 改变入口文件命名，规避平台/运行时缓存键重叠问题
        entryFileNames: 'assets/editor-[hash].js',
        chunkFileNames: 'assets/chunk-[hash].js',
        assetFileNames: 'assets/asset-[hash][extname]',
        // 将 mammoth（含 xmldom/jszip）强制拆分到独立 chunk，
        // 避免其内部压缩后出现的同名标识符（如 xt）进入入口模块作用域，
        // 触发 "Identifier 'xt' has already been declared"
        manualChunks: {
          mammoth: ['mammoth'],
        },
      },
    },
  },

  esbuild: {
    minifyIdentifiers: false,
    minifySyntax: true,
    minifyWhitespace: true,
  },

  server: {
    ws: false
  }
});
