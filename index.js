/**
 * Recursively compares two arguments to determine deep equality.
 * * [Design Policy - Strict Mode]
 * 1. Strict Numeric Comparison: Uses Object.is only, treating 0 and -0 as different values.
 * 2. NaN Support: Handles Object.is(NaN, NaN) as true.
 * 3. Accuracy First: Recursively compares Map keys and Set elements (O(n²) complexity).
 * 4. Circular Reference Prevention: Implements Symmetrical Pair Caching using nested WeakMaps.
 * 5. Strict Type Checking: Verifies that prototypes of both objects are identical.
 */
function deepEqual(a, b, cache = new WeakMap()) {
  // 1. Primitive type and reference equality check (Strict: Object.is only)
  // Object.is considers NaN === NaN as true, and 0 === -0 as false.
  if (Object.is(a, b)) {
    return true;
  }

  // 2. Object type validation
  // If not handled by step 1, non-objects or null values are considered unequal.
  if (a === null || typeof a !== 'object' ||
      b === null || typeof b !== 'object') {
    return false;
  }

  // 3. Symmetrical Pair Caching (Circular reference prevention)
  // Checks if the (a, b) pair has already been visited.
  if (cache.has(a) && cache.get(a).has(b)) {
    return cache.get(a).get(b);
  }
  if (cache.has(b) && cache.get(b).has(a)) {
    return cache.get(b).get(a);
  }

  if (!cache.has(a)) cache.set(a, new WeakMap());
  cache.get(a).set(b, true);

  const fail = () => {
    cache.get(a).set(b, false);
    return false;
  };

  // 4. Prototype comparison
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
    return fail();
  }

  // 5. Special object handling (Date, RegExp)
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime() ? true : fail();
  }
  if (a instanceof RegExp && b instanceof RegExp) {
    return a.toString() === b.toString() ? true : fail();
  }

  // 6. Map comparison (Recursive comparison of Keys/Values)
  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) return fail();
    for (let [keyA, valA] of a) {
      let found = false;
      for (let [keyB, valB] of b) {
        if (deepEqual(keyA, keyB, cache) && deepEqual(valA, valB, cache)) {
          found = true;
          break;
        }
      }
      if (!found) return fail();
    }
    return true;
  }

  // 7. Set comparison (Recursive comparison of elements)
  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) return fail();
    const arrayB = Array.from(b);
    for (let itemA of a) {
      let found = false;
      for (let i = 0; i < arrayB.length; i++) {
        if (deepEqual(itemA, arrayB[i], cache)) {
          found = true;
          arrayB.splice(i, 1);
          break;
        }
      }
      if (!found) return fail();
    }
    return true;
  }

  // 8. Extract property keys (Including Symbols and non-enumerable properties)
  const keysA = Reflect.ownKeys(a);
  const keysB = Reflect.ownKeys(b);

  if (keysA.length !== keysB.length) {
    return fail();
  }

  // 9. Iterate through all keys and compare recursively
  for (let key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) {
      return fail();
    }
    if (!deepEqual(a[key], b[key], cache)) {
      return fail();
    }
  }

  return true;
}

/**
 * Universal Module Definition (UMD) export
 */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = deepEqual;
}
if (typeof window !== 'undefined') {
  window.deepEqual = deepEqual;
}
