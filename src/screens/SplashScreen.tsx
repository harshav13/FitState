import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'

export default function SplashScreen() {
  const navigate = useNavigate()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    if (!ctx) return
    let frame = 0
    let raf: number

    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    const W = canvas.width
    const H = canvas.height

    function noise(t: number) {
      return Math.sin(t * 1.3) * 0.5 + Math.sin(t * 2.1) * 0.3 + Math.sin(t * 0.7) * 0.2
    }

    function draw() {
      ctx.clearRect(0, 0, W, H)
      const t = frame * 0.007
      const cx = W / 2 + noise(t * 0.8) * 25
      const cy = H * 0.78 + noise(t * 0.6 + 1) * 18
      const pts = 10
      const baseR = W * 0.55

      ctx.beginPath()
      for (let i = 0; i <= pts * 4; i++) {
        const angle = (i / (pts * 4)) * Math.PI * 2
        const r = baseR * (1 + 0.2 * noise(t + angle * 1.8) + 0.08 * noise(t * 1.5 + angle * 3))
        const x = cx + Math.cos(angle) * r
        const y = cy + Math.sin(angle) * r * 0.52
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.closePath()

      const grad = ctx.createRadialGradient(cx, cy - 30, 0, cx, cy + 10, baseR * 1.15)
      grad.addColorStop(0, 'rgba(220, 100, 16, 0.9)')
      grad.addColorStop(0.4, 'rgba(200, 50, 20, 0.75)')
      grad.addColorStop(0.75, 'rgba(140, 15, 15, 0.5)')
      grad.addColorStop(1, 'rgba(80, 5, 5, 0)')
      ctx.fillStyle = grad
      ctx.fill()

      frame++
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="relative flex flex-col h-full bg-bg overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute bottom-0 left-0 w-full h-[60%] pointer-events-none"
        style={{ mixBlendMode: 'screen' }}
      />

      <div className="relative z-10 flex flex-col items-center justify-center flex-1 pb-40 gap-4">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 16, delay: 0.15 }}
          className="text-[130px] leading-none select-none"
          style={{ filter: 'drop-shadow(0 8px 32px rgba(220,87,16,0.5))' }}
        >
          🔥
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="font-doto text-muted text-[13px] tracking-[-0.5px] text-center"
        >
          Burn your calories now!!
        </motion.p>
      </div>

      <motion.div
        className="absolute bottom-14 left-5 right-5 z-20"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, type: 'spring', stiffness: 180, damping: 20 }}
      >
        <button
          onClick={() => navigate('/setup')}
          className="w-full flex items-center justify-center gap-3 py-[17px] rounded-2xl font-gothic text-cream text-[18px] tracking-tight relative overflow-hidden active:scale-95 transition-transform"
          style={{
            background: 'linear-gradient(90deg, #dc5710 0%, #a21617 100%)',
            boxShadow: '0 0 32px rgba(220,87,16,0.45), 0 0 64px rgba(220,87,16,0.2)',
          }}
        >
          <div className="absolute inset-0 opacity-[0.15]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='3' height='3'%3E%3Ccircle cx='1' cy='1' r='0.7' fill='white'/%3E%3C/svg%3E")`,
              backgroundSize: '3px 3px'
            }}
          />
          <span className="relative">Set Your Timer</span>
          <span className="relative text-[20px]">→</span>
        </button>
      </motion.div>
    </div>
  )
}
