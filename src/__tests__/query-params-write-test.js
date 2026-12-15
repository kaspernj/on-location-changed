// @ts-check

import qs from "qs"
import {LocationStore} from "../location-store.js"
import {parseQueryParams} from "../query-params-parse.js"
import {mergeQueryParams, writeQueryParams} from "../query-params-write.js"

/** @param {string} search */
const storeForSearch = (search) => {
  const store = new LocationStore({path: "/contacts", search, queryParams: parseQueryParams(search)})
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

  it("keeps a search group deeper than the qs default depth intact", () => {
    const search = "?orders_q%5Bg%5D%5Bgroup%5D%5Bc%5D%5Brule%5D%5Ba%5D%5B0s%5D%5Bname%5D=description" +
      "&orders_q%5Bg%5D%5Bgroup%5D%5Bc%5D%5Brule%5D%5Bv%5D%5B0s%5D%5Bvalue%5D=Train%20receipt" +
      "&orders_q%5Bg%5D%5Bgroup%5D%5Bc%5D%5Brule%5D%5Bp%5D=cont"
    const {navigations, store} = storeForSearch(search)

    mergeQueryParams(store, (params) => {
      params.orders_page = 1
    })

    const written = parseQueryParams(navigations[0].split("?")[1])
    const rule = written.orders_q.g.group.c.rule

    expect(rule.a["0s"].name).toEqual("description")
    expect(rule.v["0s"].value).toEqual("Train receipt")
    expect(rule.p).toEqual("cont")
    expect(written.orders_page).toEqual("1")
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
