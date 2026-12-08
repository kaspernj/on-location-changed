// @ts-check

import qs from "qs"
import {LocationStore} from "../location-store.js"
import {mergeQueryParams, writeQueryParams} from "../query-params-write.js"

/** @param {string} search */
const storeForSearch = (search) => {
  const store = new LocationStore({path: "/contacts", search, queryParams: qs.parse(search.replace(/^\?/, ""))})
  /** @type {string[]} */
  const navigations = []

  store.setNavigator((href) => navigations.push(href))

  return {navigations, store}
}

describe("query params write", () => {
  it("replaces the query on the path of the stored location", () => {
    const {navigations, store} = storeForSearch("?source=1")

    writeQueryParams(store, {orders_q: {requires_manual_action_true: true}})

    expect(navigations).toEqual(["/contacts?orders_q%5Brequires_manual_action_true%5D=true"])
  })

  it("merges into the query the page already carries", () => {
    const {navigations, store} = storeForSearch("?source=1&contacts_q[name_cont]=x")

    mergeQueryParams(store, (params) => {
      params.contacts_page = 1
      params.contacts_q.name_cont = "y"
    })

    const written = qs.parse(navigations[0].split("?")[1])

    expect(written.source).toEqual("1")
    expect(written.contacts_page).toEqual("1")
    expect(written.contacts_q.name_cont).toEqual("y")
    expect(navigations[0].split("?")[0]).toEqual("/contacts")
  })

  it("does not navigate when the mutator returns false", () => {
    const {navigations, store} = storeForSearch("?source=1")

    mergeQueryParams(store, (params) => {
      if (!params.contacts_q) {
        return false
      }

      delete params.contacts_q
    })

    expect(navigations).toEqual([])
  })

  it("reads the location the store holds, not the address bar", () => {
    const {navigations, store} = storeForSearch("?source=1")

    store.setSnapshot({path: "/orders", search: "?source=2", queryParams: {source: "2"}})

    mergeQueryParams(store, (params) => {
      params.orders_page = 3
    })

    expect(navigations).toEqual(["/orders?source=2&orders_page=3"])
  })

  it("derives the query string from the parameters when the caller only has those", () => {
    const store = new LocationStore({path: "/contacts", queryParams: {contacts_q: {name_cont: "x"}}})

    expect(store.search()).toEqual("contacts_q%5Bname_cont%5D=x")
  })
})
