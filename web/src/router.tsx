import { createBrowserRouter } from 'react-router'

import { AppLayout } from './layout/AppLayout.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { PlaceholderPage } from './pages/PlaceholderPage.tsx'

// One route per main screen. Placeholders get replaced phase by phase.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'accounts', element: <PlaceholderPage title="Accounts" phase="Phase 2" /> },
      { path: 'budget', element: <PlaceholderPage title="Budget" phase="Phase 3" /> },
      { path: 'debt', element: <PlaceholderPage title="Debt" phase="Phase 4" /> },
      { path: 'calendar', element: <PlaceholderPage title="Calendar" phase="Phase 5" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
