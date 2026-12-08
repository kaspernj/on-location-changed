// @ts-check

import qs from "qs"
import {browserLocationSnapshot} from "./browser-location.js"
import {queryParamsKey} from "./query-param-selector.js"

/** @typedef {{path: string, search: string, queryParams: Record<string, unknown>}} LocationSnapshot */
/** @typedef {(href: string) => void} LocationNavigator */

/** Stores location state for hooks without forcing context-wide rerenders. */
class LocationStore {
  /** @param {Partial<LocationSnapshot>} [snapshot] */
  constructor(snapshot = browserLocationSnapshot()) {
    this.snapshot = normalizeSnapshot(snapshot)
    this.pendingNotification = false
    /** @type {Set<() => void>} */
    this.listeners = new Set()
    /** @type {LocationNavigator | null} */
    this.navigator = null
    this.subscribe = this.subscribe.bind(this)
  }

  /** @returns {LocationSnapshot} */
  getSnapshot = () => this.snapshot

  /** @returns {string} */
  path = () => this.snapshot.path

  /**
   * The query string of the stored location, spelled the way the location spells it. A selector
   * that needs the exact keys of the URL reads this instead of the parsed query params.
   *
   * @returns {string}
   */
  search = () => this.snapshot.search

  /** @returns {Record<string, unknown>} */
  queryParams = () => this.snapshot.queryParams

  /**
   * Registers how the store asks the router to move. Only a committed render should call it, so
   * a write handler never navigates to a location a discarded render only guessed at.
   *
   * @param {LocationNavigator | null} navigator
   * @returns {void}
   */
  setNavigator(navigator) {
    this.navigator = navigator || null
  }

  /** @returns {LocationNavigator | null} */
  getNavigator = () => this.navigator

  /** @param {() => void} listener */
  subscribe(listener) {
    this.listeners.add(listener)

    return () => {
      this.listeners.delete(listener)
    }
  }

  /** @param {Partial<LocationSnapshot>} snapshot */
  setSnapshot(snapshot) {
    const nextSnapshot = normalizeSnapshot(snapshot)

    if (!sameSnapshot(this.snapshot, nextSnapshot)) {
      this.snapshot = nextSnapshot
      this.notify()
    }
  }

  /** @param {Partial<LocationSnapshot>} snapshot */
  replaceSnapshotSilently(snapshot) {
    const nextSnapshot = normalizeSnapshot(snapshot)

    if (!sameSnapshot(this.snapshot, nextSnapshot)) {
      this.snapshot = nextSnapshot
      this.pendingNotification = true
    }
  }

  flushPendingNotification = () => {
    if (this.pendingNotification) {
      this.pendingNotification = false
      this.notify()
    }
  }

  notify() {
    for (const listener of [...this.listeners]) {
      try {
        listener()
      } catch (error) {
        setTimeout(() => { throw error }, 0)
      }
    }
  }
}

/** @param {Partial<LocationSnapshot>} snapshot */
const normalizeSnapshot = (snapshot) => {
  const queryParams = snapshot.queryParams || {}

  return {
    path: snapshot.path || "/",
    search: snapshot.search || qs.stringify(queryParams),
    queryParams
  }
}

/**
 * @param {LocationSnapshot} firstSnapshot
 * @param {LocationSnapshot} secondSnapshot
 */
const sameSnapshot = (firstSnapshot, secondSnapshot) => (
  firstSnapshot.path == secondSnapshot.path &&
  firstSnapshot.search == secondSnapshot.search &&
  queryParamsKey(firstSnapshot.queryParams) == queryParamsKey(secondSnapshot.queryParams)
)

const defaultLocationStore = new LocationStore()

export {LocationStore, defaultLocationStore}
