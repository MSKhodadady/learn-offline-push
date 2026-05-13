export function groupByFnStr2<I, T extends Record<string, I>>(
  array: T[],
  toString: (i: T) => string
): Record<string, T[]> {
  return array.reduce((result, obj) => {
    // Use type assertion to ensure key exists
    const iStr = toString(obj);

    // Initialize group if it doesn't exist
    if (!result[iStr]) {
      result[iStr] = [];
    }

    // Add object to its group
    result[iStr].push(obj);

    return result;
  }, {} as Record<string, T[]>);
}
