import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App.tsx';
import './index.css';

const isPrivateConsoleRoute = () => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return (
    path === '/gdv-console' ||
    path.startsWith('/gdv-console/') ||
    hash === '#/gdv-console' ||
    hash.startsWith('#/gdv-console/') ||
    params.get('view') === 'gdv-console'
  );
};

const StandaloneAdminApp = lazy(() => import('../admin-site/src/App.tsx'));

const showAdminConsole = isPrivateConsoleRoute();

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    const nextIsAdmin = isPrivateConsoleRoute();
    if (nextIsAdmin !== showAdminConsole) {
      window.location.reload();
    }
  });
}

if (showAdminConsole && typeof document !== 'undefined') {
  document.title = 'GDV Control Panel';
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showAdminConsole ? (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[#090d16] text-slate-300 text-sm">
            লোড হচ্ছে...
          </div>
        }
      >
        <StandaloneAdminApp />
      </Suspense>
    ) : (
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    )}
  </StrictMode>
);

