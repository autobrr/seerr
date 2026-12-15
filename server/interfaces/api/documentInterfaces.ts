import type { PublicSettingsResponse } from '@server/interfaces/api/settingsInterfaces';

/** Data the server embeds in the HTML document for the first render. */
export interface DocumentData {
  settings: PublicSettingsResponse;
  /** The signed in user, as returned by `/api/v1/auth/me`. */
  user?: unknown;
  /** Response of the API request the page would otherwise make on load. */
  page?: { url: string; data: unknown };
}
