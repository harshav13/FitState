import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import ScrollPicker from '../components/ScrollPicker'
import { useWorkoutStore } from '../store'

export default function SetupScreen() {
  const navigate = useNavigate()
  const setConfig = useWorkoutStore((s) => s.setConfig)

  const [name, setName] = useState('')
  const [setMin, setSetMin] = useState(0)
  const [setSec, setSetSec] = useState(45)
  const [restMin, setRestMin] = useState(0)
  const [restSec, setRestSec] = useState(20)
  const [sets, setSets] = useState(3)

  const setDuration = setMin * 60 + setSec
  const restDuration = restMin * 60 + restSec
  const totalSeconds = setDuration * sets + restDuration * (sets - 1)
  const totalMin = Math.floor(totalSeconds / 60)
  const totalSec = totalSeconds % 60

  const handleStart = () => {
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
    <div className="flex flex-col h-full bg-bg overflow-y-auto px-5 pb-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-7 pt-14"
      >
        {/* Workout Name */}
        <div className="flex flex-col gap-2">
          <label className="text-text-secondary text-[13px] font-medium">Name this timer</label>
          <input
            type="text"
            placeholder="e.g. Upper Body"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface rounded-xl px-4 py-4 text-text-primary text-[15px] font-medium placeholder:text-muted border border-transparent focus:border-orange-fire/40 outline-none transition-colors"
          />
        </div>

        {/* Set Duration */}
        <div className="flex flex-col gap-3">
          <label className="text-text-secondary text-[13px] font-medium">Each "Set" duration</label>
          <div className="relative overflow-hidden rounded-xl" style={{ background: '#1a1a1a' }}>
            {/* Gradient overlays for fade effect */}
            <div className="absolute top-0 left-0 right-0 h-[60px] z-10 pointer-events-none"
              style={{ background: 'linear-gradient(to bottom, #1a1a1a, transparent)' }} />
            <div className="absolute bottom-0 left-0 right-0 h-[60px] z-10 pointer-events-none"
              style={{ background: 'linear-gradient(to top, #1a1a1a, transparent)' }} />
            {/* Active line indicators */}
            <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 h-[1px] bg-orange-fire/20 z-10 pointer-events-none" />

            <div className="flex items-center justify-center gap-1 px-4 py-2">
              <ScrollPicker value={setMin} min={0} max={59} onChange={setSetMin} />
              <span className="text-[42px] font-black text-[#3a3a3a] mb-1 select-none">:</span>
              <ScrollPicker value={setSec} min={0} max={59} onChange={setSetSec} />
              <span className="text-[42px] font-black text-[#3a3a3a] mb-1 select-none opacity-0">:</span>
              <div className="w-[72px]" />
            </div>
          </div>
        </div>

        {/* Rest Duration */}
        <div className="flex flex-col gap-3">
          <label className="text-text-secondary text-[13px] font-medium">Rest between "Sets"</label>
          <div className="relative overflow-hidden rounded-xl" style={{ background: '#1a1a1a' }}>
            <div className="absolute top-0 left-0 right-0 h-[60px] z-10 pointer-events-none"
              style={{ background: 'linear-gradient(to bottom, #1a1a1a, transparent)' }} />
            <div className="absolute bottom-0 left-0 right-0 h-[60px] z-10 pointer-events-none"
              style={{ background: 'linear-gradient(to top, #1a1a1a, transparent)' }} />
            <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 h-[1px] bg-orange-fire/20 z-10 pointer-events-none" />

            <div className="flex items-center justify-center gap-1 px-4 py-2">
              <ScrollPicker value={restMin} min={0} max={59} onChange={setRestMin} />
              <span className="text-[42px] font-black text-[#3a3a3a] mb-1 select-none">:</span>
              <ScrollPicker value={restSec} min={0} max={59} onChange={setRestSec} />
              <span className="text-[42px] font-black text-[#3a3a3a] mb-1 select-none opacity-0">:</span>
              <div className="w-[72px]" />
            </div>
          </div>
        </div>

        {/* Number of Sets */}
        <div className="flex flex-col gap-3">
          <label className="text-text-secondary text-[13px] font-medium">Number of "Sets"</label>
          <div className="flex gap-2 flex-wrap">
            {setOptions.map((n) => (
              <motion.button
                key={n}
                onClick={() => setSets(n)}
                whileTap={{ scale: 0.9 }}
                className="px-4 py-2 rounded-lg text-[15px] font-bold transition-all"
                style={
                  sets === n
                    ? { background: 'linear-gradient(135deg, #dc5710, #a21617)', color: '#fff', boxShadow: '0 0 16px rgba(220,87,16,0.4)' }
                    : { background: '#1e1e1e', color: '#888' }
                }
              >
                {n}x
              </motion.button>
            ))}
          </div>
        </div>

        {/* Total Time */}
        <div className="flex flex-col gap-2">
          <label className="text-text-secondary text-[13px] font-medium">Total time (including "Rest")</label>
          <div className="bg-surface rounded-xl px-4 py-4 flex items-center gap-3">
            <span className="text-[24px]">⏳</span>
            <span className="text-text-primary text-[22px] font-black tracking-tight">
              {totalMin}:{String(totalSec).padStart(2, '0')} min.
            </span>
          </div>
        </div>
      </motion.div>

      {/* Start Button */}
      <motion.div
        className="mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <button
          onClick={handleStart}
          disabled={setDuration === 0}
          className="w-full flex items-center justify-center gap-3 py-[17px] rounded-2xl font-gothic text-cream text-[18px] tracking-tight relative overflow-hidden active:scale-95 transition-transform disabled:opacity-40"
          style={{
            background: 'linear-gradient(90deg, #dc5710 0%, #a21617 100%)',
            boxShadow: '0 0 32px rgba(220,87,16,0.4)',
          }}
        >
          <div className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='3' height='3'%3E%3Ccircle cx='1' cy='1' r='0.7' fill='white'/%3E%3C/svg%3E")`,
              backgroundSize: '3px 3px'
            }}
          />
          <span className="relative">Start Timer</span>
          <span className="relative text-[20px]">→</span>
        </button>
      </motion.div>
    </div>
  )
}
