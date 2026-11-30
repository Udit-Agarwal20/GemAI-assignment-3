import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { store } from './store';
import { App } from './app/App';
import './styles/globals.css';

// Apply saved theme before first render
const savedTheme = localStorage.getItem('synapse-theme');
if (savedTheme === 'light') {
  document.documentElement.classList.add('light');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: 'synapse-toast',
            style: {
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.875rem',
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);

