
import { createRoot } from 'react-dom/client';

import App from './App';
import { AuthProvider } from './contexts/AuthContext';

import './styles/styles.css';
import './styles/iton-theme.css';
import 'react-datepicker/dist/react-datepicker.css';
import './styles/attendance.css';

import './styles/justification.css';

import './styles/justification-review.css';

import './styles/report.css';

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
