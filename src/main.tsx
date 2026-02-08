import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import { ThemeProvider } from './contexts/ThemeContext'
import { DevProvider } from './contexts/DevContext'
import { DevPanel } from './components/dev'
import App from './App.tsx'

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConvexProvider client={convex}>
      <ThemeProvider>
        <DevProvider>
          <App />
          <DevPanel />
        </DevProvider>
      </ThemeProvider>
    </ConvexProvider>
  </StrictMode>,
)
