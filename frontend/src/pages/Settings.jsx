import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Webcam from 'react-webcam';
import { Shield, ChevronLeft, Key, Grid3x3, Camera, CheckCircle, AlertCircle, Save, RefreshCw, Moon, Sun } from 'lucide-react';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const spring = { type: 'spring', stiffness: 400, damping: 28 };

function StatusBanner({ status }) {
  if (!status) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={spring}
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

function SettingsSection({ icon: Icon, title, color = 'blue', children }) {
  const colorMap = {
    blue: 'bg-apple-blue text-white',
    green: 'bg-apple-green text-white',
    orange: 'bg-apple-orange text-white',
  };
  return (
    <div className="apple-card-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-apple-separator/60 dark:border-white/5 flex items-center gap-3">
        <div className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${colorMap[color]}`}>
          <Icon className="w-4.5 h-4.5" strokeWidth={2.5} />
        </div>
        <h2 className="text-[17px] font-semibold tracking-[-0.3px] text-apple-text dark:text-white">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function ChangePIN({ username }) {
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const submit = async () => {
    if (pin.length < 4) return setStatus({ type: 'error', msg: 'PIN must be at least 4 digits' });
    if (pin !== confirm) return setStatus({ type: 'error', msg: 'PINs do not match' });
    setLoading(true); setStatus(null);
    try {
      await authApi.register({ username, pin });
      setStatus({ type: 'success', msg: 'PIN updated successfully.' });
      setPin(''); setConfirm('');
    } catch (e) { setStatus({ type: 'error', msg: e.response?.data?.msg || 'Update failed' }); }
    setLoading(false);
  };

  return (
    <SettingsSection icon={Key} title="Change PIN" color="blue">
      <div className="space-y-3">
        <input className="input-apple" type="password" inputMode="numeric" placeholder="New PIN (4–6 digits)"
          value={pin} maxLength={6} onChange={e => setPin(e.target.value.replace(/\D/g, ''))} />
        <input className="input-apple" type="password" inputMode="numeric" placeholder="Confirm new PIN"
          value={confirm} maxLength={6} onChange={e => setConfirm(e.target.value.replace(/\D/g, ''))} />
        <StatusBanner status={status} />
        <motion.button whileTap={{ scale: 0.97 }} transition={spring} onClick={submit}
          disabled={loading || !pin || !confirm} className="btn-apple-primary w-full py-3.5 text-[16px]">
          <Save className="w-4 h-4" /> {loading ? 'Saving…' : 'Update PIN'}
        </motion.button>
      </div>
    </SettingsSection>
  );
}

function ChangePattern({ username }) {
  const [selected, setSelected] = useState([]);
  const [drawing, setDrawing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const dots = Array.from({ length: 9 }, (_, i) => i);

  const handleEnter = (i) => { if (!drawing || selected.includes(i)) return; setSelected(p => [...p, i]); };

  const submit = async () => {
    if (selected.length < 4) return setStatus({ type: 'error', msg: 'Connect at least 4 dots' });
    setLoading(true); setStatus(null);
    try {
      await authApi.register({ username, pattern: selected.join('-') });
      setStatus({ type: 'success', msg: 'Pattern updated.' }); setSelected([]);
    } catch (e) { setStatus({ type: 'error', msg: e.response?.data?.msg || 'Update failed' }); }
    setLoading(false);
  };

  return (
    <SettingsSection icon={Grid3x3} title="Update Pattern" color="green">
      <div className="space-y-4">
        <p className="text-[14px] text-apple-secondary dark:text-[#98989F]">Draw a new unlock pattern (min 4 dots)</p>
        <div className="grid grid-cols-3 gap-7 w-[180px] mx-auto select-none"
          onMouseUp={() => setDrawing(false)} onTouchEnd={() => setDrawing(false)}>
          {dots.map(i => (
            <div key={i} className="flex items-center justify-center"
              onMouseDown={() => { setDrawing(true); setSelected([i]); }}
              onMouseEnter={() => handleEnter(i)}>
              <motion.div animate={{ scale: selected.includes(i) ? 1.3 : 1 }} transition={spring}
                className={`w-9 h-9 rounded-full border-[2.5px] cursor-pointer transition-colors ${
                  selected.includes(i)
                    ? 'bg-apple-green border-apple-green shadow-apple-green/40 shadow-md'
                    : 'bg-transparent border-apple-gray3 dark:border-[#48484A] hover:border-apple-green/50'
                }`} />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between w-[180px] mx-auto">
          <span className="text-[12px] text-apple-tertiary">{selected.length > 0 ? `${selected.length} dots` : 'Draw pattern'}</span>
          <button onClick={() => setSelected([])} className="text-apple-secondary hover:text-apple-text dark:hover:text-white transition-colors"><RefreshCw className="w-3.5 h-3.5" /></button>
        </div>
        <StatusBanner status={status} />
        <motion.button whileTap={{ scale: 0.97 }} transition={spring} onClick={submit}
          disabled={loading || selected.length < 4} className="btn-apple-primary w-full py-3.5 text-[16px]">
          <Save className="w-4 h-4" /> {loading ? 'Saving…' : 'Update Pattern'}
        </motion.button>
      </div>
    </SettingsSection>
  );
}

function RegisterFace({ username }) {
  const webcamRef = useRef(null);
  const [captured, setCaptured] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const capture = useCallback(() => { const img = webcamRef.current?.getScreenshot(); if (img) setCaptured(img); }, []);

  const submit = async () => {
    if (!captured) return setStatus({ type: 'error', msg: 'Capture your face first' });
    setLoading(true); setStatus(null);
    try {
      await authApi.registerFace(username, captured);
      setStatus({ type: 'success', msg: 'Face data updated.' }); setCaptured(null);
    } catch (e) { setStatus({ type: 'error', msg: e.response?.data?.msg || 'Update failed' }); }
    setLoading(false);
  };

  return (
    <SettingsSection icon={Camera} title="Register Face Data" color="orange">
      <div className="space-y-4">
        <div className="relative w-[260px] mx-auto rounded-[20px] overflow-hidden border-2 border-apple-separator dark:border-[#3A3A3C] shadow-apple">
          {captured ? <img src={captured} alt="" className="w-full" /> :
            <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="w-full"
              videoConstraints={{ facingMode: 'user', width: 260, height: 200 }} />}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-28 h-36 border-2 border-apple-orange/60 rounded-full" />
          </div>
        </div>
        <div className="flex justify-center gap-3">
          {captured
            ? <button onClick={() => setCaptured(null)} className="btn-apple-secondary text-[14px] py-2 px-5"><RefreshCw className="w-4 h-4" /> Retake</button>
            : <motion.button whileTap={{ scale: 0.96 }} onClick={capture} className="btn-apple-secondary text-[14px] py-2 px-5"><Camera className="w-4 h-4" /> Capture</motion.button>
          }
        </div>
        <StatusBanner status={status} />
        <motion.button whileTap={{ scale: 0.97 }} transition={spring} onClick={submit}
          disabled={loading || !captured} className="btn-apple-primary w-full py-3.5 text-[16px]">
          <Save className="w-4 h-4" /> {loading ? 'Registering…' : 'Update Face Data'}
        </motion.button>
      </div>
    </SettingsSection>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const { dark, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-black text-apple-text dark:text-white">
      <nav className="apple-nav">
        <div className="max-w-3xl mx-auto px-5 h-[52px] flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-1 text-apple-blue text-[15px] font-medium hover:opacity-70 transition-opacity">
            <ChevronLeft className="w-5 h-5" /> Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-apple-blue rounded-[7px] flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[15px] font-semibold tracking-[-0.3px]">NexLock</span>
          </div>
          <button onClick={toggle} className="btn-apple-ghost">{dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-5 py-8 space-y-5">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.8px]">Settings</h1>
          <p className="text-[15px] text-apple-secondary dark:text-[#98989F] mt-1">Credentials for <span className="font-semibold text-apple-text dark:text-white">{user?.username}</span></p>
        </div>
        <ChangePIN username={user?.username} />
        <ChangePattern username={user?.username} />
        <RegisterFace username={user?.username} />
      </main>
    </div>
  );
}
