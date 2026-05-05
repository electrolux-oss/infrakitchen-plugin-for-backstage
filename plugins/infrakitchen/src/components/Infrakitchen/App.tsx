import { FC, useMemo } from 'react';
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
  FavoritesProvider,
} from '@electrolux-oss/infrakitchen';

import { useApi } from '@backstage/frontend-plugin-api';
import { infraKitchenApiRef } from '../../api/InfraKitchenApi';
import { InfraKitchenColorOverrideProvider } from './InfraKitchenColorOverrideProvider';
import { Box } from '@material-ui/core';

const PermissionFilteredRouter = () => {
  const accessibleRoutes = useFilteredProtectedRoutes();
  const { permissions } = usePermissionProvider();

  // If no permissions are defined yet, don't render any routes
  if (Object.keys(permissions).length === 0) {
    return null;
  }

  return (
    <>
      <RouterSnackbarWrapper />
      <Routes>
        {accessibleRoutes.map((route, index) => (
          <Route
            key={route.path || index}
            path={route.path}
            element={route.Component ? <route.Component /> : route.element}
          />
        ))}
      </Routes>
    </>
  );
};

const allTabs = [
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
  const { permissions, loading } = usePermissionProvider();

  // Filter tabs based on user permissions
  const tabs = useMemo(() => {
    return allTabs.filter(tab => {
      // Admin permission grants access to all
      if (permissions['*'] === 'admin') {
        return true;
      }
      // Check if user has any permission level for this resource
      return !!permissions[`api:${tab.permissionKey}`];
    });
  }, [permissions]);

  const basePath = useMemo(() => {
    const path = location.pathname;
    const knownRoutes = tabs.map(t => t.path);

    // Try to find the base path by checking if path starts with a potential base + known route
    for (const route of knownRoutes) {
      // Find where the route appears in the path
      const routeIndex = path.indexOf(route);
      if (routeIndex > 0) {
        // Check if this is actually the start of a route segment (not part of another segment)
        const potentialBase = path.substring(0, routeIndex);
        const afterRoute = path.substring(routeIndex + route.length);

        // Verify: the route should be at the start of what's after the base
        // and either be at the end or followed by a slash
        if (afterRoute === '' || afterRoute.startsWith('/')) {
          return potentialBase.replace(/\/$/, '');
        }
      }
    }

    return path.replace(/\/$/, '') || '/';
  }, [location.pathname, tabs]);

  // Determine which tab is active based on current path
  const selectedTabIndex = useMemo(() => {
    const relativePath =
      location.pathname.replace(basePath, '').replace(/\/$/, '') || '/';
    const index = tabs.findIndex(tab => {
      if (tab.path === '/') {
        return relativePath === '/';
      }
      return relativePath.startsWith(tab.path);
    });
    return index >= 0 ? index : 0;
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

  const activeTabId = tabs[selectedTabIndex]?.id ?? null;

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <GradientCircularProgress />
      </Box>
    );
  }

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
            <FavoritesProvider>
              <EventProvider>
                <NotificationProvider>
                  <InfrakitchenApp />
                </NotificationProvider>
              </EventProvider>
            </FavoritesProvider>
          </PermissionProvider>
        </ConfigProvider>
      </LocalStorageProvider>
    </InfraKitchenColorOverrideProvider>
  );
};

export default AppWrapper;
