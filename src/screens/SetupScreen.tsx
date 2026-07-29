import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import ScrollPicker from '../components/ScrollPicker'
import { useWorkoutStore } from '../store'

function RightArrowIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M8 22V26H40V22H8ZM32 26V30H36V26H32ZM28 30V34H32V30H28ZM24 34V38H28V34H24ZM32 22V18H36V22H32Z" fill="currentColor" />
      <path d="M28 30V14H32V30H28ZM24 34V10H28V34H24Z" fill="currentColor" />
    </svg>
  )
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M16 26V22H20V26H16ZM20 22V18H24V22H20ZM20 30V26H24V30H20ZM24 18V14H28V18H24ZM24 34V30H28V34H24ZM28 14V10H32V14H28ZM28 38V34H32V38H28Z" fill="currentColor" />
    </svg>
  )
}

export default function SetupScreen() {
  const navigate = useNavigate()
  const setConfig = useWorkoutStore((s) => s.setConfig)

  const [name, setName] = useState('')
  const [setMin, setSetMin] = useState(0)
  const [setSec, setSetSec] = useState(45)
  const [restMin, setRestMin] = useState(0)
  const [restSec, setRestSec] = useState(20)
  const [sets, setSets] = useState<number | null>(null)

  const setDuration = setMin * 60 + setSec
  const restDuration = restMin * 60 + restSec
  const totalSeconds = sets !== null ? (setDuration * sets + restDuration * (sets - 1)) : 0
  const totalMin = Math.floor(totalSeconds / 60)
  const totalSec = totalSeconds % 60

  const handleStart = () => {
    if (sets === null) return
    const config = {
      name: name || 'My Workout',
      setDuration,
      restDuration,
      sets,
    }
    setConfig(config)
    navigate('/active')
  }

  const setOptions = [1, 2, 3, 4, 5, 6]

  return (
    <div className="flex flex-col h-full bg-bg items-center overflow-hidden pt-2 px-5 relative">
      {/* Header */}
      <div className="w-[350px] flex items-center gap-2 pb-2 pt-6 select-none">
        <button
          onClick={() => navigate('/')}
          className="text-text-primary active:scale-90 transition-transform flex items-center justify-center"
          aria-label="Back"
        >
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <h1 className="font-gothic text-text-primary text-[18px] tracking-tight leading-none">
          Workout Timer
        </h1>
      </div>

      {/* Divider */}
      <div className="h-[1px] bg-container w-full" />

      {/* Scrollable Setup Panel */}
      <div className="w-full flex-1 overflow-y-auto flex flex-col items-center no-scrollbar pb-28 pt-2">
        <div className="w-[350px] flex flex-col gap-6">
          {/* Workout Name */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Exercise Name
            </label>
            <div className="input-container">
              <input
                type="text"
                placeholder="e.g. Push-ups"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent text-text-primary font-gothic text-[14px] placeholder:text-muted outline-none"
              />
            </div>
          </div>

          <div className="h-[1px] bg-container w-full" />

          {/* Set Duration */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Each set duration
            </label>
            <div className="duration-picker-container">
              {/* Fade overlays */}
              <div className="absolute top-0 left-0 right-0 h-[24px] pointer-events-none z-10 bg-gradient-to-b from-container to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-[24px] pointer-events-none z-10 bg-gradient-to-t from-container to-transparent" />

              <div className="flex items-center justify-center font-gothic text-[48px] leading-none gap-2">
                <span className="text-muted w-[80px] text-center select-none">00</span>
                <span className="text-muted select-none px-2">:</span>
                <ScrollPicker value={setMin} min={0} max={59} onChange={setSetMin} className="w-[80px]" />
                <span className="text-muted select-none px-2">:</span>
                <ScrollPicker value={setSec} min={0} max={59} onChange={setSetSec} className="w-[80px]" />
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-container w-full" />

          {/* Rest Duration */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Rest between sets
            </label>
            <div className="duration-picker-container">
              {/* Fade overlays */}
              <div className="absolute top-0 left-0 right-0 h-[24px] pointer-events-none z-10 bg-gradient-to-b from-container to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-[24px] pointer-events-none z-10 bg-gradient-to-t from-container to-transparent" />

              <div className="flex items-center justify-center font-gothic text-[48px] leading-none gap-2">
                <span className="text-muted w-[80px] text-center select-none">00</span>
                <span className="text-muted select-none px-2">:</span>
                <ScrollPicker value={restMin} min={0} max={59} onChange={setRestMin} className="w-[80px]" />
                <span className="text-muted select-none px-2">:</span>
                <ScrollPicker value={restSec} min={0} max={59} onChange={setRestSec} className="w-[80px]" />
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-container w-full" />

          {/* Number of Sets */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Number of sets
            </label>
            <div className="flex gap-[10px] justify-between items-center w-full">
              {setOptions.map((n) => {
                const active = sets === n
                return (
                  <motion.button
                    key={n}
                    onClick={() => setSets(n)}
                    whileTap={{ scale: 0.92 }}
                    className={`h-[35px] flex-1 flex items-center justify-center rounded-none font-gothic text-[18px] transition-all relative overflow-hidden ${active ? 'bg-gradient-accent text-text-primary bg-texture' : 'bg-container text-text-primary opacity-40'
                      }`}
                  >
                    <span className="relative z-10">{n} x</span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <div className="h-[1px] bg-container w-full" />

          {/* Total Time */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Total time (including rest)
            </label>
            <div className="total-time-container">
              <span className="font-gothic text-text-primary text-[32px] tracking-tight">
                {totalMin}:{String(totalSec).padStart(2, '0')} min.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Get Started Button */}
      <AnimatePresence>
        {sets !== null && (
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-20 flex justify-center pb-6 pt-8 bg-gradient-to-t from-bg via-bg/90 to-transparent backdrop-blur-md"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <button
              onClick={handleStart}
              disabled={setDuration === 0}
              className="btn-primary"
            >
              <span className="relative z-10">Get Started</span>
              <RightArrowIcon className="w-6 h-6 select-none relative z-10" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
