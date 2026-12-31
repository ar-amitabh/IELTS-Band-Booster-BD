import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Cloud, CheckCircle2, Lock, X } from 'lucide-react';

interface GoogleSignInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleSignInModal: React.FC<GoogleSignInModalProps> = ({ isOpen, onClose }) => {
  const { signInWithGoogle, loading } = useAuth();

  if (!isOpen) return null;

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      onClose();
    } catch {
      // handled in context
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 animate-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-6 text-slate-900 dark:text-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-xl bg-teal-700 flex items-center justify-center text-white shadow-md shadow-indigo-600/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold font-serif text-slate-900 dark:text-white">
            Sign In to <span className="text-indigo-600 dark:text-indigo-400">IELTS Band Booster</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            Optional cloud backup, powered by Firebase.
          </p>
        </div>

        {/* Benefits list */}
        <div className="p-4 bg-slate-100/70 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 rounded-xl space-y-2.5 text-xs">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-slate-700 dark:text-slate-300">
              <strong>Zero Data Loss:</strong> Your study roadmap and streak flame are preserved even if browser history or cookies are cleared.
            </span>
          </div>

          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-slate-700 dark:text-slate-300">
              <strong>Weakness Telemetry Saved:</strong> Error patterns tracked from your writing & listening drills remain intact across devices.
            </span>
          </div>

          <div className="flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <span className="text-slate-700 dark:text-slate-300">
              <strong>Private & Secure:</strong> Zero third-party sharing. Your essays and test metrics are stored strictly in your private cloud document.
            </span>
          </div>
        </div>

        {/* Cloud Notice */}
        <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-800/60 rounded-lg text-2xs text-indigo-950 dark:text-indigo-200 flex items-start gap-2">
          <Cloud className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <span>
            Sign-in connects to the Firebase project configured by whoever runs this copy of IELTS Band Booster. Everything also works without signing in; your data then stays in this browser.
          </span>
        </div>

        {/* Action Button */}
        <button
          onClick={handleSignIn}
          disabled={loading}
          className="w-full py-3 px-4 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white font-semibold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>Continue with Google Sign-In</span>
        </button>
      </div>
    </div>
  );
};
