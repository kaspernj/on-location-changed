// @ts-check

import qs from "qs"
import {LocationStore} from "./location-store.js"
import {parseQueryParams} from "./query-params-parse.js"

/** @typedef {(params: Record<string, unknown>) => void} QueryParamsWriter */
/** @typedef {(params: Record<string, unknown>) => unknown} QueryParamsMutator */
/** @typedef {(mutate: QueryParamsMutator) => void} QueryParamsMerger */

/**
 * Replaces the query of the stored location through the registered navigator.
 *
 * @param {LocationStore} store Store holding the committed location.
 * @param {Record<string, unknown>} params Query to write.
 * @returns {void}
 */
const writeQueryParams = (store, params) => {
  const navigate = store.getNavigator()

  if (!navigate) {
    throw new Error("No navigator registered on the location store")
  }

  navigate(`${store.path()}?${qs.stringify(params)}`)
}

/**
 * Merges into the query of the stored location, which is what a filter control needs: it adds or
 * drops one key in the query the page already carries, something a whole-query setter cannot do.
 * Returning `false` from the mutator cancels the write, so a control with nothing to change does
 * not navigate.
 *
 * @param {LocationStore} store Store holding the committed location.
 * @param {QueryParamsMutator} mutate Mutator handed the parameters of the committed location.
 * @returns {void}
 */
const mergeQueryParams = (store, mutate) => {
  const navigate = store.getNavigator()

  if (!navigate) {
    throw new Error("No navigator registered on the location store")
  }

  const params = parseQueryParams(store.search())

  if (mutate(params) === false) {
    return
  }

  navigate(`${store.path()}?${qs.stringify(params)}`)
}

export {mergeQueryParams, writeQueryParams}
