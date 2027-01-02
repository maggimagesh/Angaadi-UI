/** Every class in this theme starts with `db-`, so no other stylesheet can reach it. */
export const db = (names: string): string =>
  names
    .split(' ')
    .filter(Boolean)
    .map((n) => `db-${n}`)
    .join(' ')

/** An id and a test id are the same string almost everywhere in the shop. */
export const tid = (id: string) => ({ id, 'data-testid': id })
