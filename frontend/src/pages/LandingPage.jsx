import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Lock, Grid3x3, Camera, Wifi, Activity, ArrowRight, Moon, Sun, Zap, ChevronRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const features = [
  { icon: Lock, title: 'PIN Authentication', desc: 'Secure 4–6 digit PIN with bcrypt hashing. Fast, familiar, and highly reliable.' },
  { icon: Grid3x3, title: 'Pattern Lock', desc: "Draw a gesture pattern on a 3×3 grid. Intuitive like your phone's unlock screen." },
  { icon: Camera, title: 'Face Recognition', desc: 'AI-powered face unlock via your camera. Powered by OpenCV and face_recognition.' },
  { icon: Wifi, title: 'MQTT Ready', desc: 'Full MQTT topic architecture for seamless Raspberry Pi 5 deployment.' },
  { icon: Activity, title: 'Live Activity Log', desc: 'Every lock and unlock event is captured with a precise timestamp.' },
  { icon: Zap, title: 'Simulated Mode', desc: 'Test the complete system without any hardware. Switch to real hardware anytime.' },
];

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] } }) };

export default function LandingPage() {
  const { dark, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-black text-apple-text dark:text-white">

      {/* ── Nav ─────────────── */}
      <nav className="apple-nav">
        <div className="max-w-5xl mx-auto px-5 h-[52px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-apple-blue rounded-[8px] flex items-center justify-center shadow-apple-blue/50 shadow-sm">
              <Shield className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[15px] font-semibold tracking-[-0.3px] text-apple-text dark:text-white">NexLock</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="btn-apple-ghost">
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link to="/auth">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                className="btn-apple-primary py-2 px-5 text-[14px]">
                Get Started
              </motion.button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────── */}
      <section className="max-w-5xl mx-auto px-5 pt-28 pb-20 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>

          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1C1C1E] border border-apple-separator dark:border-white/10 rounded-full px-4 py-1.5 mb-8 shadow-apple-sm">
            <span className="w-2 h-2 bg-apple-green rounded-full animate-pulse-soft" />
            <span className="text-[13px] font-medium text-apple-secondary dark:text-[#98989F] tracking-[-0.1px]">Simulated Mode Active</span>
          </div>

          <h1 className="text-[64px] md:text-[80px] font-bold tracking-[-3px] leading-none text-apple-text dark:text-white mb-6">
            Smart Access,<br />
            <span className="text-apple-blue">Reimagined.</span>
          </h1>
          <p className="text-[19px] text-apple-secondary dark:text-[#98989F] tracking-[-0.3px] leading-relaxed max-w-lg mx-auto mb-10">
            PIN, pattern, and face unlock in one beautiful, secure interface — built for Raspberry Pi 5.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link to="/auth">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="btn-apple-primary text-[16px] px-8 py-3.5">
                Launch Dashboard <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
            <a href="#features">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="btn-apple-secondary text-[16px] px-8 py-3.5">
                Learn More
              </motion.button>
            </a>
          </div>
        </motion.div>

        {/* Hero device mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-20 flex justify-center"
        >
          <div className="relative">
            {/* Glow */}
            <div className="absolute inset-0 bg-apple-blue/20 rounded-[40px] blur-3xl scale-110 pointer-events-none" />
            {/* Device */}
            <div className="relative bg-white dark:bg-[#1C1C1E] rounded-[40px] p-10 shadow-apple-lg border border-apple-separator/50 dark:border-white/5">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
              >
                <div className="w-24 h-24 bg-apple-blue rounded-[28px] flex items-center justify-center shadow-apple-blue mx-auto">
                  <Lock className="w-12 h-12 text-white" strokeWidth={1.8} />
                </div>
              </motion.div>
              <div className="mt-5 text-center">
                <div className="text-[15px] font-semibold text-apple-text dark:text-white tracking-[-0.3px]">NexLock</div>
                <div className="badge-apple-red mt-2 mx-auto w-fit">🔒 LOCKED</div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Stats ─────────────── */}
      <section className="max-w-5xl mx-auto px-5 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[{ v: '3', l: 'Auth Methods' }, { v: 'bcrypt', l: 'PIN Security' }, { v: 'JWT', l: 'Sessions' }, { v: 'Pi 5', l: 'Target Hardware' }].map((s, i) => (
            <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
              className="apple-card p-6 text-center">
              <div className="text-[28px] font-bold text-apple-blue tracking-[-1px] mb-1">{s.v}</div>
              <div className="text-[13px] text-apple-secondary dark:text-[#98989F] font-medium">{s.l}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ─────────────── */}
      <section id="features" className="bg-white dark:bg-[#0A0A0A] py-24">
        <div className="max-w-5xl mx-auto px-5">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-[48px] font-bold tracking-[-2px] text-apple-text dark:text-white mb-4">
              Everything built in.
            </h2>
            <p className="text-[17px] text-apple-secondary dark:text-[#98989F] max-w-md mx-auto">
              Every feature you'd need to run a secure smart lock — no plugins, no extras.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
                className="group bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-apple-xl p-7 hover:shadow-apple-md transition-all duration-300 border border-transparent hover:border-apple-separator/60 dark:hover:border-white/5 cursor-default">
                <div className="w-11 h-11 bg-apple-blue/10 dark:bg-apple-blue/15 rounded-apple-md flex items-center justify-center mb-5 group-hover:bg-apple-blue/20 transition-colors">
                  <f.icon className="w-5 h-5 text-apple-blue" strokeWidth={2} />
                </div>
                <h3 className="text-[17px] font-semibold text-apple-text dark:text-white tracking-[-0.3px] mb-2">{f.title}</h3>
                <p className="text-[14px] text-apple-secondary dark:text-[#98989F] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────── */}
      <section className="max-w-5xl mx-auto px-5 py-24">
        <motion.div initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          className="bg-apple-blue rounded-apple-2xl p-14 text-center overflow-hidden relative">
          {/* bg circles */}
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-white/5 rounded-full pointer-events-none" />
          <div className="relative">
            <h2 className="text-[40px] font-bold text-white tracking-[-1.5px] mb-3">Start in seconds.</h2>
            <p className="text-white/70 text-[17px] mb-8 max-w-sm mx-auto">No hardware needed. Register and simulate your smart lock instantly.</p>
            <Link to="/auth">
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                className="bg-white text-apple-blue font-semibold text-[16px] px-8 py-3.5 rounded-full hover:bg-white/90 transition-all shadow-apple-blue inline-flex items-center gap-2">
                Get Started Free <ChevronRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ─────────────── */}
      <footer className="border-t border-apple-separator dark:border-[#1C1C1E] py-8 text-center">
        <p className="text-[13px] text-apple-secondary dark:text-[#636366]">
          Copyright © 2026 NexLock. Built for Raspberry Pi 5 IoT Platform.
        </p>
      </footer>
    </div>
  );
}
