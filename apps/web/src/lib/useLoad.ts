import { useEffect, useState } from "react";

export type Loaded<T> = { readonly status: "loading" } | { readonly status: "failed" } | { readonly status: "ready"; readonly data: T };

/**
 * Loads data for a screen once (and again when `key` changes). `replace` swaps in a fresh
 * answer after an action, such as the room after sending a message.
 */
export function useLoad<T>(load: () => Promise<T>, key = ""): { state: Loaded<T>; reload: () => void; replace: (data: T) => void } {
  const [state, setState] = useState<Loaded<T> & { key: string }>({ status: "loading", key });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    load().then(
      (data) => active && setState({ status: "ready", data, key }),
      () => active && setState({ status: "failed", key }),
    );
    return () => {
      active = false;
    };
    // `load` is a new function on every render; `key` and `attempt` say when to load again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);
  return {
    state: state.key === key ? state : { status: "loading", key },
    reload: () => setAttempt((n) => n + 1),
    replace: (data: T) => setState({ status: "ready", data, key }),
  };
}
