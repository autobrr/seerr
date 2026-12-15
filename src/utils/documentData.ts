import type { User } from '@app/hooks/useUser';
import type { DocumentData } from '@server/interfaces/api/documentInterfaces';
import type { PublicSettingsResponse } from '@server/interfaces/api/settingsInterfaces';
import axios from 'axios';

/**
 * Data the server embeds in the HTML document: the public settings, the
 * signed in user, and the API response the requested page starts with.
 */
const documentData = window.__SEERR_DATA__ as DocumentData | undefined;

if (!documentData) {
  throw new Error('The HTML document was not served by the Seerr server');
}

export const initialSettings: PublicSettingsResponse = documentData.settings;

export const initialUser = documentData.user as User | undefined;

let embeddedPage = documentData.page;

/**
 * Route loader for the data a page needs before it renders. The first page
 * of a visit already has it from the document; after that it is requested
 * while the route is loading. A failed request resolves to undefined and
 * the page shows its own error.
 */
export const loadPageData = async <T>(url: string): Promise<T | undefined> => {
  const embedded = embeddedPage;
  embeddedPage = undefined;

  if (embedded?.url === url) {
    return embedded.data as T;
  }

  try {
    return (await axios.get<T>(url)).data;
  } catch {
    return undefined;
  }
};
