import { router } from '@app/router';
import { getBaseUrl } from '@app/utils/baseUrl';
import { RouterProvider } from '@tanstack/react-router';
import axios from 'axios';
import { createRoot } from 'react-dom/client';

const baseUrl = getBaseUrl();
if (baseUrl) {
  axios.defaults.baseURL = baseUrl;
}

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(<RouterProvider router={router} />);
}
