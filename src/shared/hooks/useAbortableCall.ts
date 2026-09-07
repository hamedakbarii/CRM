import { useCallback, useEffect, useRef, useState } from "react";

type WithValues<TValues, TResult> = (
  values: TValues,
  options: { signal: AbortSignal },
) => Promise<TResult | undefined>;

type SignalOnly<TResult> = (options: {
  signal: AbortSignal;
}) => Promise<TResult | undefined>;

type OnSuccess<TResult> =
  | ((
      result: TResult,
    ) => void | null | undefined | Promise<void | null | undefined>)
  | undefined;

type CommonReturn<TSubmit> = {
  onSubmit: TSubmit;
  isPending: boolean;
  isError: boolean;
};

// ─── Overloads ─────────────────────────────────────────────
export function useAbortableCall<TValues, TResult>(
  asyncFn: WithValues<TValues, TResult>,
  onSuccess?: OnSuccess<TResult>,
  onError?: (err: unknown) => void,
  onLoad?: (isPending: boolean) => void,
  preventDuplicate?: boolean,
): CommonReturn<(values: TValues) => void>;

export function useAbortableCall<TResult>(
  asyncFn: SignalOnly<TResult>,
  onSuccess?: OnSuccess<TResult>,
  onError?: (err: unknown) => void,
  onLoad?: (isPending: boolean) => void,
  preventDuplicate?: boolean,
): CommonReturn<() => void>;

// ─── Implementation ────────────────────────────────────────
export function useAbortableCall<TValues, TResult>(
  asyncFn: WithValues<TValues, TResult> | SignalOnly<TResult>,
  onSuccess?: OnSuccess<TResult>,
  onError?: (err: unknown) => void,
  onLoad?: (isPending: boolean) => void,
  preventDuplicate = false,
) {
  const controllerRef = useRef<AbortController | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isError, setIsError] = useState(false);

  const onSubmit = useCallback(
    async (values?: TValues) => {
      if (preventDuplicate && controllerRef.current) return;

      controllerRef.current?.abort();

      const controller = new AbortController();
      controllerRef.current = controller;

      setIsPending(true);
      onLoad?.(true);

      try {
        const result =
          values !== undefined
            ? await (asyncFn as WithValues<TValues, TResult>)(values, {
                signal: controller.signal,
              })
            : await (asyncFn as SignalOnly<TResult>)({
                signal: controller.signal,
              });

        if (result !== undefined) {
          await onSuccess?.(result);
        }
      } catch (err) {
        if (isAbortError(err)) return;
        onError?.(err);
        setIsError(true);
        console.error("Abortable submit error:", err);
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
          setIsPending(false);
          setIsError(false);
          onLoad?.(false);
        }
      }
    },
    [asyncFn, onError, onLoad, onSuccess, preventDuplicate],
  );

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  return { isPending, isError, onSubmit };
}

// ─── Helpers ────────────────────────────────────────────────
function isAbortError(err: any) {
  return err.name === "CanceledError";
}
