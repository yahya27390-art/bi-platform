import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { transition as _d3Transition } from 'd3';
import App from './App';

// Retain d3-transition's selection.prototype.transition side-effect in Rollup production builds
if (typeof window !== 'undefined') {
  window.__d3TransitionKeep = _d3Transition;
}
import { BIAuthProvider } from './auth/BIAuthContext';
import { BIPeriodProvider } from './context/BIPeriodContext';
import BIErrorBoundary from './components/common/BIErrorBoundary';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BIErrorBoundary>
      <HashRouter>
        <BIAuthProvider>
          <BIPeriodProvider>
            <App />
          </BIPeriodProvider>
        </BIAuthProvider>
      </HashRouter>
    </BIErrorBoundary>
  </React.StrictMode>
);
