import {
  configApiRef,
  createApiFactory,
  createFrontendPlugin,
  identityApiRef,
  ApiBlueprint,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';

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
