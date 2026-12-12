type MapperRecord = Record<string, (value: any) => any>;

// Maps any key `K` in `T` that matches a key in `M` to the mapper's return type,
// while preserving `undefined` / `null` and leaving all other keys untouched.
type Hydrated<T, M extends MapperRecord> = {
  [K in keyof T]: K extends keyof M
    ? T[K] extends undefined
      ? undefined
      : undefined extends T[K]
        ? ReturnType<M[K]> | undefined
        : ReturnType<M[K]>
    : T[K];
};

export function createHydrator<M extends MapperRecord>(mappers: M) {
  return function hydrate<T extends object>(data: T): Hydrated<T, M> {
    const result = { ...data } as any;

    for (const key of Object.keys(mappers)) {
      if (key in result && result[key] !== undefined && result[key] !== null) {
        result[key] = mappers[key](result[key]);
      }
    }

    return result;
  };
}
