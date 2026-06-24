import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useWorkoutStore } from '../store'
import { playSetStart, playRestStart, playCountdown, playComplete } from '../sounds'

function pad(n: number) { return String(n).padStart(2, '0') }

function CircularProgress({ progress, timeLeft }: { progress: number; timeLeft: number }) {
  const R = 130
  const C = 2 * Math.PI * R
  const dash = C * (1 - progress)

  return (
    <div className="relative flex items-center justify-center" style={{ width: 290, height: 290 }}>
      <svg width={290} height={290} className="progress-ring absolute">
        {/* Track */}
        <circle cx={145} cy={145} r={R} fill="none" stroke="#2a2a2a" strokeWidth={14} />
        {/* Progress arc */}
        <circle
          cx={145} cy={145} r={R}
          fill="none"
          stroke="url(#arcGrad)"
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={dash}
          style={{ transition: 'stroke-dashoffset 0.9s linear' }}
        />
        <defs>
          <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#dc5710" />
            <stop offset="100%" stopColor="#f3ebcf" />
          </linearGradient>
        </defs>
      </svg>

      {/* Timer display */}
      <div className="relative z-10 flex items-baseline gap-1">
        <span className="text-[#555] text-[52px] font-black tracking-tight leading-none">
          {pad(Math.floor(timeLeft / 60))}
        </span>
        <span className="text-text-primary text-[52px] font-black leading-none">:</span>
        <span className="text-text-primary text-[72px] font-black tracking-tight leading-none text-glow">
          {pad(timeLeft % 60)}
        </span>
      </div>
    </div>
  )
}

function BreadcrumbTrail({ sets, currentSet, phase }: { sets: number; currentSet: number; phase: string }) {
  const items: { label: string; type: 'set' | 'rest' }[] = []
  for (let i = 1; i <= sets; i++) {
    items.push({ label: `Set ${i}`, type: 'set' })
    if (i < sets) items.push({ label: 'Rest', type: 'rest' })
  }

  const activeIdx = (currentSet - 1) * 2 + (phase === 'rest' ? 1 : 0)

  return (
    <div className="flex items-center gap-1 overflow-x-auto px-5 py-1 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-1 shrink-0">
          <div
            className="step-badge"
            style={
              i === activeIdx
                ? { background: 'linear-gradient(135deg, #dc5710, #a21617)', color: '#fff' }
                : i < activeIdx
                ? { background: '#1e1e1e', color: '#444' }
                : { background: '#1e1e1e', color: '#666' }
            }
          >
            {item.label}
          </div>
          {i < items.length - 1 && (
            <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
              <path d="M1 1l4 4-4 4" stroke="#444" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}
        </div>
      ))}
    </div>
  )
}

function RestOrb() {
  return (
    <div className="flex items-center justify-center" style={{ width: 290, height: 290 }}>
      <motion.div
        animate={{ scale: [0.92, 1.06, 0.92] }}
        transition={{ duration: 3.5, ease: 'easeInOut', repeat: Infinity }}
        style={{
          width: 260,
          height: 260,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 38% 35%, #e8612a 0%, #c03015 40%, #7a1010 75%, #3a0808 100%)',
          boxShadow: '0 0 60px rgba(220,87,16,0.5), 0 0 120px rgba(160,30,20,0.3)',
          filter: 'blur(0px)',
        }}
      />
    </div>
  )
}

export default function ActiveScreen() {
  const navigate = useNavigate()
  const { config, currentSet, phase, timeLeft, isRunning, isComplete, tick, togglePause, reset, start } = useWorkoutStore()
  const prevPhaseRef = useRef<string | null>(null)
  const prevSetRef = useRef<number | null>(null)
  const hasStartedRef = useRef(false)

  useEffect(() => {
    if (!hasStartedRef.current) {
      start()
      hasStartedRef.current = true
      setTimeout(() => playSetStart(), 300)
    }
  }, [])

  useEffect(() => {
    if (isComplete) {
      playComplete()
      return
    }
    // Phase change sound
    if (prevPhaseRef.current !== null && prevPhaseRef.current !== phase) {
      if (phase === 'rest') playRestStart()
      else playSetStart()
    }
    prevPhaseRef.current = phase
    prevSetRef.current = currentSet
  }, [phase, currentSet, isComplete])

  // Countdown beeps
  useEffect(() => {
    if (timeLeft === 3 && isRunning) playCountdown()
  }, [timeLeft, isRunning])

  useEffect(() => {
    if (!isRunning || isComplete) return
    const id = setInterval(() => tick(), 1000)
    return () => clearInterval(id)
  }, [isRunning, isComplete, tick])

  if (isComplete) {
    const totalSets = config.sets
    const totalTime = config.setDuration * totalSets + config.restDuration * (totalSets - 1)
    const mins = Math.floor(totalTime / 60)
    const secs = totalTime % 60

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col h-full bg-bg items-center justify-center gap-8 px-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.2 }}
          className="text-[100px] leading-none"
        >
          🏆
        </motion.div>
        <div className="text-center">
          <p className="text-text-secondary text-sm font-medium mb-2">Workout Complete</p>
          <h1 className="text-text-primary text-[38px] font-black tracking-tight leading-tight">
            {config.name || 'My Workout'}
          </h1>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <p className="text-[28px] font-black text-orange-fire">{mins}:{String(secs).padStart(2, '0')}</p>
            <p className="text-text-secondary text-xs mt-1">Duration</p>
          </div>
          <div className="w-px bg-surface-2" />
          <div className="text-center">
            <p className="text-[28px] font-black text-orange-fire">{totalSets}</p>
            <p className="text-text-secondary text-xs mt-1">Sets Done</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => { reset(); hasStartedRef.current = false; navigate('/active') }}
            className="w-full py-4 rounded-2xl font-gothic text-cream text-[17px] tracking-tight active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(90deg, #dc5710, #a21617)', boxShadow: '0 0 28px rgba(220,87,16,0.4)' }}
          >
            Repeat Workout
          </button>
          <button
            onClick={() => { reset(); navigate('/setup') }}
            className="w-full py-4 rounded-2xl font-semibold text-text-secondary text-[15px] bg-surface active:scale-95 transition-transform"
          >
            Back to Setup
          </button>
        </div>
      </motion.div>
    )
  }

  const progress = phase === 'set'
    ? 1 - timeLeft / config.setDuration
    : 1 - timeLeft / config.restDuration

  const quotes = [
    '"Sweat more, burn more"',
    '"No pain, no gain"',
    '"Push through it"',
    '"One more rep"',
  ]
  const quote = quotes[currentSet % quotes.length]

  return (
    <div className="flex flex-col h-full bg-bg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-2">
        <motion.h1
          key={config.name}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-text-primary text-[22px] font-black tracking-tight"
        >
          {config.name || 'My Workout'}
        </motion.h1>
        <button
          onClick={() => navigate('/setup')}
          className="text-text-secondary text-[13px] font-medium border-b border-dashed border-text-secondary/40 pb-px"
        >
          Add more
        </button>
      </div>

      {/* Breadcrumb */}
      <BreadcrumbTrail sets={config.sets} currentSet={currentSet} phase={phase} />

      {/* Main content */}
      <div className="flex flex-col items-center justify-center flex-1 gap-6 px-5">
        <AnimatePresence mode="wait">
          {phase === 'set' ? (
            <motion.div
              key="set"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-6"
            >
              <p className="text-text-secondary text-[15px] font-medium italic text-center">{quote}</p>
              <CircularProgress progress={progress} timeLeft={timeLeft} />
            </motion.div>
          ) : (
            <motion.div
              key="rest"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="text-center">
                <p className="text-text-secondary text-[14px] font-semibold">You are doing great!</p>
                <p className="text-text-primary text-[22px] font-black tracking-tight">Breathe in &amp; out</p>
              </div>
              <RestOrb />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Set indicator */}
        <div className="text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={`${currentSet}-${phase}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="text-text-secondary text-[14px] font-semibold tracking-wide"
            >
              {phase === 'set'
                ? `Set ${currentSet} / ${config.sets}`
                : currentSet < config.sets
                ? `Next → Set ${currentSet + 1}`
                : 'Last rest!'}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-8 pb-16 px-5">
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={() => { reset(); hasStartedRef.current = false; setTimeout(() => { hasStartedRef.current = true; start() }, 50) }}
            className="w-14 h-14 rounded-2xl bg-surface-2 flex items-center justify-center active:scale-90 transition-transform border border-white/5"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 .49-3.51" />
            </svg>
          </button>
          <span className="text-[11px] text-muted">Repeat</span>
        </div>

        <motion.button
          onClick={togglePause}
          whileTap={{ scale: 0.88 }}
          className="w-[72px] h-[72px] rounded-2xl flex items-center justify-center active:scale-90 transition-transform"
          style={{
            background: 'linear-gradient(135deg, #dc5710, #a21617)',
            boxShadow: '0 0 28px rgba(220,87,16,0.5)',
          }}
        >
          {isRunning ? (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          )}
        </motion.button>

        <div className="flex flex-col items-center gap-2">
          <button
            onClick={() => navigate('/setup')}
            className="w-14 h-14 rounded-2xl bg-surface-2 flex items-center justify-center active:scale-90 transition-transform border border-white/5"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
          <span className="text-[11px] text-muted">Add More</span>
        </div>
      </div>
    </div>
  )
}
