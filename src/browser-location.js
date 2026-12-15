// @ts-check

import {parseQueryParams} from "./query-params-parse.js"

/** @returns {{path: string, search: string, queryParams: Record<string, unknown>}} */
const browserLocationSnapshot = () => ({
  path: browserPath(),
  search: browserSearch(),
  queryParams: browserQueryParams()
})

/** @returns {string} */
const browserSearch = () => {
  if (!globalThis.location) {
    return ""
  }

  return globalThis.location.search
}

/** @returns {string} */
const browserPath = () => {
  if (!globalThis.location) {
    return "/"
  }

  return globalThis.location.pathname
}

/** @returns {Record<string, unknown>} */
const browserQueryParams = () => {
  if (!globalThis.location) {
    return {}
  }

  return parseQueryParams(globalThis.location.search)
}

export {browserLocationSnapshot, browserPath, browserQueryParams}
