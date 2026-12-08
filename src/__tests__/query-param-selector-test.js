// @ts-check

import {normalizeQueryParamSelector, selectQueryParams, selectedQueryParamsKey} from "../query-param-selector.js"
import {LocationStore} from "../location-store.js"

describe("query param selector", () => {
  it("keeps a nested filter key under the filter it was written under", () => {
    const selector = normalizeQueryParamSelector(["contacts_q"])
    const selected = selectQueryParams({contacts_q: {name_cont: "x"}, contacts_page: 2}, selector)

    expect(selected).toEqual({contacts_q: {name_cont: "x"}})
  })

  it("reports no change for a key the reader did not ask for", () => {
    const selector = normalizeQueryParamSelector(["contacts_q"])

    expect(
      selectedQueryParamsKey({contacts_q: {name_cont: "x"}, contacts_page: 1}, selector) ==
      selectedQueryParamsKey({contacts_q: {name_cont: "x"}, contacts_page: 2}, selector)
    ).toBe(true)

    expect(
      selectedQueryParamsKey({contacts_q: {name_cont: "x"}}, selector) ==
      selectedQueryParamsKey({contacts_q: {name_cont: "y"}}, selector)
    ).toBe(false)
  })
})

describe("location store", () => {
  it("notifies a listener only when the location it stores changes", () => {
    const store = new LocationStore({path: "/contacts", search: "?source=1", queryParams: {source: "1"}})
    let notifications = 0

    store.subscribe(() => {
      notifications += 1
    })

    store.setSnapshot({path: "/contacts", search: "?source=1", queryParams: {source: "1"}})
    expect(notifications).toEqual(0)

    store.setSnapshot({path: "/contacts", search: "?source=2", queryParams: {source: "2"}})
    expect(notifications).toEqual(1)
  })

  it("holds a silently replaced snapshot until the render that wrote it commits", () => {
    const store = new LocationStore({path: "/contacts", search: "?source=1", queryParams: {source: "1"}})
    let notifications = 0

    store.subscribe(() => {
      notifications += 1
    })

    store.replaceSnapshotSilently({path: "/basket", search: "?source=2", queryParams: {source: "2"}})
    expect(notifications).toEqual(0)

    store.flushPendingNotification()
    expect(notifications).toEqual(1)
    expect(store.search()).toEqual("?source=2")
  })
})
