import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';

import App from './App';
import { ProveedorAutenticacion } from './context/ContextoAutenticacion';

import './index.css';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <HelmetProvider>
            <ProveedorAutenticacion>
                <App />
            </ProveedorAutenticacion>
        </HelmetProvider>
    </StrictMode>
);
