// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(
  document.getElementById('root')!
).render(
  <React.StrictMode>
    <div className="w-full min-h-screen overflow-x-hidden">
      <QueryClientProvider client={qc}>
        <BrowserRouter>
          <App />

          <Toaster
            position="top-right"
            containerStyle={{
              top: 16,
              right: 16,
              left: 16,
            }}
            toastOptions={{
              style: {
                background: '#16161f',
                color: '#f0eff8',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                fontSize: 13,
                fontFamily: 'DM Sans, sans-serif',
                maxWidth: '100%',
                wordBreak: 'break-word',
              },

              success: {
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#16161f',
                },
              },

              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#16161f',
                },
              },
            }}
          />
        </BrowserRouter>
      </QueryClientProvider>
    </div>
  </React.StrictMode>
);