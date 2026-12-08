// @ts-check

import {literalQueryParamsKey, paramValue, paramValues, selectLiteralQueryParams} from "../literal-query-params.js"

describe("literal query params", () => {
  it("keeps the keys the way the location spells them", () => {
    const search = "?photo_ids=99&photo_ids[]=1&photo_ids[2]=2"
    const selected = selectLiteralQueryParams(search, ["photo_ids[]", "photo_ids"])

    expect(paramValues(selected["photo_ids[]"])).toEqual(["1"])
    expect(paramValues(selected["photo_ids"])).toEqual(["99"])
    expect(paramValue(selected["photo_ids"])).toEqual("99")
  })

  it("does not report a change for a key the reader did not ask for", () => {
    const names = ["photo_ids[]"]

    expect(
      literalQueryParamsKey("?photo_ids[]=1&source=1", names) ==
      literalQueryParamsKey("?photo_ids[]=1&source=2", names)
    ).toBe(true)

    expect(
      literalQueryParamsKey("?photo_ids[]=1&source=1", names) ==
      literalQueryParamsKey("?photo_ids[]=2&source=1", names)
    ).toBe(false)
  })

  it("returns nothing for a key the location does not carry", () => {
    const selected = selectLiteralQueryParams("?source=1", ["photo_ids[]"])

    expect(Object.keys(selected)).toEqual([])
    expect(paramValue(selected["photo_ids[]"])).toBeNull()
    expect(paramValues(selected["photo_ids[]"])).toEqual([])
  })
})
