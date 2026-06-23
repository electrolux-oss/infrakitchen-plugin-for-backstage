import { ConfigApi, IdentityApi } from '@backstage/core-plugin-api';

import {
  ApiClientError,
  ApiErrorResponse,
  InfraKitchenApi,
} from '@electrolux-oss/infrakitchen';

const parseErrorBody = async (response: Response): Promise<void> => {
  let errorBody: ApiErrorResponse;
  try {
    errorBody = await response.json();
  } catch (_) {
    throw new Error(`${response.status} ${response.statusText}.`);
  }

  if (errorBody && errorBody.message && errorBody.error_code) {
    throw new ApiClientError(
      response.status,
      errorBody.message,
      errorBody.error_code,
      errorBody.metadata,
    );
  } else if (errorBody && errorBody.message) {
    throw new ApiClientError(
      response.status,
      errorBody.message,
      'unknown_error',
      errorBody.metadata || {},
    );
  } else {
    throw new Error(`${response.status} ${response.statusText}.`);
  }
};

type GraphqlError = {
  message?: string;
};

const parseGraphqlError = (errors: GraphqlError[]): never => {
  const messages = errors
    .map(error => error.message)
    .filter((message): message is string => Boolean(message));

  if (messages.length > 0) {
    throw new Error(messages.join(', '));
  }

  throw new Error('GraphQL request failed.');
};

/** @public */
export class InfraKitchenApiClient implements InfraKitchenApi {
  private readonly identityApi: IdentityApi;
  private readonly backendUrl: string;

  constructor(options: { identityApi: IdentityApi; configApi: ConfigApi }) {
    this.identityApi = options.identityApi;
    this.backendUrl = `${options.configApi.getString(
      'backend.baseUrl',
    )}/api/proxy/infrakitchen/api/`;
  }

  async httpClient(url: string, options: any = {}) {
    const { token: idToken } = await this.identityApi.getCredentials();
    if (!options.headers) {
      options.headers = new Headers({
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      });
    }

    return fetch(url, options).then(async response => {
      if (!response.ok) {
        await parseErrorBody(response);
      }
      const text = await response.text();
      let json;
      try {
        json = text ? JSON.parse(text) : {};
      } catch (e) {
        throw new Error(`Failed to parse JSON response: ${e}`);
      }
      return {
        status: response.status,
        headers: response.headers,
        body: text,
        json,
      };
    });
  }

  async getToken() {
    const { token: idToken } = await this.identityApi.getCredentials();
    return idToken as string | null;
  }

  async graphqlRequest<T>(
    query: string,
    variables?: Record<string, any>,
  ): Promise<T> {
    return this.httpClient(`${this.backendUrl}graphql`, {
      method: 'POST',
      body: JSON.stringify({ query, variables }),
    }).then(({ json }) => {
      if (Array.isArray(json?.errors) && json.errors.length > 0) {
        parseGraphqlError(json.errors);
      }

      return json.data as T;
    });
  }
}
