import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import SplashScreen from './screens/SplashScreen'
import SetupScreen from './screens/SetupScreen'
import ActiveScreen from './screens/ActiveScreen'

export default function App() {
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const checkDevice = () => {
      setIsDesktop(window.innerWidth > 500)
    }
    checkDevice()
    window.addEventListener('resize', checkDevice)
    return () => window.removeEventListener('resize', checkDevice)
  }, [])

  if (isDesktop) {
    return (
      <div className="min-h-screen bg-[#131313] flex flex-col items-center justify-center text-center p-6 select-none">
        <div className="max-w-md w-full bg-[#0A0A0A]/60 border border-[#DC5710]/20 rounded-2xl p-8 backdrop-blur-md flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#A21617] to-[#DC5710] flex items-center justify-center text-3xl shadow-lg">
            🔥
          </div>
          <h1 className="font-gothic text-3xl text-[#F0E5C2]">FitState</h1>
          <p className="font-doto text-sm text-[#878787] leading-relaxed">
            This app is best experienced on mobile devices.<br/>Please scan the QR code to open it on your phone.
          </p>
          <div className="p-3 bg-white rounded-xl shadow-md border border-white/10">
            <img 
              src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://fit-state.vercel.app/"
              alt="https://fit-state.vercel.app/"
              className="w-[180px] h-[180px]"
            />
          </div>
          <span className="font-gothic text-xs text-[#DC5710]/60 tracking-wider">
            https://fit-state.vercel.app/
          </span>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/setup" element={<SetupScreen />} />
        <Route path="/active" element={<ActiveScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
