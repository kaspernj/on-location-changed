// @ts-check

import qs from "qs"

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

  return qs.parse(globalThis.location.search.replace(/^\?/, "")) || {}
}

export {browserLocationSnapshot, browserPath, browserQueryParams}
