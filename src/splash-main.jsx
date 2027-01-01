// src/splash-main.jsx
// Entry point for Baladio Desktop Splash Screen (bundled as IIFE for file:// offline startup).
import React from 'react';
import ReactDOM from 'react-dom/client';
import './splash.css';
import SplashApp from './SplashApp.jsx';

ReactDOM.createRoot(document.getElementById('splash-root')).render(
  <React.StrictMode>
    <SplashApp />
  </React.StrictMode>
);
