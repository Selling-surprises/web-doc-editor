import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';

import routes from './routes';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { Toaster } from '@/components/ui/sonner';

// Uncomment these imports when using miaoda-auth-react for authentication
// import { AuthProvider, RequireAuth } from 'miaoda-auth-react';
// import { supabase } from 'supabase-js';
// import Header from '@/components/common/Header';

// 静态单文件构建（VITE_STATIC_BUILD=1）使用 HashRouter，适配本地 file:// 与任意子路径部署
const RouterComponent = import.meta.env.VITE_STATIC_BUILD ? HashRouter : BrowserRouter;
const routerBasename = import.meta.env.VITE_STATIC_BUILD ? undefined : import.meta.env.BASE_URL;

function App() {
  return (
    <ErrorBoundary>
      <RouterComponent basename={routerBasename}>
        <div className="flex flex-col min-h-screen">
          <main className="flex-grow">
            <Routes>
            {routes.map((route, index) => (
              <Route
                key={index}
                path={route.path}
                element={route.element}
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
        <Toaster />
      </RouterComponent>
    </ErrorBoundary>
  );
}

export default App;
