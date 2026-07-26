import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import lottie from 'lottie-web'

function RightArrowIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M8 22V26H40V22H8ZM32 26V30H36V26H32ZM28 30V34H32V30H28ZM24 34V38H28V34H24ZM32 22V18H36V22H32Z" fill="currentColor" />
      <path d="M28 30V14H32V30H28ZM24 34V10H28V34H24Z" fill="currentColor" />
    </svg>
  )
}

export default function SplashScreen() {
  const navigate = useNavigate()
  const fireRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let isDestroyed = false
    let fireAnim: any

    fetch('/fire-animation.json')
      .then((res) => res.json())
      .then((data) => {
        if (isDestroyed || !fireRef.current) return
        fireRef.current.innerHTML = ''
        fireAnim = lottie.loadAnimation({
          container: fireRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: data,
        })
      })
      .catch((err) => console.error('Failed to load fire animation:', err))

    return () => {
      isDestroyed = true
      if (fireAnim) fireAnim.destroy()
    }
  }, [])

  return (
    <div className="relative flex flex-col h-full bg-[#131313] overflow-hidden items-center justify-between pt-16 pb-[100px]">
      {/* Animating Background WebM Gradient */}
      <img
        src="/gradient-img.svg"
        className="absolute w-full h-[400px] bottom-0 left-0 pointer-events-none object-cover z-0 select-none mix-blend-screen"
      />

      {/* Top spacing area for mobile status bar */}
      <div className="h-10" />

      {/* Main Content Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center justify-center gap-12 z-10 w-[351px]"
      >
        {/* Logo and Tagline */}
        <div className="flex flex-col items-center gap-6 h-[162px] justify-between">
          <div ref={fireRef} className="w-[75px] h-[128px] object-contain select-none" />
          <p className="font-doto text-[#EDEDED] text-[14px] font-black tracking-normal text-center leading-[18px]">
            Burn your calories now!!
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={() => navigate('/setup')}
          className="btn-primary"
        >
          <span className="relative z-10">Start Timer</span>
          <RightArrowIcon className="w-6 h-6 select-none relative z-10" />
        </button>
      </motion.div>

      {/* Bottom spacer for home indicator */}
      <div className="h-6" />
    </div>
  )
}

