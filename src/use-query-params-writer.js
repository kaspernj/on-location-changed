// @ts-check

import {useCallback, useContext} from "react"
import {LocationStoreContext} from "./location-context.js"
import {writeQueryParams} from "./query-params-write.js"

/**
 * Writes parameters onto the location of the store through its navigator.
 *
 * The callback keeps its identity, so it can be handed to a memoized component as a prop: writing a
 * filter is a moment, not a reason to subscribe the render below it to the query.
 *
 * @returns {import("./query-params-write.js").QueryParamsWriter} A setter that replaces the query.
 */
const useQueryParamsWriter = () => {
  const store = useContext(LocationStoreContext)

  return useCallback((params) => writeQueryParams(store, params), [store])
}

export default useQueryParamsWriter
