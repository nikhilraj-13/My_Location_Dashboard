import { useState, useEffect } from "react";

/** In-memory media store shared across screens within the same JS runtime. */

const _listeners = new Set();
const _items = [];

/**
 * Push a new captured media item (photo or video) into the store.
 * @param {{ type: 'photo'|'video', uri: string, width?: number, height?: number, capturedAt: string }} item
 */
export function addMedia(item) {
  _items.unshift(item);
  _listeners.forEach((fn) => fn([..._items]));
}

/**
 * React hook – returns the current list of media items and re-renders
 * whenever a new item is added by any screen.
 */
export function useMediaStore() {
  const [media, setMedia] = useState([..._items]);

  useEffect(() => {
    _listeners.add(setMedia);
    return () => _listeners.delete(setMedia);
  }, []);

  return media;
}
