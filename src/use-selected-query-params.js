// @ts-check

import {useCallback, useContext, useMemo, useSyncExternalStore} from "react"
import {LocationStoreContext} from "./location-context.js"
import {normalizeQueryParamSelector, selectQueryParams, selectedQueryParamsKey} from "./query-param-selector.js"
import useStableValue from "./use-stable-value.js"

/**
 * Reads the query parameters a selector names, through the store instead of a router context, so
 * the component re-renders only when its own selection moves. The selector is cached by contents:
 * a call site that passes a fresh literal on every render still gets the same subscription.
 *
 * @param {import("./query-param-selector.js").QueryParamSelector} selector
 * @returns {Record<string, unknown>}
 */
const useSelectedQueryParams = (selector) => {
  const store = useContext(LocationStoreContext)
  const stableSelector = useStableValue(selector)
  const normalizedSelector = useMemo(() => normalizeQueryParamSelector(stableSelector), [stableSelector])

  const getSnapshot = useCallback(
    () => selectedQueryParamsKey(store.queryParams(), normalizedSelector),
    [normalizedSelector, store]
  )

  const selectedKey = useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot)

  return useMemo(
    () => selectQueryParams(store.queryParams(), normalizedSelector),
    [normalizedSelector, selectedKey, store]
  )
}

export default useSelectedQueryParams
