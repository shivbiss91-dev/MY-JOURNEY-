import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

// Returns `server` during SSR/static rendering and `client` once hydrated on the client.
export function useClientOnlyValue<S, C>(server: S, client: C): S | C {
  return useSyncExternalStore<S | C>(
    emptySubscribe,
    () => client,
    () => server
  );
}
