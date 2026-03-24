const KEY = "accessToken";

/** Returns the token from whichever storage it was saved in. */
export const getToken = (): string | null =>
  localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);

/**
 * Saves the token.
 * @param remember true  → localStorage  (survives tab/browser close)
 *                 false → sessionStorage (cleared on tab/browser close)
 */
export const setToken = (token: string, remember: boolean): void => {
  if (remember) {
    localStorage.setItem(KEY, token);
  } else {
    sessionStorage.setItem(KEY, token);
  }
};

/** Removes the token from both storages. */
export const removeToken = (): void => {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
};
