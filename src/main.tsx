import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { TaskStateProvider } from './context/TaskStateContext';
import { WeaknessTrackerProvider } from './context/WeaknessTrackerContext';
import { finishSignIn } from './lib/studentKey';

// Back from an OpenRouter sign-in: read the one-time code before anything is drawn.
const openWriting = finishSignIn();

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <AuthProvider>
      <TaskStateProvider>
        <WeaknessTrackerProvider>
          <App openWriting={openWriting} />
        </WeaknessTrackerProvider>
      </TaskStateProvider>
    </AuthProvider>
  </ThemeProvider>
);
