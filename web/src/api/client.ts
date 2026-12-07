import createClient from 'openapi-fetch'

import type { paths } from './schema'

// Typed API client generated from api/openapi.yaml.
//
//   const { data, error, response } = await api.GET('/api/healthz')
//
// Paths, params, request bodies, and responses are all type-checked.
// After editing the spec, run `npm run api-types` (or `make api-types`).
export const api = createClient<paths>({
  baseUrl: '', // same origin; Vite proxies /api to the Go server in dev
  credentials: 'include', // send the session cookie
})
