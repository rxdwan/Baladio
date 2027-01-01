// src/widget-main.jsx
// Entry point for Baladio Desktop Floating Widget
import React from 'react';
import ReactDOM from 'react-dom/client';
import WidgetApp from './WidgetApp.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <WidgetApp />
  </React.StrictMode>
);
