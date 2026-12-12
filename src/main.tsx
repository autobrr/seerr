import { router } from '@app/router';
import { RouterProvider } from '@tanstack/react-router';
import { createRoot } from 'react-dom/client';

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(<RouterProvider router={router} />);
}
