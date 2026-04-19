import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#2C2C2C',
          color: '#F5F0E8',
          fontFamily: 'DM Sans, sans-serif',
          borderRadius: '12px',
        },
      }}
    />
  </StrictMode>
)