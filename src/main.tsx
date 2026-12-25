import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { handleGoogleRedirect } from './lib/googleAuth';

handleGoogleRedirect();

const fallbackPlaceholder = '/images/image-placeholder.webp';

window.addEventListener(
  'error',
  (event) => {
    const image = event.target;
    if (
      image instanceof HTMLImageElement &&
      !image.src.endsWith(fallbackPlaceholder)
    ) {
      image.onerror = null;
      image.src = fallbackPlaceholder;
    }
  },
  true
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
