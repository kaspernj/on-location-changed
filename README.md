# Installation

This package intentionally does not expose a root entrypoint. Import the
specific helper you need from `on-location-changed/build/*` so bundlers do not
pull unrelated React, Expo Router, browser-history, or query-param helpers into
the consumer bundle.

```js
import {callbacksHandler} from "on-location-changed/build/callbacks-handler"

callbacksHandler.connectReactRouterHistory(history)
```

# Usage

```jsx
import WithCustomPath from "on-location-changed/build/with-custom-path"
```

```jsx
<WithCustomPath path={somePath}>
  <App />
</WithCustomPath>
```

```jsx
<WithLocationPath>
  <App />
</WithLocationPath>
```

```jsx
import WithExpoLocationPath from "on-location-changed/build/with-expo-location-path"
```

```jsx
<WithExpoLocationPath>
  <App />
</WithExpoLocationPath>
```

```jsx
import usePath from "on-location-changed/build/use-path"
```

```jsx
const path = usePath()
```

```jsx
import useSelectedQueryParams from "on-location-changed/build/use-selected-query-params"
```

```jsx
const params = useSelectedQueryParams(["project_ids", {q: ["name_cont", "state_in"]}])
```

```jsx
import useLocationPath from "on-location-changed/build/use-location-path"
```

```jsx
const path = useLocationPath()
```

```jsx
import currentLocationPath from "on-location-changed/build/current-location-path"
import currentQueryParams from "on-location-changed/build/current-query-params"
import useCurrentQueryParams from "on-location-changed/build/use-current-query-params"
```

```jsx
const path = currentLocationPath()
const params = currentQueryParams()
const readCurrentQueryParams = useCurrentQueryParams()
```

```jsx
import onSelectedQueryParamsChanged from "on-location-changed/build/on-selected-query-params-changed"
```

```jsx
const subscription = onSelectedQueryParamsChanged("project_ids", (params) => {
  console.log(params)
})

subscription.disconnect()
```

```jsx
import {locationPathWithQueryParams, pushQueryParamUpdates} from "on-location-changed/build/query-param-updates"
```

```jsx
const path = locationPathWithQueryParams("/timelogs", {project_ids: ["1", "2"]})

pushQueryParamUpdates(router, readCurrentQueryParams(), "/timelogs", {
  project_ids: ["3"]
})
```

# Reading and writing a query through a router

`WithCustomPath` is the connector: it holds the location in the store and hands the store to
everything below it. Feed it from the router and only the connector subscribes to the router - a
component below it re-renders when its own selection moves, not on every navigation.

```jsx
import WithCustomPath from "on-location-changed/build/with-custom-path"
import {useLocation, useNavigate} from "react-router-dom"
import Params from "shared/params"

function RouterLocationConnector({children}) {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <WithCustomPath
      navigate={navigate}
      path={location.pathname}
      queryParams={Params.parse(location.search)}
      search={location.search}
    >
      {children}
    </WithCustomPath>
  )
}
```

`useSelectedQueryParams` reads nested filter keys the way they are written (`contacts_q[name_cont]`
comes back under `contacts_q`). `useLiteralQueryParams` reads the keys exactly the way the URL
spells them, which a parsed query cannot do: `?photo_ids=99&photo_ids[]=1` is one merged array to a
parser, while `photo_ids[]` and `photo_ids` are two different keys to the reader that asked for them.

```jsx
import useLiteralQueryParams, {paramValue, paramValues} from "on-location-changed/build/use-literal-query-params"
```

```jsx
const params = useLiteralQueryParams(["photo_ids[]", "returnUrl"])

const photoIds = paramValues(params["photo_ids[]"])
const returnUrl = paramValue(params.returnUrl) || "/"
```

Writing does not subscribe the render below it: both helpers return one callback that keeps its
identity, so it can be handed to a memoized component as a prop. The merger adds or drops one key in
the query the page already carries, and returning `false` from its mutator cancels the write.

```jsx
import useQueryParamsWriter from "on-location-changed/build/use-query-params-writer"
import useQueryParamsMerger from "on-location-changed/build/use-query-params-merger"
```

```jsx
const setQueryParams = useQueryParamsWriter()
const mergeParams = useQueryParamsMerger()

setQueryParams({orders_q: {requires_manual_action_true: true}})

mergeParams((params) => {
  if (!params.contacts_q) {
    return false
  }

  params.contacts_page = 1
  params.contacts_q.name_cont = "searched for this"
})
```
