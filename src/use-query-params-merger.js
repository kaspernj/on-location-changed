// @ts-check

import {useCallback, useContext} from "react"
import {LocationStoreContext} from "./location-context.js"
import {mergeQueryParams} from "./query-params-write.js"

/**
 * The merge a filter control needs: it adds or drops one key in the query the store already
 * carries. The mutator is handed the parameters of the location that was committed, never of a
 * render that was discarded, and returning `false` cancels the write.
 *
 * Like every read of the location this belongs to a connector, and the callback keeps its identity
 * so it can cross a memo as a prop: merging on write is no reason to subscribe the render below it.
 *
 * @returns {import("./query-params-write.js").QueryParamsMerger} A merger for the stored location.
 */
const useQueryParamsMerger = () => {
  const store = useContext(LocationStoreContext)

  return useCallback((mutate) => mergeQueryParams(store, mutate), [store])
}

export default useQueryParamsMerger
