import '@mantine/core/styles.css'

import { MantineProvider, createTheme } from '@mantine/core'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { registerSW } from 'virtual:pwa-register'

import { router } from './router.tsx'

const theme = createTheme({
  primaryColor: 'blue',
  defaultRadius: 'md',
})

// Service worker: caches the app shell so the PWA opens offline,
// and updates itself in the background when a new build is deployed.
registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <RouterProvider router={router} />
    </MantineProvider>
  </StrictMode>,
)
