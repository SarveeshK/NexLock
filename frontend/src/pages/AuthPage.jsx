import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import Webcam from 'react-webcam';
import { Shield, Delete, Camera, RefreshCw, CheckCircle, AlertCircle, Grid3x3, Lock, Moon, Sun, ChevronLeft } from 'lucide-react';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const spring = { type: 'spring', stiffness: 600, damping: 30 };

function StatusBanner({ status }) {
  if (!status) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}
      className={`flex items-center gap-2.5 text-[14px] p-3.5 rounded-apple-md font-medium ${
        status.type === 'error'
          ? 'bg-apple-red-light text-apple-red dark:bg-apple-red/10 dark:text-apple-red'
          : 'bg-apple-green-light text-apple-green dark:bg-apple-green/10 dark:text-apple-green'
      }`}>
      {status.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle className="w-4 h-4 shrink-0" />}
      {status.msg}
    </motion.div>
  );
}

// ── PIN Pad ──────────────────────────────────────
function PinPad({ username }) {
  const [pin, setPin] = useState('');
  const [mode, setMode] = useState('login');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const MAX = 6;
  const keys = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  const press = (k) => {
    if (k === '⌫') return setPin(p => p.slice(0, -1));
    if (k === '' || pin.length >= MAX) return;
    setPin(p => p + k);
  };

  const submit = async () => {
    if (pin.length < 4) return setStatus({ type: 'error', msg: 'PIN must be at least 4 digits' });
    setLoading(true); setStatus(null);
    try {
      if (mode === 'register') {
        await authApi.register({ username, pin });
        setStatus({ type: 'success', msg: 'Registered! You can now log in.' });
        setMode('login');
      } else {
        const res = await authApi.loginPin(username, pin);
        login(res.data.access_token, username); navigate('/dashboard');
      }
    } catch (e) { setStatus({ type: 'error', msg: e.response?.data?.msg || 'Authentication failed' }); }
    setPin(''); setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* PIN dots */}
      <div className="flex justify-center gap-4 py-2">
        {Array.from({ length: MAX }).map((_, i) => (
          <motion.div key={i} layout
            className={`w-3 h-3 rounded-full transition-all duration-200 ${
              pin.length > i ? 'bg-apple-blue scale-110' : 'bg-apple-gray4 dark:bg-[#3A3A3C]'
            }`}
          />
        ))}
      </div>

      {/* Numpad — Apple-style: large, circular */}
      <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto">
        {keys.map((k, i) => (
          <motion.button key={i} whileTap={{ scale: k ? 0.85 : 1 }} transition={spring}
            onClick={() => press(k)}
            className={`h-[72px] rounded-full text-[22px] font-medium transition-all duration-150 flex items-center justify-center ${
              k === ''
                ? ''
                : k === '⌫'
                ? 'text-apple-secondary dark:text-[#98989F] hover:bg-apple-gray5 dark:hover:bg-[#2C2C2E]'
                : 'bg-white dark:bg-[#2C2C2E] hover:bg-apple-gray5 dark:hover:bg-[#3A3A3C] text-apple-text dark:text-white shadow-apple-sm active:shadow-none tracking-[-0.5px]'
            }`}>
            {k === '⌫' ? <Delete className="w-5 h-5" /> : k}
          </motion.button>
        ))}
      </div>

      <StatusBanner status={status} />

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={spring}
        onClick={submit} disabled={loading || pin.length < 4}
        className="btn-apple-primary w-full py-3.5 text-[16px]">
        {loading ? 'Verifying…' : mode === 'login' ? 'Unlock with PIN' : 'Register PIN'}
      </motion.button>

      <button onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setPin(''); setStatus(null); }}
        className="text-[14px] text-apple-blue font-medium w-full text-center hover:opacity-70 transition-opacity">
        {mode === 'login' ? "New user? Register" : 'Already registered? Log In'}
      </button>
    </div>
  );
}

// ── Pattern Lock ─────────────────────────────────
function PatternLock({ username }) {
  const [selected, setSelected] = useState([]);
  const [drawing, setDrawing] = useState(false);
  const [mode, setMode] = useState('login');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const dots = Array.from({ length: 9 }, (_, i) => i);

  const handleEnter = (i) => { if (!drawing || selected.includes(i)) return; setSelected(p => [...p, i]); };
  const start = (i) => { setDrawing(true); setSelected([i]); };
  const reset = () => { setSelected([]); setDrawing(false); setStatus(null); };

  const submit = async () => {
    if (selected.length < 4) return setStatus({ type: 'error', msg: 'Connect at least 4 dots' });
    setLoading(true); setStatus(null);
    try {
      if (mode === 'register') {
        await authApi.register({ username, pattern: selected.join('-') });
        setStatus({ type: 'success', msg: 'Pattern registered!' }); setMode('login');
      } else {
        const res = await authApi.loginPattern(username, selected.join('-'));
        login(res.data.access_token, username); navigate('/dashboard');
      }
    } catch (e) { setStatus({ type: 'error', msg: e.response?.data?.msg || 'Pattern mismatch' }); }
    reset(); setLoading(false);
  };

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-apple-secondary dark:text-[#98989F] text-center">
        {mode === 'register' ? 'Draw a pattern (minimum 4 dots)' : 'Draw your unlock pattern'}
      </p>

      {/* 3×3 grid */}
      <div className="grid grid-cols-3 gap-8 w-[180px] mx-auto select-none"
        onMouseUp={() => setDrawing(false)} onTouchEnd={() => setDrawing(false)}>
        {dots.map(i => (
          <div key={i} className="flex items-center justify-center"
            onMouseDown={() => start(i)} onMouseEnter={() => handleEnter(i)} onTouchStart={() => start(i)}>
            <motion.div animate={{ scale: selected.includes(i) ? 1.35 : 1 }} transition={spring}
              className={`w-9 h-9 rounded-full border-[2.5px] cursor-pointer ${
                selected.includes(i)
                  ? 'bg-apple-blue border-apple-blue shadow-apple-blue/40 shadow-md'
                  : 'bg-transparent border-apple-gray3 dark:border-[#48484A] hover:border-apple-blue/50'
              }`} />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between w-[180px] mx-auto">
        <span className="text-[12px] text-apple-tertiary dark:text-[#636366]">
          {selected.length > 0 ? `${selected.length} dots connected` : 'Draw to start'}
        </span>
        <button onClick={reset} className="text-apple-secondary hover:text-apple-text dark:hover:text-white transition-colors">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <StatusBanner status={status} />
      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={spring}
        onClick={submit} disabled={loading || selected.length < 4}
        className="btn-apple-primary w-full py-3.5 text-[16px]">
        {loading ? 'Verifying…' : mode === 'login' ? 'Unlock with Pattern' : 'Register Pattern'}
      </motion.button>
      <button onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); reset(); }}
        className="text-[14px] text-apple-blue font-medium w-full text-center hover:opacity-70 transition-opacity">
        {mode === 'login' ? 'Register a new pattern' : 'Already have a pattern? Log In'}
      </button>
    </div>
  );
}

// ── Face Unlock ───────────────────────────────────
function FaceUnlock({ username }) {
  const webcamRef = useRef(null);
  const [mode, setMode] = useState('login');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [captured, setCaptured] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const capture = useCallback(() => { const img = webcamRef.current?.getScreenshot(); if (img) setCaptured(img); }, []);

  const submit = async () => {
    if (!captured) return setStatus({ type: 'error', msg: 'Capture a photo first' });
    setLoading(true); setStatus(null);
    try {
      if (mode === 'register') {
        await authApi.registerFace(username, captured);
        setStatus({ type: 'success', msg: 'Face registered! You can now unlock.' }); setMode('login');
      } else {
        const res = await authApi.loginFace(username, captured);
        login(res.data.access_token, username); navigate('/dashboard');
      }
    } catch (e) { setStatus({ type: 'error', msg: e.response?.data?.msg || 'Face recognition failed' }); }
    setCaptured(null); setLoading(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-[14px] text-apple-secondary dark:text-[#98989F] text-center">
        {mode === 'register' ? 'Position your face and capture' : 'Look at the camera and capture'}
      </p>
      <div className="relative w-[260px] mx-auto rounded-[20px] overflow-hidden border-2 border-apple-separator dark:border-[#3A3A3C] shadow-apple">
        {captured
          ? <img src={captured} alt="Captured" className="w-full" />
          : <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="w-full" videoConstraints={{ facingMode: 'user', width: 260, height: 200 }} />
        }
        {/* Face guide overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-28 h-36 border-2 border-apple-blue/60 rounded-full" />
        </div>
      </div>
      <div className="flex justify-center gap-3">
        {captured
          ? <button onClick={() => setCaptured(null)} className="btn-apple-secondary text-[14px] py-2 px-5"><RefreshCw className="w-4 h-4" /> Retake</button>
          : <motion.button whileTap={{ scale: 0.96 }} onClick={capture} className="btn-apple-secondary text-[14px] py-2 px-5"><Camera className="w-4 h-4" /> Capture</motion.button>
        }
      </div>
      <StatusBanner status={status} />
      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={spring}
        onClick={submit} disabled={loading || !captured}
        className="btn-apple-primary w-full py-3.5 text-[16px]">
        {loading ? 'Verifying…' : mode === 'login' ? 'Unlock with Face' : 'Register Face'}
      </motion.button>
      <button onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setCaptured(null); setStatus(null); }}
        className="text-[14px] text-apple-blue font-medium w-full text-center hover:opacity-70 transition-opacity">
        {mode === 'login' ? 'Register face data' : 'Already registered? Log In'}
      </button>
    </div>
  );
}

// ── Auth Page ─────────────────────────────────────
const TABS = [
  { id: 'pin', label: 'PIN', icon: Lock },
  { id: 'pattern', label: 'Pattern', icon: Grid3x3 },
  { id: 'face', label: 'Face ID', icon: Camera },
];

export default function AuthPage() {
  const [tab, setTab] = useState('pin');
  const [username, setUsername] = useState('');
  const [usernameSet, setUsernameSet] = useState(false);
  const { dark, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-black flex flex-col">

      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <Link to="/" className="flex items-center gap-1 text-apple-blue font-medium text-[15px] hover:opacity-70 transition-opacity">
          <ChevronLeft className="w-5 h-5" /> Home
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-apple-blue rounded-[7px] flex items-center justify-center">
            <Shield className="w-3 h-3 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[15px] font-semibold text-apple-text dark:text-white tracking-[-0.3px]">NexLock</span>
        </div>
        <button onClick={toggle} className="btn-apple-ghost p-2">{dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
      </div>

      {/* Center content */}
      <div className="flex-1 flex items-center justify-center p-5">
        <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm">

          {!usernameSet ? (
            <div className="text-center space-y-6">
              <div>
                <div className="w-16 h-16 bg-apple-blue rounded-[22px] flex items-center justify-center shadow-apple-blue mx-auto mb-5">
                  <Lock className="w-8 h-8 text-white" strokeWidth={2} />
                </div>
                <h1 className="text-[28px] font-bold tracking-[-0.8px] text-apple-text dark:text-white">Welcome</h1>
                <p className="text-[15px] text-apple-secondary dark:text-[#98989F] mt-1.5">Enter your username to continue</p>
              </div>
              <div className="apple-card-lg p-5 space-y-4">
                <input className="input-apple" placeholder="Username" value={username}
                  onChange={e => setUsername(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && username.trim() && setUsernameSet(true)} autoFocus />
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={spring}
                  onClick={() => username.trim() && setUsernameSet(true)}
                  disabled={!username.trim()} className="btn-apple-primary w-full py-3.5 text-[16px]">
                  Continue
                </motion.button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-apple-blue rounded-[22px] flex items-center justify-center shadow-apple-blue mx-auto mb-4">
                  <Lock className="w-8 h-8 text-white" strokeWidth={2} />
                </div>
                <h1 className="text-[22px] font-bold tracking-[-0.6px] text-apple-text dark:text-white">Authenticate</h1>
              </div>

              {/* User pill */}
              <div className="flex items-center justify-between bg-white dark:bg-[#1C1C1E] rounded-apple-md px-4 py-3 shadow-apple-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-apple-blue/10 dark:bg-apple-blue/20 rounded-full flex items-center justify-center">
                    <span className="text-[13px] font-bold text-apple-blue">{username[0]?.toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-apple-text dark:text-white tracking-[-0.2px]">{username}</div>
                    <div className="text-[11px] text-apple-secondary dark:text-[#636366]">NexLock Account</div>
                  </div>
                </div>
                <button onClick={() => { setUsernameSet(false); setUsername(''); }}
                  className="text-[13px] text-apple-blue hover:opacity-70 transition-opacity font-medium">
                  Change
                </button>
              </div>

              {/* Pill tab switcher */}
              <div className="flex gap-1 p-1 bg-apple-gray5 dark:bg-[#2C2C2E] rounded-apple-md">
                {TABS.map(t => (
                  <button key={t.id} onClick={() => setTab(t.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[13px] font-semibold rounded-apple transition-all duration-200 ${
                      tab === t.id
                        ? 'bg-white dark:bg-[#3A3A3C] text-apple-text dark:text-white shadow-apple-sm'
                        : 'text-apple-secondary dark:text-[#636366] hover:text-apple-text dark:hover:text-white'
                    }`}>
                    <t.icon className="w-3.5 h-3.5" /> {t.label}
                  </button>
                ))}
              </div>

              {/* Tab panel */}
              <div className="apple-card-lg p-6">
                <AnimatePresence mode="wait">
                  <motion.div key={tab}
                    initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}>
                    {tab === 'pin' && <PinPad username={username} />}
                    {tab === 'pattern' && <PatternLock username={username} />}
                    {tab === 'face' && <FaceUnlock username={username} />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <p className="text-center text-[12px] text-apple-tertiary dark:text-[#636366] py-5">
        Secured by NexLock · AES Encrypted · Locally Stored
      </p>
    </div>
  );
}
