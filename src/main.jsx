import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
/* Original design system — same order the design screens load it. */
import './styles/tokens.css';
import './styles/components.css';
import './styles/base.css';
import './styles/app.css';
import './styles/connected.css';

/* No StrictMode: the functional layer binds DOM handlers per screen;
   StrictMode's dev double-effect would bind them twice and menus/toggles
   would fire twice (open then instantly close). */
createRoot(document.getElementById('root')).render(<App />);
