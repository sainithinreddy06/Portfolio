import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

try {
  // Remove credentials left behind by older builds.
  sessionStorage.removeItem('sai_nithin_admin_auth');
  sessionStorage.removeItem('sai_nithin_admin_token');
  localStorage.removeItem('sai_nithin_admin_token');
} catch { /* Browser storage may be disabled. */ }

createRoot(document.getElementById('root')!).render(<App />);
