import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useWorkoutStore } from '../store'
import { playSetStart, playRestStart, playCountdown, playComplete } from '../sounds'

// Inline Figma SVG Icon components for dynamic currentColor support
function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M16 26V22H20V26H16ZM20 22V18H24V22H20ZM20 30V26H24V30H20ZM24 18V14H28V18H24ZM24 34V30H28V34H24ZM28 14V10H32V14H28ZM28 38V34H32V38H28Z" fill="currentColor"/>
    </svg>
  )
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg width="44" height="44" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M32 74V14H40V74H32Z" fill="currentColor"/>
      <path d="M48 74V14H56V74H48Z" fill="currentColor"/>
    </svg>
  )
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg width="44" height="44" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M53.2 40.6667H46.4V34H53.2V40.6667ZM53.2 54H46.4V47.3333H53.2V54ZM46.4 60.6667H39.6V54H46.4V60.6667ZM46.4 34H39.6V27.3333H46.4V34ZM39.6 27.3333H32.8V20.6667H39.6V27.3333ZM32.8 74H26V14H32.8V74ZM53.2 47.3333H60V40.6667H53.2V47.3333ZM32.8 60.6667H39.6V67.3333H32.8V60.6667Z" fill="currentColor"/>
      <path d="M53.2 40.6667H46.4V34H39.6V27.3333H32.8V60.6667H39.6V54H46.4V47.3333H53.2V40.6667Z" fill="currentColor"/>
    </svg>
  )
}

function RepeatIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M32 8H36V20H32V8ZM28 4H32V8H28V4ZM28 8H32V24H28V8ZM8 16H4V26H8V16Z" fill="currentColor"/>
      <path d="M4 12H40V16H4V12ZM16 40H12V28H16V40ZM20 44H16V40H20V44ZM20 40H16V24H20V40ZM40 32H44V22H40V32Z" fill="currentColor"/>
      <path d="M44 36H8V32H44V36Z" fill="currentColor"/>
    </svg>
  )
}

function AddIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M25.75 22.25H38V25.75H25.75V38H22.25V25.75H10V22.25H22.25V10H25.75V22.25Z" fill="currentColor"/>
    </svg>
  )
}

function pad(n: number) { return String(n).padStart(2, '0') }

function CircularProgress({ progress, timeLeft }: { progress: number; timeLeft: number }) {
  const R = 130
  const C = 2 * Math.PI * R
  const dash = C * (1 - progress)

  return (
    <div className="relative flex items-center justify-center" style={{ width: 300, height: 300 }}>
      <svg width={300} height={300} className="progress-ring absolute">
        {/* Track */}
        <circle cx={150} cy={150} r={R} fill="none" stroke="#2B2B2B" strokeWidth={12} />
        {/* Progress arc */}
        <circle
          cx={150} cy={150} r={R}
          fill="none"
          stroke="url(#arcGrad)"
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={dash}
          style={{ transition: 'stroke-dashoffset 0.9s linear' }}
        />
        <defs>
          <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DC5710" />
            <stop offset="100%" stopColor="#A21617" />
          </linearGradient>
        </defs>
      </svg>

      {/* Timer display */}
      <div className="relative z-10 flex items-baseline justify-center font-gothic text-[48px] leading-none">
        <span className="text-[#878787] select-none">
          {pad(Math.floor(timeLeft / 60))}
        </span>
        <span className="text-[#878787] mx-1 select-none">:</span>
        <span className="text-[#F0E5C2] text-glow select-none">
          {pad(timeLeft % 60)}
        </span>
      </div>
    </div>
  )
}

function BreadcrumbTrail({ 
  sets, 
  currentSet, 
  phase, 
  progressPercent 
}: { 
  sets: number; 
  currentSet: number; 
  phase: string; 
  progressPercent: number 
}) {
  const items: { label: string; type: 'set' | 'rest' }[] = []
  for (let i = 1; i <= sets; i++) {
    items.push({ label: `Set ${i}`, type: 'set' })
    if (i < sets) items.push({ label: 'Rest', type: 'rest' })
  }

  const activeIdx = (currentSet - 1) * 2 + (phase === 'rest' ? 1 : 0)

  return (
    <div 
      className="flex items-center gap-[10px] overflow-x-auto px-5 py-2 scrollbar-none w-full justify-start" 
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      {items.map((item, i) => {
        const isActive = i === activeIdx
        const isDone = i < activeIdx
        
        let pillClass = "progress-badge"
        if (isActive) pillClass += " active"
        if (isDone) pillClass += " done"

        return (
          <div key={i} className="flex items-center gap-[10px] shrink-0">
            <div className={pillClass}>
              {/* Progress overlay for active pill */}
              {isActive && (
                <div 
                  className="progress-badge-fill" 
                  style={{ width: `${progressPercent}%` }} 
                />
              )}
              {/* Completed solid fill */}
              {isDone && (
                <div 
                  className="progress-badge-fill" 
                  style={{ width: '100%' }} 
                />
              )}
              {/* Text label */}
              <span className="progress-badge-text">
                {item.label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function RestOrb() {
  return (
    <div className="flex items-center justify-center animate-pulse-orb" style={{ width: 300, height: 300 }}>
      <div
        style={{
          width: 260,
          height: 260,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 38% 35%, #e8612a 0%, #c03015 40%, #7a1010 75%, #131313 100%)',
          boxShadow: '0 0 60px rgba(220,87,16,0.3), 0 0 120px rgba(162,22,23,0.15)',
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

  const totalDuration = phase === 'set' ? config.setDuration : config.restDuration
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100

  if (isComplete) {
    const totalSets = config.sets
    const totalTime = config.setDuration * totalSets + config.restDuration * (totalSets - 1)
    const mins = Math.floor(totalTime / 60)
    const secs = totalTime % 60

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col h-full bg-[#131313] items-center justify-center gap-8 px-6"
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
          <p className="font-doto text-[#878787] text-[14px] font-black uppercase mb-2">Workout Complete</p>
          <h1 className="font-gothic text-[#F0E5C2] text-[28px] tracking-tight leading-tight">
            {config.name || 'My Workout'}
          </h1>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <p className="font-gothic text-[24px] text-[#F0E5C2]">{mins}:{String(secs).padStart(2, '0')}</p>
            <p className="font-doto text-[#878787] text-[12px] font-black uppercase mt-1">Duration</p>
          </div>
          <div className="w-px bg-[#0A0A0A]" />
          <div className="text-center">
            <p className="font-gothic text-[24px] text-[#F0E5C2]">{totalSets}</p>
            <p className="font-doto text-[#878787] text-[12px] font-black uppercase mt-1">Sets Done</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 w-[351px]">
          <button
            onClick={() => { reset(); hasStartedRef.current = false; navigate('/active') }}
            className="w-full py-3 rounded-none font-gothic text-[#F0E5C2] text-[18px] tracking-tight active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(270deg, #A21617 0%, #DC5710 100%)' }}
          >
            Repeat Workout
          </button>
          <button
            onClick={() => { reset(); navigate('/setup') }}
            className="w-full py-3 rounded-none font-gothic text-[#878787] text-[15px] bg-[#0A0A0A] active:scale-95 transition-transform"
          >
            Back to Setup
          </button>
        </div>
      </motion.div>
    )
  }

  const quotes = [
    '“Sweat more, burn more”',
    '“No pain, no gain”',
    '“Push through it”',
    '“One more rep”',
  ]
  const quote = quotes[currentSet % quotes.length]

  return (
    <div className="flex flex-col h-full bg-[#131313] overflow-hidden justify-between pb-10">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-2 h-14 border-b border-[#0A0A0A]">
        <button 
          onClick={() => navigate('/setup')} 
          className="text-[#878787] active:scale-90 transition-transform flex items-center justify-center"
        >
          <ChevronLeftIcon className="text-[#878787] w-6 h-6 select-none" />
        </button>
        
        <motion.h1
          key={config.name}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="font-gothic text-[#F0E5C2] text-[18px] tracking-tight"
        >
          {config.name || 'My Workout'}
        </motion.h1>
      </div>

      {/* Breadcrumb Stepper */}
      <BreadcrumbTrail sets={config.sets} currentSet={currentSet} phase={phase} progressPercent={progressPercent} />

      {/* Main Content Area */}
      <div className="flex flex-col items-center justify-center flex-1 gap-8 px-5">
        <AnimatePresence mode="wait">
          {phase === 'set' ? (
            <motion.div
              key="set"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-8 w-full"
            >
              <p className="font-gothic text-[#F0E5C2] text-[18px] text-center px-4 leading-[23px]">
                {quote}
              </p>
              <CircularProgress progress={progressPercent / 100} timeLeft={timeLeft} />
            </motion.div>
          ) : (
            <motion.div
              key="rest"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex flex-col items-center gap-8 w-full"
            >
              <div className="text-center px-4">
                <p className="font-gothic text-[#F0E5C2] text-[18px] leading-[23px]">
                  You are doing great!<br />Breathe in &amp; out
                </p>
              </div>
              <RestOrb />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Control Panel (Figma design) */}
      <div className="flex items-center justify-center gap-8 px-5 pb-6">
        {/* Repeat Workout Button */}
        <div className="flex flex-col items-center gap-2 w-16">
          <button
            onClick={() => { reset(); hasStartedRef.current = false; setTimeout(() => { hasStartedRef.current = true; start() }, 50) }}
            className="w-12 h-12 rounded-none bg-[#4A4A4A] flex items-center justify-center active:scale-90 transition-transform"
          >
            <RepeatIcon className="text-[#EDEDED] w-6 h-6 select-none" />
          </button>
          <span className="font-doto text-[#EDEDED] text-[12px] font-black uppercase">Repeat</span>
        </div>

        {/* Play/Pause Button */}
        <motion.button
          onClick={togglePause}
          whileTap={{ scale: 0.9 }}
          className="w-[88px] h-[88px] rounded-none flex items-center justify-center active:scale-95 transition-transform"
          style={{
            background: 'linear-gradient(270deg, #A21617 0%, #DC5710 100%)',
          }}
        >
          {isRunning ? (
            <PauseIcon className="text-[#FFFFFF] w-11 h-11 select-none" />
          ) : (
            <PlayIcon className="text-[#FFFFFF] w-11 h-11 select-none" />
          )}
        </motion.button>

        {/* Add More Button */}
        <div className="flex flex-col items-center gap-2 w-16">
          <button
            onClick={() => navigate('/setup')}
            className="w-12 h-12 rounded-none bg-[#4A4A4A] flex items-center justify-center active:scale-90 transition-transform"
          >
            <AddIcon className="text-[#EDEDED] w-6 h-6 select-none" />
          </button>
          <span className="font-doto text-[#EDEDED] text-[12px] font-black uppercase">Add More</span>
        </div>
      </div>
    </div>
  )
}
