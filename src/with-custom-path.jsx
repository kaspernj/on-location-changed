import React, {memo, useEffect, useMemo, useRef} from "react"
import {LocationContext, LocationStoreContext, QueryParamsContext} from "./location-context"
import {LocationStore} from "./location-store.js"
import {queryParamsKey} from "./query-param-selector.js"

const withCustomPath = memo(({children, navigate, path, queryParams, search, ...restProps}) => {
  const restPropsKeys = Object.keys(restProps)

  if (restPropsKeys.length > 0) {
    throw new Error(`Unhandled props given: ${restPropsKeys.join(", ")}`)
  }

  const typedPath = path || "/"
  const typedSearch = search || ""
  const typedQueryParams = queryParams || {}
  const publishedSnapshotKeyRef = useRef("")
  const snapshotKey = `${typedPath}\n${typedSearch}\n${queryParamsKey(typedQueryParams)}`
  const locationStore = useMemo(() => new LocationStore(), [])

  // The snapshot is written silently here so the children of this connector read the location they
  // are rendering for on their first render; the notification only goes out once this render commits.
  locationStore.replaceSnapshotSilently({
    path: typedPath,
    search: typedSearch,
    queryParams: typedQueryParams
  })

  useEffect(() => {
    locationStore.setNavigator(navigate || null)

    if (publishedSnapshotKeyRef.current === snapshotKey) return

    publishedSnapshotKeyRef.current = snapshotKey
    queueMicrotask(() => {
      if (publishedSnapshotKeyRef.current === snapshotKey) {
        locationStore.flushPendingNotification()
      }
    })
  }, [locationStore, navigate, snapshotKey])

  return (
    <LocationStoreContext.Provider value={locationStore}>
      <LocationContext.Provider value={typedPath}>
        <QueryParamsContext.Provider value={typedQueryParams}>
          {children}
        </QueryParamsContext.Provider>
      </LocationContext.Provider>
    </LocationStoreContext.Provider>
  )
})

export {LocationContext}
export default withCustomPath
