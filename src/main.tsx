import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './fonts.css';
import './styles.css';
import './v3.css';
import './palette.css';
import './showcase.css';
import './work.css';
import './stage.css';
import './polish.css';
import './scenery.css';
import './numbers.css';
import './dialog.css';
import './layout.css';
import './rail.css';
import './graph.css';
import './theme.css';
import './cv.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
