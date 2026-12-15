// @ts-check

import {parseQueryParams} from "../query-params-parse.js"

describe("query params parse", () => {
  it("parses a search group deeper than the qs default depth", () => {
    const parsed = parseQueryParams("orders_q[g][group][c][rule][a][0s][name]=description")
    const rule = parsed.orders_q.g.group.c.rule

    expect(rule.a["0s"].name).toEqual("description")
  })

  it("reads a query string with or without its leading question mark", () => {
    expect(parseQueryParams("?source=1")).toEqual({source: "1"})
    expect(parseQueryParams("source=1")).toEqual({source: "1"})
    expect(parseQueryParams("")).toEqual({})
  })
})