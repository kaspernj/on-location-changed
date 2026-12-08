// @ts-check

import {queryParamsKey} from "./query-param-selector.js"

/** @typedef {string[]} LiteralQueryParamNames */

/**
 * Selects query parameters keyed exactly the way the location spells them.
 *
 * A parsed query merges the spellings of one repeated parameter: `?photo_ids=99&photo_ids[]=1`
 * comes back as a single `photo_ids` array, so a call site that asked for `photo_ids[]` cannot
 * get its own key back. Selection by literal keys keeps the URL as the source of truth, which is
 * what a call site that reads bracketed keys needs.
 *
 * @param {string} search Query string to read, with or without its leading "?".
 * @param {LiteralQueryParamNames} names Keys to select, spelled the way the location spells them.
 * @returns {Record<string, unknown>} The selected parameters.
 */
const selectLiteralQueryParams = (search, names) => {
  const urlSearchParams = new URLSearchParams(String(search || "").replace(/^\?/, ""))

  /** @type {Record<string, unknown>} */
  const selected = {}

  for (const name of names) {
    if (urlSearchParams.has(name)) {
      selected[name] = urlSearchParams.getAll(name)
    }
  }

  return selected
}

/**
 * @param {string} search Query string to read, with or without its leading "?".
 * @param {LiteralQueryParamNames} names Keys to select.
 * @returns {string} Key of the selection, for change detection.
 */
const literalQueryParamsKey = (search, names) => queryParamsKey(selectLiteralQueryParams(search, names))

/**
 * The value `URLSearchParams.get()` would have returned for a selected parameter: the first value
 * of a repeated parameter, null when the location carries none.
 *
 * @param {unknown} value The selected value.
 * @returns {string | null}
 */
const paramValue = (value) => {
  const first = Array.isArray(value) ? value[0] : value

  return typeof first === "string" ? first : null
}

/**
 * The values `URLSearchParams.getAll()` would have returned for a selected parameter, in URL order.
 *
 * @param {unknown} value The selected value.
 * @returns {string[]}
 */
const paramValues = (value) => Array.isArray(value) ? value.map((entry) => String(entry)) : []

export {literalQueryParamsKey, paramValue, paramValues, selectLiteralQueryParams}
