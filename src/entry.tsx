import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";

// 版本标记，用于验证部署产物是否最新
const APP_VERSION = '5.1.6-fix-xt-20260710';
const BUILD_TIME = new Date().toISOString();

// 全局错误处理
window.addEventListener('error', (event) => {
  console.error('全局错误捕获:', event.error);
  console.error('错误详情:', {
    message: event.message,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno,
  });
});

// 未处理的 Promise 拒绝
window.addEventListener('unhandledrejection', (event) => {
  console.error('未处理的 Promise 拒绝:', event.reason);
});

console.log(`网页文档编辑器已启动 版本: ${APP_VERSION} 构建时间: ${BUILD_TIME}`);
const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error('找不到根元素 #root，请检查 index.html');
}
createRoot(rootElement).render(
  <StrictMode>
    <AppWrapper>
      <App />
    </AppWrapper>
  </StrictMode>
);
