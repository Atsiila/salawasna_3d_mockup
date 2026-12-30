import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { SalawasnaStoreProvider } from './context/SalawasnaStore';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SalawasnaStoreProvider>
      <App />
    </SalawasnaStoreProvider>
  </StrictMode>
);
