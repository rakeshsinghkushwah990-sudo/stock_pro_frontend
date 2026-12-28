// localStorage can be missing, full or hold old data, so never let it throw.
export function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The app still works, the change just won't survive a refresh.
  }
}
