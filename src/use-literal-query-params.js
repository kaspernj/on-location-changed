// @ts-check

import {useCallback, useContext, useMemo, useSyncExternalStore} from "react"
import {LocationStoreContext} from "./location-context.js"
import {literalQueryParamsKey, paramValue, paramValues, selectLiteralQueryParams} from "./literal-query-params.js"
import useStableValue from "./use-stable-value.js"

/**
 * Reads the query parameters a component actually uses, keyed exactly the way the location spells
 * them. The subscription is the store, not a router context, so the component re-renders only when
 * one of the names it asked for changes: a navigation that moves another key leaves it alone.
 *
 * @param {import("./literal-query-params.js").LiteralQueryParamNames} names Query keys to select.
 * @returns {Record<string, unknown>} The selected parameters.
 */
const useLiteralQueryParams = (names) => {
  const store = useContext(LocationStoreContext)
  const stableNames = useStableValue(names)

  const getSnapshot = useCallback(
    () => literalQueryParamsKey(store.search(), stableNames),
    [stableNames, store]
  )

  const selectedKey = useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot)

  return useMemo(
    () => selectLiteralQueryParams(store.search(), stableNames),
    [selectedKey, stableNames, store]
  )
}

export {paramValue, paramValues}

export default useLiteralQueryParams
