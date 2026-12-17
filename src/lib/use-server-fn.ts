"use client";

import { useCallback } from "react";

type ActionInput<T> = { data: T } | T;

export function useServerFn<TInput, TOutput>(action: (input: TInput) => Promise<TOutput>) {
  return useCallback(
    (input?: ActionInput<TInput>) => action((input && typeof input === "object" && "data" in input ? input.data : input) as TInput),
    [action],
  );
}
