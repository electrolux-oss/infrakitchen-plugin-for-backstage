import {
  configApiRef,
  createApiFactory,
  createFrontendPlugin,
  identityApiRef,
  ApiBlueprint,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';

import {
  createPlugin,
  createRoutableExtension,
  createRouteRef,
} from '@backstage/core-plugin-api';

import { infraKitchenApiRef } from './components/Infrakitchen/InfraKitchenApi';
import { InfraKitchenApiClient } from './components/Infrakitchen/InfraKitchenApiClient';
import { rootRouteRef } from './routes';
import { InfrakitchenLogo } from '@electrolux-oss/infrakitchen';

export const page = PageBlueprint.make({
  params: {
    path: '/infrakitchen',
    title: 'InfraKitchen',
    icon: <InfrakitchenLogo />,
    routeRef: rootRouteRef,
    loader: () =>
      import('./components/Infrakitchen').then(m => <m.AppWrapper />),
  },
});

export const api = ApiBlueprint.make({
  params: defineParams =>
    defineParams(
      createApiFactory({
        api: infraKitchenApiRef,
        deps: {
          identityApi: identityApiRef,
          configApi: configApiRef,
        },
        factory: ({ identityApi, configApi }) =>
          new InfraKitchenApiClient({ identityApi, configApi }),
      }),
    ),
});

export const infrakitchenPlugin = createFrontendPlugin({
  pluginId: 'infrakitchen',
  extensions: [page, api],
  routes: {
    root: rootRouteRef,
  },
});

/**
 * Legacy plugin for old frontend system compatibility
 * @deprecated Use infrakitchenPlugin for the new frontend system
 */
export const legacyRootRouteRef = createRouteRef({
  id: 'infrakitchen.root',
});

/**
 * Legacy plugin for old frontend system compatibility
 * @deprecated Use infrakitchenPlugin for the new frontend system
 */
export const infrakitchenLegacyPlugin = createPlugin({
  id: 'infrakitchen',
  routes: {
    root: legacyRootRouteRef,
  },
  apis: [
    createApiFactory({
      api: infraKitchenApiRef,
      deps: { identityApi: identityApiRef, configApi: configApiRef },
      factory: ({ identityApi, configApi }) =>
        new InfraKitchenApiClient({ identityApi, configApi }),
    }),
  ],
});

/**
 * Legacy routable extension for old frontend system compatibility
 * @deprecated Use infrakitchenPlugin for the new frontend system
 */
export const InfraKitchenApp = infrakitchenLegacyPlugin.provide(
  createRoutableExtension({
    name: 'InfrakitchenPage',
    component: () =>
      import('./components/Infrakitchen').then(m => m.AppWrapper),
    mountPoint: legacyRootRouteRef,
  }),
);
