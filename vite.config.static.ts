import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import path from 'path';

import { miaodaDevPlugin } from "miaoda-sc-plugin";

// 静态单文件构建配置：相对路径 + 关闭代码分割（配合 VITE_STATIC_BUILD=1 使用）
export default defineConfig({
  base: './',
  plugins: [react(), svgr({
      svgrOptions: {
        icon: true, exportType: 'named', namedExport: 'ReactComponent', }, }), miaodaDevPlugin()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // 生产构建：保持语法/空白压缩，但禁用标识符重命名
  // 以规避 esbuild minify 合并变量名导致的重复声明
  build: {
    minify: 'esbuild',
    target: 'es2020',
    chunkSizeWarningLimit: 8000,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        entryFileNames: 'assets/app.js',
        assetFileNames: 'assets/asset[extname]',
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
