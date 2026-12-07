// @ts-check

import {useRef} from "react"

/**
 * Keeps one value for one contents, so a memoized component below a connector can bail out. A fresh
 * literal with equal contents is thrown away in favour of the value the component already has,
 * which is what lets a selector passed as an array literal on every render stay stable.
 *
 * @template T
 * @param {T} value Value of the current render.
 * @returns {T} The cached value.
 */
const useStableValue = (value) => {
  /** @type {import("react").MutableRefObject<{key: string, value: T} | null>} */
  const cache = useRef(null)
  const key = JSON.stringify(value)

  if (cache.current === null || cache.current.key !== key) {
    cache.current = {key, value}
  }

  return cache.current.value
}

export default useStableValue
