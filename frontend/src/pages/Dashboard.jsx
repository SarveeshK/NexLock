import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield, Lock, Unlock, Settings, LogOut, Moon, Sun,
  Wifi, Clock, CheckCircle, XCircle, RefreshCw, Cpu, Activity
} from 'lucide-react';
import { lockApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function fmt(date) {
  return new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).format(date);
}

const spring = { type: 'spring', stiffness: 400, damping: 28 };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [lockStatus, setLockStatus] = useState('LOCKED');
  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(true);
  const [logs, setLogs] = useState([
    { id: 1, action: 'System started — Simulated Mode', time: new Date(Date.now() - 60000), ok: true },
    { id: 2, action: 'Lock initialized to LOCKED', time: new Date(Date.now() - 30000), ok: true },
  ]);

  const fetchStatus = useCallback(async () => {
    try { const r = await lockApi.getStatus(); setLockStatus(r.data.status); } catch {}
  }, []);

  useEffect(() => {
    fetchStatus();
    if (!polling) return;
    const id = setInterval(fetchStatus, 3000);
    return () => clearInterval(id);
  }, [fetchStatus, polling]);

  const send = async (cmd) => {
    setLoading(true);
    try {
      const r = await lockApi.sendCommand(cmd);
      setLockStatus(r.data.new_status);
      setLogs(p => [{ id: Date.now(), action: `${cmd === 'UNLOCK' ? 'Unlocked' : 'Locked'} by ${user?.username}`, time: new Date(), ok: cmd === 'UNLOCK' }, ...p.slice(0, 19)]);
    } catch { setLogs(p => [{ id: Date.now(), action: `Command failed: ${cmd}`, time: new Date(), ok: false }, ...p.slice(0, 19)]); }
    setLoading(false);
  };

  const isLocked = lockStatus === 'LOCKED';

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-black text-apple-text dark:text-white">

      {/* ── Nav ─────────────── */}
      <nav className="apple-nav">
        <div className="max-w-5xl mx-auto px-5 h-[52px] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-apple-blue rounded-[8px] flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[15px] font-semibold tracking-[-0.3px] text-apple-text dark:text-white">NexLock</span>
          </Link>
          <div className="flex items-center gap-1.5">
            <span className="badge-apple-orange hidden sm:flex"><Cpu className="w-3 h-3" /> Simulated</span>
            <button onClick={toggle} className="btn-apple-ghost">{dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
            <Link to="/settings" className="btn-apple-ghost"><Settings className="w-4 h-4" /></Link>
            <button onClick={() => { logout(); navigate('/auth'); }}
              className="btn-apple-ghost text-apple-red hover:bg-apple-red-light dark:hover:bg-apple-red/10">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-5 py-8 space-y-5">

        {/* Greeting */}
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.8px]">
            Hello, {user?.username} 👋
          </h1>
          <p className="text-[15px] text-apple-secondary dark:text-[#98989F] mt-1 tracking-[-0.2px]">
            Your lock is currently <span className={isLocked ? 'text-apple-red font-medium' : 'text-apple-green font-medium'}>{lockStatus.toLowerCase()}</span>.
          </p>
        </div>

        {/* Main 2-col grid */}
        <div className="grid md:grid-cols-2 gap-5">

          {/* Lock card */}
          <motion.div layout className="apple-card-lg p-8 flex flex-col items-center gap-6">

            {/* Giant lock icon */}
            <motion.div
              animate={{
                scale: isLocked ? [1, 1.04, 1] : 1,
              }}
              transition={{ repeat: isLocked ? Infinity : 0, duration: 2.5, ease: 'easeInOut' }}
              className="relative"
            >
              {/* Glow ring */}
              <div className={`absolute inset-0 rounded-full blur-xl opacity-60 transition-all duration-700 ${isLocked ? 'bg-apple-red/30' : 'bg-apple-green/30'}`} />
              <div className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${
                isLocked ? 'bg-apple-red-light dark:bg-apple-red/10' : 'bg-apple-green-light dark:bg-apple-green/10'
              }`}>
                <AnimatePresence mode="wait">
                  <motion.div key={lockStatus}
                    initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}
                    transition={spring}>
                    {isLocked
                      ? <Lock className="w-16 h-16 text-apple-red" strokeWidth={1.5} />
                      : <Unlock className="w-16 h-16 text-apple-green" strokeWidth={1.5} />
                    }
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Status text */}
            <div className="text-center">
              <div className={`text-[32px] font-bold tracking-[-1px] ${isLocked ? 'text-apple-red' : 'text-apple-green'}`}>
                {lockStatus}
              </div>
              <div className="text-[14px] text-apple-secondary dark:text-[#98989F] mt-1">
                {isLocked ? 'Access is restricted' : 'Access is permitted'}
              </div>
            </div>

            {/* Big action button */}
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} transition={spring}
              onClick={() => send(isLocked ? 'UNLOCK' : 'LOCK')} disabled={loading}
              className={`w-full py-4 rounded-full text-[17px] font-semibold text-white transition-all disabled:opacity-50 ${
                isLocked
                  ? 'bg-apple-green hover:brightness-105 shadow-apple-green'
                  : 'bg-apple-red hover:brightness-105 shadow-apple-red'
              }`}>
              {loading ? 'Processing…' : isLocked ? '🔓  Unlock Now' : '🔒  Lock Now'}
            </motion.button>
          </motion.div>

          {/* Status cards right column */}
          <div className="space-y-3">

            {/* MQTT card */}
            <div className="apple-card p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-apple-blue/10 dark:bg-apple-blue/15 rounded-apple-md flex items-center justify-center shrink-0">
                <Wifi className="w-5 h-5 text-apple-blue" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-semibold tracking-[-0.2px]">MQTT Broker</div>
                <div className="text-[12px] text-apple-secondary dark:text-[#636366] mt-0.5 truncate">nexlock/control · nexlock/status</div>
              </div>
              <span className="badge-apple-orange shrink-0">Simulated</span>
            </div>

            {/* Polling card */}
            <div className="apple-card p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-apple-green/10 dark:bg-apple-green/15 rounded-apple-md flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 text-apple-green" />
              </div>
              <div className="flex-1">
                <div className="text-[15px] font-semibold tracking-[-0.2px]">Status Polling</div>
                <div className="text-[12px] text-apple-secondary dark:text-[#636366] mt-0.5">{polling ? 'Active — every 3 s' : 'Paused'}</div>
              </div>
              <button onClick={() => setPolling(p => !p)}
                className="text-[13px] px-3 py-1.5 rounded-apple bg-apple-gray5 dark:bg-[#2C2C2E] font-medium text-apple-secondary hover:bg-apple-gray4 dark:hover:bg-[#3A3A3C] transition-colors shrink-0">
                {polling ? 'Pause' : 'Resume'}
              </button>
            </div>

            {/* Pi card */}
            <div className="apple-card p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-apple-gray6 dark:bg-[#2C2C2E] rounded-apple-md flex items-center justify-center shrink-0">
                <Cpu className="w-5 h-5 text-apple-secondary" />
              </div>
              <div className="flex-1">
                <div className="text-[15px] font-semibold tracking-[-0.2px]">Raspberry Pi 5</div>
                <div className="text-[12px] text-apple-secondary dark:text-[#636366] mt-0.5">Hardware not connected</div>
              </div>
              <span className="badge-apple-gray shrink-0">Offline</span>
            </div>

            {/* Refresh */}
            <motion.button whileTap={{ scale: 0.97 }} onClick={fetchStatus}
              className="apple-card w-full p-4 flex items-center justify-center gap-2 text-[14px] text-apple-blue font-medium hover:bg-apple-gray6 dark:hover:bg-[#2C2C2E] transition-colors rounded-apple-md">
              <RefreshCw className="w-4 h-4" /> Refresh Status
            </motion.button>
          </div>
        </div>

        {/* Activity Log */}
        <div className="apple-card-lg p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[17px] font-semibold tracking-[-0.3px] flex items-center gap-2">
              <Clock className="w-4 h-4 text-apple-blue" /> Activity
            </h2>
            <span className="text-[12px] text-apple-secondary">{logs.length} events</span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            <AnimatePresence>
              {logs.map(log => (
                <motion.div key={log.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-3 px-4 py-3 rounded-apple-md bg-apple-gray6 dark:bg-[#2C2C2E]">
                  {log.ok
                    ? <CheckCircle className="w-4 h-4 text-apple-green shrink-0" />
                    : <XCircle className="w-4 h-4 text-apple-red shrink-0" />
                  }
                  <span className="flex-1 text-[14px] text-apple-text dark:text-white tracking-[-0.1px]">{log.action}</span>
                  <span className="text-[12px] text-apple-tertiary dark:text-[#636366] shrink-0">{fmt(log.time)}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
