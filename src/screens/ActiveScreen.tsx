import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useWorkoutStore } from '../store'
import { playSetStart, playRestStart, playCountdown, playComplete, playPrepCountdown, playSecondTick } from '../sounds'

// Inline Figma SVG Icon components for dynamic currentColor support
function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M16 26V22H20V26H16ZM20 22V18H24V22H20ZM20 30V26H24V30H20ZM24 18V14H28V18H24ZM24 34V30H28V34H24ZM28 14V10H32V14H28ZM28 38V34H32V38H28Z" fill="currentColor" />
    </svg>
  )
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg width="44" height="44" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M32 74V14H40V74H32Z" fill="currentColor" />
      <path d="M48 74V14H56V74H48Z" fill="currentColor" />
    </svg>
  )
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg width="44" height="44" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M53.2 40.6667H46.4V34H53.2V40.6667ZM53.2 54H46.4V47.3333H53.2V54ZM46.4 60.6667H39.6V54H46.4V60.6667ZM46.4 34H39.6V27.3333H46.4V34ZM39.6 27.3333H32.8V20.6667H39.6V27.3333ZM32.8 74H26V14H32.8V74ZM53.2 47.3333H60V40.6667H53.2V47.3333ZM32.8 60.6667H39.6V67.3333H32.8V60.6667Z" fill="currentColor" />
      <path d="M53.2 40.6667H46.4V34H39.6V27.3333H32.8V60.6667H39.6V54H46.4V47.3333H53.2V40.6667Z" fill="currentColor" />
    </svg>
  )
}

function RepeatIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M32 8H36V20H32V8ZM28 4H32V8H28V4ZM28 8H32V24H28V8ZM8 16H4V26H8V16Z" fill="currentColor" />
      <path d="M4 12H40V16H4V12ZM16 40H12V28H16V40ZM20 44H16V40H20V44ZM20 40H16V24H20V40ZM40 32H44V22H40V32Z" fill="currentColor" />
      <path d="M44 36H8V32H44V36Z" fill="currentColor" />
    </svg>
  )
}

function AddIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M25.75 22.25H38V25.75H25.75V38H22.25V25.75H10V22.25H22.25V10H25.75V22.25Z" fill="currentColor" />
    </svg>
  )
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M22 26V22H26V26H22ZM18 22V18H22V22H18ZM14 18V14H18V18H14ZM26 30V26H30V30H26ZM30 34V30H34V34H30ZM26 22V18H30V22H26ZM30 18V14H34V18H30ZM18 30V26H22V30H18ZM14 34V30H18V34H14" fill="currentColor" />
    </svg>
  )
}

function pad(n: number) { return String(n).padStart(2, '0') }

function CircularProgress({ progress, timeLeft }: { progress: number; timeLeft: number }) {
  const R = 130
  const C = 2 * Math.PI * R
  const dash = C * (1 - progress)

  return (
    <div className="relative flex items-center justify-center w-[300px] h-[300px]">
      <svg width={300} height={300} className="progress-ring absolute">
        {/* Track */}
        <circle cx={150} cy={150} r={R} fill="none" className="stroke-surface" strokeWidth={12} />
        {/* Progress arc */}
        <motion.circle
          cx={150} cy={150} r={R}
          fill="none"
          stroke="url(#arcGrad)"
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={C}
          animate={{ strokeDashoffset: dash }}
          transition={{ duration: 1, ease: 'linear' }}
          className="progress-ring-circle"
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
        <span className="text-muted select-none">
          {pad(Math.floor(timeLeft / 60))}
        </span>
        <span className="text-muted mx-1 select-none">:</span>
        <span className="text-text-primary select-none">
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
      className="flex items-center gap-[10px] overflow-x-auto px-5 py-2 no-scrollbar w-full justify-start mt-6"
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
                <motion.div
                  className="progress-badge-fill"
                  initial={{ width: '0%' }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 1, ease: 'linear' }}
                />
              )}
              {/* Completed solid fill */}
              {isDone && (
                <div
                  className="progress-badge-fill w-full"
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
    <div className="flex items-center justify-center animate-pulse-orb w-[300px] h-[300px]">
      <div className="rest-orb-glow" />
    </div>
  )
}

export default function ActiveScreen() {
  const navigate = useNavigate()
  const { config, currentSet, phase, timeLeft, isRunning, isComplete, tick, togglePause, reset, start, addSets } = useWorkoutStore()
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false)
  const [selectedSets, setSelectedSets] = useState<number | null>(null)
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false)
  const [tempKey, setTempKey] = useState(localStorage.getItem('gemini_api_key') || '')
  const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '')
  const [motivationQuote, setMotivationQuote] = useState('“Push through it”')
  const [prepCountdown, setPrepCountdown] = useState<number | null>(3)
  const prevPhaseRef = useRef<string | null>(null)
  const prevSetRef = useRef<number | null>(null)
  const hasStartedRef = useRef(false)

  useEffect(() => {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true
    }
  }, [])

  useEffect(() => {
    if (prepCountdown === null) return

    if (prepCountdown > 0) {
      // Play timerstarting.mp3 when the countdown starts
      if (prepCountdown === 3) {
        playPrepCountdown()
      }
      const timer = setTimeout(() => {
        setPrepCountdown(prepCountdown - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else {
      // Countdown is 0 -> GO!
      start()
      const timer = setTimeout(() => {
        setPrepCountdown(null) // Hide countdown overlay
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [prepCountdown])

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
    const id = setInterval(() => {
      tick()
      playSecondTick()
    }, 1000)
    return () => clearInterval(id)
  }, [isRunning, isComplete, tick])

  useEffect(() => {
    const fetchQuote = async () => {
      if (apiKey) {
        try {
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `Generate a single short, highly motivational workout quote (under 10 words, no quotes, plain text) for a fitness app. The user is in the '${phase}' phase (options: set, rest) of Set ${currentSet} out of ${config.sets}. Style: punchy, pixel-art retro vibe. Encourage them directly.`
                }]
              }]
            })
          })
          const data = await response.json()
          if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
            setMotivationQuote(data.candidates[0].content.parts[0].text.trim())
            return
          }
        } catch (e) {
          console.error(e)
        }
      }

      // Fallback
      const setQuotes = [
        '“Sweat more, burn more”',
        '“No pain, no gain”',
        '“Push through it”',
        '“One more rep”',
        '“Stay focused, stay strong”',
        '“Make it count”'
      ]
      const restQuotes = [
        '“You are doing great! Breathe in & out”',
        '“Breathe deeply. Inhale strength”',
        '“Recharge. Next set is coming”',
        '“Hydrate & prepare your mind”',
        '“Breathe. You earned this rest”'
      ]
      const list = phase === 'set' ? setQuotes : restQuotes
      const randomQuote = list[Math.floor(Math.random() * list.length)]
      setMotivationQuote(randomQuote)
    }

    fetchQuote()
  }, [phase, currentSet, apiKey, config.sets])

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
          <p className="font-doto text-muted text-[14px] font-black uppercase mb-2">Workout Complete</p>
          <h1 className="font-gothic text-text-primary text-[28px] tracking-tight leading-tight">
            {config.name || 'My Workout'}
          </h1>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <p className="font-gothic text-[24px] text-text-primary">{mins}:{String(secs).padStart(2, '0')}</p>
            <p className="font-doto text-muted text-[12px] font-black uppercase mt-1">Duration</p>
          </div>
          <div className="w-px bg-container" />
          <div className="text-center">
            <p className="font-gothic text-[24px] text-text-primary">{totalSets}</p>
            <p className="font-doto text-muted text-[12px] font-black uppercase mt-1">Sets Done</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 w-[351px]">
          <button
            onClick={() => { reset(); hasStartedRef.current = false; setPrepCountdown(3); }}
            className="w-full py-3 rounded-none font-gothic text-text-primary text-[18px] tracking-tight active:scale-95 transition-transform bg-gradient-accent"
          >
            Repeat Workout
          </button>
          <button
            onClick={() => { reset(); navigate('/setup') }}
            className="w-full py-3 rounded-none font-gothic text-muted text-[15px] bg-container active:scale-95 transition-transform"
          >
            Back to Setup
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-bg overflow-hidden justify-between pb-10">
      {/* Header */}
      <div className="flex items-center gap-2 px-5 pt-6 pb-2 border-b border-container select-none">
        <button
          onClick={() => navigate('/setup')}
          className="text-text-primary active:scale-90 transition-transform flex items-center justify-center"
          aria-label="Back"
        >
          <ChevronLeftIcon className="text-text-primary w-6 h-6 select-none" />
        </button>

        <motion.h1
          key={config.name}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="font-gothic text-text-primary text-[18px] tracking-tight leading-none"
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
              <div className="flex flex-col items-center gap-1 min-h-[48px] justify-center">
                <p className="font-gothic text-text-primary text-[18px] text-center px-4 leading-[23px]">
                  {motivationQuote}
                </p>
                <button
                  onClick={() => setIsKeyModalOpen(true)}
                  className="font-doto text-[10px] text-muted hover:text-text-primary transition-colors flex items-center gap-1.5 mt-1 select-none"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${apiKey ? 'bg-green-500 animate-pulse' : 'bg-muted opacity-40'}`} />
                  {apiKey ? 'AI Active' : 'Offline Generator'}
                </button>
              </div>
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
              <div className="flex flex-col items-center gap-1 min-h-[48px] justify-center">
                <p className="font-gothic text-text-primary text-[18px] text-center px-4 leading-[23px]">
                  {motivationQuote}
                </p>
                <button
                  onClick={() => setIsKeyModalOpen(true)}
                  className="font-doto text-[10px] text-muted hover:text-text-primary transition-colors flex items-center gap-1.5 mt-1 select-none"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${apiKey ? 'bg-green-500 animate-pulse' : 'bg-muted opacity-40'}`} />
                  {apiKey ? 'AI Active' : 'Offline Generator'}
                </button>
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
            onClick={() => { reset(); hasStartedRef.current = false; setPrepCountdown(3); }}
            className="w-12 h-12 rounded-none bg-control flex items-center justify-center active:scale-90 transition-transform"
          >
            <RepeatIcon className="text-text-secondary w-6 h-6 select-none" />
          </button>
          <span className="font-doto text-text-secondary text-[12px] font-black">Reset</span>
        </div>

        {/* Play/Pause Button */}
        <motion.button
          onClick={togglePause}
          whileTap={{ scale: 0.9 }}
          className="w-[88px] h-[88px] rounded-none flex items-center justify-center active:scale-95 transition-transform bg-gradient-accent"
        >
          {isRunning ? (
            <PauseIcon className="text-white w-11 h-11 select-none" />
          ) : (
            <PlayIcon className="text-white w-11 h-11 select-none" />
          )}
        </motion.button>

        {/* Add More Button */}
        <div className="flex flex-col items-center gap-2 w-16">
          <button
            onClick={() => {
              setSelectedSets(null);
              setIsBottomSheetOpen(true);
            }}
            className="w-12 h-12 rounded-none bg-control flex items-center justify-center active:scale-90 transition-transform"
          >
            <AddIcon className="text-text-secondary w-6 h-6 select-none" />
          </button>
          <span className="font-doto text-text-secondary text-[12px] font-black">Add More</span>
        </div>
      </div>

      {/* Bottom Sheet */}
      <AnimatePresence>
        {isBottomSheetOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBottomSheetOpen(false)}
              className="absolute inset-0 bg-[#000] z-40"
            />

            {/* Bottom Sheet Container */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="absolute bottom-0 left-0 right-0 bg-[#131313] border-t border-[#2b2b2b] z-50 px-5 pt-6 pb-8 flex flex-col gap-6"
            >
              {/* Drag Indicator handle */}
              <div className="w-12 h-1 bg-[#2b2b2b] rounded-full mx-auto" />

              {/* Title & Close Button Header */}
              <div className="flex items-start justify-between w-full">
                <div className="flex flex-col gap-1">
                  <h2 className="font-gothic text-text-primary text-[20px] tracking-tight">
                    Add More Sets
                  </h2>
                  <p className="font-doto text-text-secondary text-[12px] opacity-60">
                    Select the number of sets to add to this workout.
                  </p>
                </div>
                <button
                  onClick={() => setIsBottomSheetOpen(false)}
                  className="text-text-secondary opacity-60 hover:opacity-100 transition-opacity p-1 active:scale-95 transition-transform"
                  aria-label="Close"
                >
                  <CloseIcon className="w-6 h-6 select-none" />
                </button>
              </div>

              {/* Grid of set choices */}
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6].map((num) => {
                  const active = selectedSets === num
                  return (
                    <motion.button
                      key={num}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedSets(num)}
                      className={`h-[50px] font-gothic text-[16px] flex items-center justify-center transition-all relative overflow-hidden ${active
                        ? 'bg-gradient-accent text-text-primary bg-texture'
                        : 'bg-[#0a0a0a] text-text-primary opacity-40'
                        }`}
                    >
                      <span className="relative z-10">+{num} {num === 1 ? 'Set' : 'Sets'}</span>
                    </motion.button>
                  )
                })}
              </div>

              {/* Confirm (CTA) Button */}
              {selectedSets !== null && (
                <button
                  onClick={() => {
                    addSets(selectedSets);
                    setIsBottomSheetOpen(false);
                    setSelectedSets(null);
                  }}
                  className="w-full h-12 bg-gradient-accent text-text-primary font-gothic text-[16px] tracking-tight active:scale-95 transition-transform"
                >
                  Add {selectedSets} {selectedSets === 1 ? 'Set' : 'Sets'}
                </button>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* API Key Settings Modal */}
      <AnimatePresence>
        {isKeyModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsKeyModalOpen(false)}
              className="absolute inset-0 bg-[#000] z-40"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] bg-[#131313] border border-[#2b2b2b] z-50 p-6 flex flex-col gap-4 select-none"
            >
              <div className="flex justify-between items-center w-full">
                <h3 className="font-gothic text-text-primary text-[16px] tracking-tight">
                  Gemini AI Settings
                </h3>
                <button
                  onClick={() => setIsKeyModalOpen(false)}
                  className="text-text-secondary opacity-60 hover:opacity-100"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>

              <p className="font-doto text-text-secondary text-[12px] opacity-60 leading-normal">
                Enter your Gemini API Key to generate real-time dynamic motivation sentences tailored to your workout.
              </p>

              <div className="input-container h-10 px-3 !w-full">
                <input
                  type="password"
                  placeholder="Gemini API Key"
                  value={tempKey}
                  onChange={(e) => setTempKey(e.target.value)}
                  className="w-full bg-transparent text-text-primary font-doto text-[12px] outline-none"
                />
              </div>

              <div className="flex gap-2 w-full mt-2">
                <button
                  onClick={() => {
                    localStorage.removeItem('gemini_api_key');
                    setTempKey('');
                    setApiKey('');
                    setIsKeyModalOpen(false);
                  }}
                  className="flex-1 h-9 bg-container text-muted font-gothic text-[13px]"
                >
                  Clear Key
                </button>
                <button
                  onClick={() => {
                    if (tempKey.trim()) {
                      localStorage.setItem('gemini_api_key', tempKey.trim());
                      setApiKey(tempKey.trim());
                    }
                    setIsKeyModalOpen(false);
                  }}
                  className="flex-1 h-9 bg-gradient-accent text-text-primary font-gothic text-[13px]"
                >
                  Save Key
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Visual Prep Countdown Overlay */}
      <AnimatePresence>
        {prepCountdown !== null && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            animate={{ opacity: prepCountdown === 0 ? 0 : 1 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-[#0A0A0A] z-[100] flex flex-col items-center justify-center select-none"
          >
            <div className="flex flex-col items-center gap-4 text-center">
              <p className="font-doto text-text-secondary text-[14px] uppercase tracking-widest opacity-60">
                Get Ready
              </p>
              <AnimatePresence mode="wait">
                <motion.div
                  key={prepCountdown}
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="font-gothic text-text-primary text-[100px] leading-none"
                >
                  {prepCountdown === 0 ? "GO!" : prepCountdown}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
