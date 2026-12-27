import { useCallback, useEffect, useRef, useState } from 'react';

function depsEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (!Object.is(a[i], b[i])) return false;
  }
  return true;
}

function getSourceKey(url, isFunctionSource, hasDeps) {
  if (!isFunctionSource) {
    return `url:${String(url ?? '')}`;
  }
  // Key on source text rather than function reference so inline arrows passed
  // with `deps` don't infinite-loop across renders, while distinct function
  // sources with identical `deps` still produce different request keys.
  const sourceText = Function.prototype.toString.call(url);
  return `fn:${hasDeps ? 'deps' : 'once'}:${sourceText}`;
}

export function useFetch(url, options = {}) {
  const { deps, immediate = true, ...fetchOptions } = options ?? {};
  const hasUrl = url !== null && url !== undefined && url !== '';
  const isFunctionSource = typeof url === 'function';
  const hasDeps = Array.isArray(deps);
  const depList = hasDeps ? deps : [];
  const isActive = hasUrl && Boolean(immediate);
  const urlKey = isActive ? getSourceKey(url, isFunctionSource, hasDeps) : '';

  const [state, setState] = useState(() => ({
    isActive,
    urlKey,
    deps: depList,
    data: null,
    loading: isActive,
    error: null,
  }));
  const [reloadTick, setReloadTick] = useState(0);

  if (
    !isActive &&
    (state.isActive || state.data !== null || state.error !== null || state.loading)
  ) {
    setState({
      isActive: false,
      urlKey: '',
      deps: [],
      data: null,
      loading: false,
      error: null,
    });
  }

  const isKeyCurrent =
    state.isActive === isActive &&
    state.urlKey === urlKey &&
    depsEqual(state.deps, depList);

  const urlRef = useRef(url);
  const fetchOptionsRef = useRef(fetchOptions);
  const isActiveRef = useRef(isActive);
  const requestIdRef = useRef(0);

  useEffect(() => {
    urlRef.current = url;
    fetchOptionsRef.current = fetchOptions;
    isActiveRef.current = isActive;
  });

  const refetch = useCallback(() => {
    if (!isActiveRef.current) return;
    setState((prev) => ({
      ...prev,
      loading: true,
      error: null,
    }));
    setReloadTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    if (!isActive) return undefined;

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;
    const effectKey = urlKey;
    const effectDeps = depList;

    const run = async () => {
      try {
        const source = urlRef.current;
        let result;

        if (typeof source === 'function') {
          result = await source({ signal: controller.signal });
        } else {
          const response = await fetch(source, {
            ...fetchOptionsRef.current,
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
          }
          result = await response.json();
        }

        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) {
          return;
        }
        setState({
          isActive: true,
          urlKey: effectKey,
          deps: effectDeps,
          data: result,
          loading: false,
          error: null,
        });
      } catch (err) {
        if (
          controller.signal.aborted ||
          err?.name === 'AbortError' ||
          currentRequestId !== requestIdRef.current
        ) {
          return;
        }
        setState({
          isActive: true,
          urlKey: effectKey,
          deps: effectDeps,
          data: null,
          loading: false,
          error: err,
        });
      }
    };

    run();

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, urlKey, reloadTick, ...depList]);

  if (!isActive) {
    return { data: null, loading: false, error: null, refetch };
  }

  if (!isKeyCurrent) {
    return { data: null, loading: true, error: null, refetch };
  }

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
