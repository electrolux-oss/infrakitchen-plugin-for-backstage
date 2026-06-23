import { FC, Suspense, useMemo } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Header, Container } from '@backstage/ui';
import {
  ConfigProvider,
  EventProvider,
  NotificationProvider,
  GlobalNotificationPopup,
  LocalStorageProvider,
  RouterSnackbarWrapper,
  PermissionProvider,
  useFilteredProtectedRoutes,
  usePermissionProvider,
  GradientCircularProgress,
} from '@electrolux-oss/infrakitchen';

import { useApi, useRouteRef } from '@backstage/frontend-plugin-api';
import { infraKitchenApiRef } from './InfraKitchenApi';
import { rootRouteRef } from '../../routes';
import { InfraKitchenColorOverrideProvider } from './InfraKitchenColorOverrideProvider';

const PermissionFilteredRouter = () => {
  const accessibleRoutes = useFilteredProtectedRoutes();

  return (
    <>
      <RouterSnackbarWrapper />
      <Suspense fallback={<GradientCircularProgress />}>
        <Routes>
          {accessibleRoutes.map((route, index) => {
            const element = route.Component ? (
              <route.Component />
            ) : (
              route.element
            );

            if (route.path === '/') {
              return (
                <Route key={route.path || index} index element={element} />
              );
            }

            return (
              <Route
                key={route.path || index}
                path={route.path?.replace(/^\//, '')}
                element={element}
              />
            );
          })}
        </Routes>
      </Suspense>
    </>
  );
};

const allTabs = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    permissionKey: '',
  },
  {
    id: 'resources',
    label: 'Resources',
    path: '/resources',
    permissionKey: 'resource',
  },
  {
    id: 'templates',
    label: 'Templates',
    path: '/templates',
    permissionKey: 'template',
  },
  {
    id: 'integrations',
    label: 'Integrations',
    path: '/integrations',
    permissionKey: 'integration',
  },
  {
    id: 'storage',
    label: 'Storage',
    path: '/storages',
    permissionKey: 'storage',
  },
  {
    id: 'source-codes',
    label: 'Source Codes',
    path: '/source_codes',
    permissionKey: 'source_code',
  },
  {
    id: 'workspaces',
    label: 'Workspaces',
    path: '/workspaces',
    permissionKey: 'workspace',
  },
  { id: 'tasks', label: 'Tasks', path: '/tasks', permissionKey: 'task' },
  {
    id: 'executors',
    label: 'Executors',
    path: '/executors',
    permissionKey: 'executor',
  },
  {
    id: 'secrets',
    label: 'Secrets',
    path: '/secrets',
    permissionKey: 'secret',
  },
  {
    id: 'batch-operations',
    label: 'Batch Operations',
    path: '/batch_operations',
    permissionKey: 'batch_operation',
  },
  {
    id: 'auth-providers',
    label: 'Auth Providers',
    path: '/auth_providers',
    permissionKey: 'auth_provider',
  },
  { id: 'settings', label: 'Settings', path: '/admin', permissionKey: '*' },
];

const InfrakitchenApp: FC = () => {
  const location = useLocation();
  const { permissions } = usePermissionProvider();

  // Filter tabs based on user permissions
  const tabs = useMemo(() => {
    return allTabs.filter(tab => {
      // Admin permission grants access to all
      if (permissions['*'] === 'admin') {
        return true;
      }
      if (!tab.permissionKey) {
        return true; // No permission required for this tab
      }
      // Check if user has any permission level for this resource
      return !!permissions[`api:${tab.permissionKey}`];
    });
  }, [permissions]);

  const resolveRoute = useRouteRef(rootRouteRef);
  const basePath = resolveRoute?.() ?? '/infrakitchen';

  const activeTabId = useMemo(() => {
    const relativePath = location.pathname.startsWith(basePath)
      ? location.pathname.substring(basePath.length).replace(/\/$/, '') || '/'
      : '/';
    const tab = tabs.find(t => {
      if (t.path === '/') return relativePath === '/';
      return relativePath.startsWith(t.path);
    });
    return tab?.id ?? tabs[0]?.id ?? null;
  }, [location.pathname, basePath, tabs]);

  const headerTabs = useMemo(
    () =>
      tabs.map(tab => ({
        id: tab.id,
        label: tab.label,
        href: tab.path === '/' ? basePath : `${basePath}${tab.path}`,
      })),
    [tabs, basePath],
  );

  return (
    <>
      <Header
        title="Run your infrastructure like a Michelin-starred kitchen."
        tabs={headerTabs}
        activeTabId={activeTabId}
      />
      <Container>
        <PermissionFilteredRouter />
        <GlobalNotificationPopup />
      </Container>
    </>
  );
};

export const AppWrapper = () => {
  const ikApi = useApi(infraKitchenApiRef);

  return (
    <InfraKitchenColorOverrideProvider>
      <LocalStorageProvider>
        <ConfigProvider
          initialIkApi={ikApi}
          initialLinkPrefix="/infrakitchen/"
          webSocketEnabled={false}
        >
          <PermissionProvider>
            <EventProvider>
              <NotificationProvider>
                <InfrakitchenApp />
              </NotificationProvider>
            </EventProvider>
          </PermissionProvider>
        </ConfigProvider>
      </LocalStorageProvider>
    </InfraKitchenColorOverrideProvider>
  );
};

export default AppWrapper;
