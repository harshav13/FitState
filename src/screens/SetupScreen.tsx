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
    <div className="flex flex-col h-full bg-[#131313] items-center overflow-hidden pt-16 px-5 relative">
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
                className="w-full bg-transparent text-[#F0E5C2] font-gothic text-[14px] placeholder:text-[#878787] outline-none"
              />
            </div>
          </div>

          <div className="h-[1px] bg-[#0A0A0A] w-full" />

          {/* Set Duration */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Each “Set” duration
            </label>
            <div className="duration-picker-container">
              {/* Fade overlays */}
              <div className="absolute top-0 left-0 right-0 h-[24px] pointer-events-none z-10"
                style={{ background: 'linear-gradient(to bottom, #0a0a0a, transparent)' }} />
              <div className="absolute bottom-0 left-0 right-0 h-[24px] pointer-events-none z-10"
                style={{ background: 'linear-gradient(to top, #0a0a0a, transparent)' }} />
              
              <div className="flex items-center justify-center font-gothic text-[48px] leading-none gap-2">
                <span className="text-[#878787] w-[80px] text-center select-none">00</span>
                <span className="text-[#878787] select-none px-2">:</span>
                <ScrollPicker value={setMin} min={0} max={59} onChange={setSetMin} className="w-[80px]" />
                <span className="text-[#878787] select-none px-2">:</span>
                <ScrollPicker value={setSec} min={0} max={59} onChange={setSetSec} className="w-[80px]" />
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-[#0A0A0A] w-full" />

          {/* Rest Duration */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Rest between “Sets”
            </label>
            <div className="duration-picker-container">
              {/* Fade overlays */}
              <div className="absolute top-0 left-0 right-0 h-[24px] pointer-events-none z-10"
                style={{ background: 'linear-gradient(to bottom, #0a0a0a, transparent)' }} />
              <div className="absolute bottom-0 left-0 right-0 h-[24px] pointer-events-none z-10"
                style={{ background: 'linear-gradient(to top, #0a0a0a, transparent)' }} />
              
              <div className="flex items-center justify-center font-gothic text-[48px] leading-none gap-2">
                <span className="text-[#878787] w-[80px] text-center select-none">00</span>
                <span className="text-[#878787] select-none px-2">:</span>
                <ScrollPicker value={restMin} min={0} max={59} onChange={setRestMin} className="w-[80px]" />
                <span className="text-[#878787] select-none px-2">:</span>
                <ScrollPicker value={restSec} min={0} max={59} onChange={setRestSec} className="w-[80px]" />
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-[#0A0A0A] w-full" />

          {/* Number of Sets */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Number of “Sets”
            </label>
            <div className="flex gap-[10px] justify-between items-center w-full">
              {setOptions.map((n) => {
                const active = sets === n
                return (
                  <motion.button
                    key={n}
                    onClick={() => setSets(n)}
                    whileTap={{ scale: 0.92 }}
                    className={`h-[35px] flex-1 flex items-center justify-center rounded-none font-gothic text-[18px] transition-all relative overflow-hidden ${
                      active ? 'bg-texture' : ''
                    }`}
                    style={
                      active
                        ? {
                          background: 'linear-gradient(270deg, #A21617 0%, #DC5710 100%)',
                          color: '#F0E5C2',
                        }
                        : {
                          background: '#0A0A0A',
                          color: '#F0E5C2',
                          opacity: 0.4
                        }
                    }
                  >
                    <span className="relative z-10">{n} x</span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <div className="h-[1px] bg-[#0A0A0A] w-full" />

          {/* Total Time */}
          <div className="flex flex-col gap-3">
            <label className="label-doto">
              Total time (including “Rest”)
            </label>
            <div className="total-time-container">
              <span className="font-gothic text-[#F0E5C2] text-[32px] tracking-tight">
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
            className="fixed bottom-0 left-0 right-0 z-20 flex justify-center pb-6 pt-8 bg-gradient-to-t from-[#131313] via-[#131313]/90 to-transparent backdrop-blur-md"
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
