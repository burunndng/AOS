
import React from 'react';
import ReactDOM from 'react-dom/client';
// FIX: Add the '.tsx' extension to the App import to resolve the module resolution error.
import App from './App.tsx';
import { LanguageProvider } from './lib/LanguageContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </React.StrictMode>
);