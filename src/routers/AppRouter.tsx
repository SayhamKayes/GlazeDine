import { useCallback, useEffect, useState } from 'react';
import { AdminPage } from '../pages/AdminPage';
import { HomePage } from '../pages/HomePage';

function isStandaloneAdminPortal(): boolean {
  if (typeof document === 'undefined') return false;
  const meta = document.querySelector('meta[name="restaurant-portal"]');
  return meta?.getAttribute('content') === 'admin';
}

export function AppRouter() {
  const standaloneAdminPort = isStandaloneAdminPortal();
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0 });
    }
  }, []);

  if (standaloneAdminPort || pathname.startsWith('/admin')) {
    return (
      <AdminPage
        standaloneAdminPort={standaloneAdminPort}
        onNavigate={standaloneAdminPort ? undefined : navigate}
      />
    );
  }

  return <HomePage onNavigate={navigate} />;
}
