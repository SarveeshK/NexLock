import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import Webcam from 'react-webcam';
import {
  Shield, Delete, Camera, RefreshCw, CheckCircle, AlertCircle,
  Grid3x3, Lock, Moon, Sun, ChevronLeft
} from 'lucide-react';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const spring = { type: 'spring', stiffness: 600, damping: 30 };

function StatusBanner({ status }) {
  if (!status) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={spring}
      className={`flex items-center gap-2 text-[13px] p-3 rounded-xl font-medium ${
        status.type === 'error'
          ? 'bg-apple-red-light text-apple-red dark:bg-apple-red/10 dark:text-apple-red'
          : 'bg-apple-green-light text-apple-green dark:bg-apple-green/10 dark:text-apple-green'
      }`}>
      {status.type === 'error'
        ? <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        : <CheckCircle className="w-3.5 h-3.5 shrink-0" />}
      {status.msg}
    </motion.div>
  );
}

// ── PIN Pad ──────────────────────────────────────────────────────────────────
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
        setStatus({ type: 'success', msg: 'PIN registered! You can now log in.' });
        setMode('login');
      } else {
        const res = await authApi.loginPin(username, pin);
        login(res.data.access_token, username);
        navigate('/dashboard');
      }
    } catch (e) {
      setStatus({ type: 'error', msg: e.response?.data?.msg || 'Authentication failed' });
    }
    setPin(''); setLoading(false);
  };

  return (
    <div className="space-y-4">
      {/* PIN dots */}
      <div className="flex justify-center gap-3 py-1">
        {Array.from({ length: MAX }).map((_, i) => (
          <motion.div key={i} layout
            animate={{ scale: pin.length > i ? 1.15 : 1 }}
            transition={spring}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${
              pin.length > i ? 'bg-apple-blue' : 'bg-apple-gray4 dark:bg-[#3A3A3C]'
            }`}
          />
        ))}
      </div>

      {/* Numpad */}
      <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
        {keys.map((k, i) => (
          <motion.button key={i} whileTap={{ scale: k ? 0.82 : 1 }} transition={spring}
            onClick={() => press(k)}
            className={`h-[60px] rounded-full text-[20px] font-medium transition-all duration-150 flex items-center justify-center ${
              k === ''
                ? ''
                : k === '⌫'
                ? 'text-apple-secondary dark:text-[#98989F] hover:bg-apple-gray5 dark:hover:bg-[#2C2C2E]'
                : 'bg-white dark:bg-[#2C2C2E] hover:bg-apple-gray5 dark:hover:bg-[#3A3A3C] text-apple-text dark:text-white shadow-apple-sm active:shadow-none'
            }`}>
            {k === '⌫' ? <Delete className="w-4.5 h-4.5" /> : k}
          </motion.button>
        ))}
      </div>

      <StatusBanner status={status} />

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={spring}
        onClick={submit} disabled={loading || pin.length < 4}
        className="btn-apple-primary w-full py-3 text-[15px]">
        {loading ? 'Verifying…' : mode === 'login' ? 'Unlock with PIN' : 'Register PIN'}
      </motion.button>

      <button
        onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setPin(''); setStatus(null); }}
        className="text-[13px] text-apple-blue font-medium w-full text-center hover:opacity-70 transition-opacity">
        {mode === 'login' ? 'New user? Register PIN' : 'Already registered? Log In'}
      </button>
    </div>
  );
}

// ── Pattern Lock ─────────────────────────────────────────────────────────────
const DOT_POSITIONS = [
  { x: 30, y: 30 }, { x: 90, y: 30 }, { x: 150, y: 30 },
  { x: 30, y: 90 }, { x: 90, y: 90 }, { x: 150, y: 90 },
  { x: 30, y: 150 }, { x: 90, y: 150 }, { x: 150, y: 150 },
];

function PatternLock({ username }) {
  const [selected, setSelected] = useState([]);
  const [drawing, setDrawing] = useState(false);
  const [mode, setMode] = useState('login');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentPos, setCurrentPos] = useState(null);
  const svgRef = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const getSvgPos = (e) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: ((clientX - rect.left) / rect.width) * 180, y: ((clientY - rect.top) / rect.height) * 180 };
  };

  const getNearestDot = (pos) => {
    if (!pos) return null;
    for (let i = 0; i < DOT_POSITIONS.length; i++) {
      const d = DOT_POSITIONS[i];
      if (Math.hypot(pos.x - d.x, pos.y - d.y) < 22) return i;
    }
    return null;
  };

  const handleStart = (e) => {
    e.preventDefault();
    const pos = getSvgPos(e);
    const dot = getNearestDot(pos);
    if (dot !== null) { setDrawing(true); setSelected([dot]); setCurrentPos(null); }
  };

  const handleMove = (e) => {
    e.preventDefault();
    if (!drawing) return;
    const pos = getSvgPos(e);
    setCurrentPos(pos);
    const dot = getNearestDot(pos);
    if (dot !== null && !selected.includes(dot)) setSelected(p => [...p, dot]);
  };

  const handleEnd = () => { setDrawing(false); setCurrentPos(null); };

  const reset = () => { setSelected([]); setDrawing(false); setCurrentPos(null); setStatus(null); };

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
    } catch (e) {
      setStatus({ type: 'error', msg: e.response?.data?.msg || 'Pattern mismatch' });
    }
    reset(); setLoading(false);
  };

  // Build polyline points from selected dots + current mouse pos
  const linePoints = selected.map(i => `${DOT_POSITIONS[i].x},${DOT_POSITIONS[i].y}`).join(' ');
  const currentLine = drawing && currentPos && selected.length > 0
    ? `${DOT_POSITIONS[selected[selected.length - 1]].x},${DOT_POSITIONS[selected[selected.length - 1]].y} ${currentPos.x},${currentPos.y}`
    : null;

  return (
    <div className="space-y-3">
      <p className="text-[13px] text-apple-secondary dark:text-[#98989F] text-center">
        {mode === 'register' ? 'Draw a new pattern (min 4 dots)' : 'Draw your unlock pattern'}
      </p>

      {/* SVG Pattern Grid */}
      <div className="flex justify-center">
        <svg
          ref={svgRef}
          viewBox="0 0 180 180"
          className="w-[180px] h-[180px] select-none touch-none cursor-pointer"
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
        >
          {/* Connecting lines between selected dots */}
          {selected.length > 1 && (
            <polyline
              points={linePoints}
              fill="none"
              stroke="#0071E3"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.6"
            />
          )}
          {/* Live line to cursor */}
          {currentLine && (
            <polyline
              points={currentLine}
              fill="none"
              stroke="#0071E3"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="4 3"
              opacity="0.4"
            />
          )}
          {/* Dots */}
          {DOT_POSITIONS.map((pos, i) => {
            const isSelected = selected.includes(i);
            const orderIndex = selected.indexOf(i);
            return (
              <g key={i}>
                {/* Outer ring when selected */}
                {isSelected && (
                  <circle cx={pos.x} cy={pos.y} r={16} fill="#0071E3" opacity="0.12" />
                )}
                <circle
                  cx={pos.x} cy={pos.y}
                  r={isSelected ? 10 : 7}
                  fill={isSelected ? '#0071E3' : 'none'}
                  stroke={isSelected ? '#0071E3' : '#C7C7CC'}
                  strokeWidth="2"
                  style={{ transition: 'all 0.15s ease' }}
                />
                {/* Order number on selected dot */}
                {isSelected && (
                  <text x={pos.x} y={pos.y + 4} textAnchor="middle"
                    fill="white" fontSize="9" fontWeight="700">
                    {orderIndex + 1}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between max-w-[180px] mx-auto">
        <span className="text-[12px] text-apple-tertiary dark:text-[#636366]">
          {selected.length > 0 ? `${selected.length} dot${selected.length > 1 ? 's' : ''} connected` : 'Tap & drag to draw'}
        </span>
        <button onClick={reset} className="text-apple-secondary hover:text-apple-text dark:hover:text-white transition-colors">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <StatusBanner status={status} />

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={spring}
        onClick={submit} disabled={loading || selected.length < 4}
        className="btn-apple-primary w-full py-3 text-[15px]">
        {loading ? 'Verifying…' : mode === 'login' ? 'Unlock with Pattern' : 'Register Pattern'}
      </motion.button>

      <button
        onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); reset(); }}
        className="text-[13px] text-apple-blue font-medium w-full text-center hover:opacity-70 transition-opacity">
        {mode === 'login' ? 'Register a new pattern' : 'Already have a pattern? Log In'}
      </button>
    </div>
  );
}

// ── Face Unlock ───────────────────────────────────────────────────────────────
function FaceUnlock({ username }) {
  const webcamRef = useRef(null);
  const [mode, setMode] = useState('login');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [captured, setCaptured] = useState(null);
  const [camReady, setCamReady] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const capture = useCallback(() => {
    const img = webcamRef.current?.getScreenshot();
    if (img) setCaptured(img);
  }, []);

  const submit = async () => {
    if (!captured) return setStatus({ type: 'error', msg: 'Capture a photo first' });
    setLoading(true); setStatus(null);
    try {
      if (mode === 'register') {
        await authApi.registerFace(username, captured);
        setStatus({ type: 'success', msg: 'Face registered! You can now unlock.' });
        setMode('login');
      } else {
        const res = await authApi.loginFace(username, captured);
        login(res.data.access_token, username); navigate('/dashboard');
      }
    } catch (e) {
      setStatus({ type: 'error', msg: e.response?.data?.msg || 'Face recognition failed' });
    }
    setCaptured(null); setLoading(false);
  };

  return (
    <div className="space-y-3">
      <p className="text-[13px] text-apple-secondary dark:text-[#98989F] text-center">
        {mode === 'register' ? 'Position your face and capture' : 'Look at the camera and capture'}
      </p>

      {/* Camera preview */}
      <div className="relative w-[220px] mx-auto rounded-[18px] overflow-hidden border-2 border-apple-separator dark:border-[#3A3A3C] shadow-apple bg-black">
        {captured ? (
          <img src={captured} alt="Captured" className="w-full" />
        ) : (
          <>
            <Webcam
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="w-full"
              videoConstraints={{ facingMode: 'user', width: 220, height: 165 }}
              onUserMedia={() => setCamReady(true)}
              onUserMediaError={() => setStatus({ type: 'error', msg: 'Camera access denied. Check browser permissions.' })}
            />
            {!camReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                <div className="text-center">
                  <Camera className="w-6 h-6 text-white/50 mx-auto mb-1.5" />
                  <p className="text-[11px] text-white/50">Starting camera…</p>
                </div>
              </div>
            )}
          </>
        )}
        {/* Face guide oval */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className={`w-20 h-28 border-2 rounded-full transition-colors duration-300 ${
            captured ? 'border-apple-green/70' : 'border-apple-blue/60'
          }`} />
        </div>
        {/* Corner scan lines */}
        {!captured && camReady && (
          <>
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-apple-blue/60 rounded-tl" />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-apple-blue/60 rounded-tr" />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-apple-blue/60 rounded-bl" />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-apple-blue/60 rounded-br" />
          </>
        )}
      </div>

      {/* Capture / Retake */}
      <div className="flex justify-center gap-2">
        {captured ? (
          <button onClick={() => setCaptured(null)} className="btn-apple-secondary text-[13px] py-2 px-4">
            <RefreshCw className="w-3.5 h-3.5" /> Retake
          </button>
        ) : (
          <motion.button whileTap={{ scale: 0.96 }} onClick={capture} disabled={!camReady}
            className="btn-apple-secondary text-[13px] py-2 px-4 disabled:opacity-40">
            <Camera className="w-3.5 h-3.5" /> Capture
          </motion.button>
        )}
      </div>

      <StatusBanner status={status} />

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={spring}
        onClick={submit} disabled={loading || !captured}
        className="btn-apple-primary w-full py-3 text-[15px]">
        {loading ? 'Verifying…' : mode === 'login' ? 'Unlock with Face' : 'Register Face'}
      </motion.button>

      <button
        onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setCaptured(null); setStatus(null); }}
        className="text-[13px] text-apple-blue font-medium w-full text-center hover:opacity-70 transition-opacity">
        {mode === 'login' ? 'Register face data' : 'Already registered? Log In'}
      </button>
    </div>
  );
}

// ── Auth Page ─────────────────────────────────────────────────────────────────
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
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <Link to="/" className="flex items-center gap-1 text-apple-blue font-medium text-[14px] hover:opacity-70 transition-opacity">
          <ChevronLeft className="w-4 h-4" /> Home
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-apple-blue rounded-[7px] flex items-center justify-center">
            <Shield className="w-3 h-3 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[14px] font-semibold text-apple-text dark:text-white tracking-[-0.3px]">NexLock</span>
        </div>
        <button onClick={toggle} className="btn-apple-ghost p-2">
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Center content */}
      <div className="flex-1 flex items-center justify-center px-4 py-2">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm">

          {!usernameSet ? (
            /* ── Step 1: Username ── */
            <div className="text-center space-y-5">
              <div>
                <div className="w-14 h-14 bg-apple-blue rounded-[18px] flex items-center justify-center shadow-apple-blue mx-auto mb-4">
                  <Lock className="w-7 h-7 text-white" strokeWidth={2} />
                </div>
                <h1 className="text-[26px] font-bold tracking-[-0.8px] text-apple-text dark:text-white">Welcome</h1>
                <p className="text-[14px] text-apple-secondary dark:text-[#98989F] mt-1">Enter your username to continue</p>
              </div>
              <div className="apple-card-lg p-4 space-y-3">
                <input
                  className="input-apple"
                  placeholder="Username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && username.trim() && setUsernameSet(true)}
                  autoFocus
                />
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={spring}
                  onClick={() => username.trim() && setUsernameSet(true)}
                  disabled={!username.trim()}
                  className="btn-apple-primary w-full py-3 text-[15px]">
                  Continue
                </motion.button>
              </div>
            </div>
          ) : (
            /* ── Step 2: Auth method ── */
            <div className="space-y-3">
              <div className="text-center">
                <div className="w-12 h-12 bg-apple-blue rounded-[16px] flex items-center justify-center shadow-apple-blue mx-auto mb-3">
                  <Lock className="w-6 h-6 text-white" strokeWidth={2} />
                </div>
                <h1 className="text-[20px] font-bold tracking-[-0.6px] text-apple-text dark:text-white">Authenticate</h1>
              </div>

              {/* User pill */}
              <div className="flex items-center justify-between bg-white dark:bg-[#1C1C1E] rounded-apple-md px-3.5 py-2.5 shadow-apple-sm">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 bg-apple-blue/10 dark:bg-apple-blue/20 rounded-full flex items-center justify-center">
                    <span className="text-[12px] font-bold text-apple-blue">{username[0]?.toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-apple-text dark:text-white tracking-[-0.2px]">{username}</div>
                    <div className="text-[10px] text-apple-secondary dark:text-[#636366]">NexLock Account</div>
                  </div>
                </div>
                <button
                  onClick={() => { setUsernameSet(false); setUsername(''); }}
                  className="text-[12px] text-apple-blue hover:opacity-70 transition-opacity font-medium">
                  Change
                </button>
              </div>

              {/* Tab switcher */}
              <div className="flex gap-1 p-1 bg-apple-gray5 dark:bg-[#2C2C2E] rounded-apple-md">
                {TABS.map(t => (
                  <button key={t.id} onClick={() => setTab(t.id)}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-[12px] font-semibold rounded-apple transition-all duration-200 ${
                      tab === t.id
                        ? 'bg-white dark:bg-[#3A3A3C] text-apple-text dark:text-white shadow-apple-sm'
                        : 'text-apple-secondary dark:text-[#636366] hover:text-apple-text dark:hover:text-white'
                    }`}>
                    <t.icon className="w-3 h-3" /> {t.label}
                  </button>
                ))}
              </div>

              {/* Tab panel */}
              <div className="apple-card-lg p-4">
                <AnimatePresence mode="wait">
                  <motion.div key={tab}
                    initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}>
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

      <p className="text-center text-[11px] text-apple-tertiary dark:text-[#636366] py-3">
        Secured by NexLock · JWT · bcrypt
      </p>
    </div>
  );
}
