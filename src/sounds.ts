import { Howl } from 'howler'

const tickSound = new Howl({
  src: ['/duration-sound.mp3'],
  volume: 0.3,
  html5: false, // Use Web Audio API for ultra-low latency click sounds
})

const prepCountdownSound = new Howl({
  src: ['/timerstarting.mp3'],
  volume: 0.5,
  html5: false,
})

export const secondTickSound = new Howl({
  src: ['/second.mp3?v=2'],
  volume: 0.4,
  html5: false,
})

function createAudioContext() {
  return new (window.AudioContext || (window as any).webkitAudioContext)()
}

export function playPrepCountdown() {
  try {
    prepCountdownSound.stop()
    prepCountdownSound.play()
  } catch {}
}

export function playSecondTick() {
  try {
    secondTickSound.stop()
    secondTickSound.play()
  } catch {}
}


export function playTick() {
  try {
    tickSound.stop()
    tickSound.play()
  } catch {}
}

export function playBeep(freq = 880, duration = 0.15, volume = 0.3) {
  try {
    const ctx = createAudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = freq
    osc.type = 'sine'
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  } catch {}
}

export function playCountdown() {
  // 3-2-1 beeps
  [0, 0.35, 0.7].forEach((t, i) => {
    setTimeout(() => playBeep(i === 2 ? 1320 : 880, 0.18, 0.4), t * 1000)
  })
}

export function playRestStart() {
  // Soft descending tone — calming
  playBeep(660, 0.4, 0.25)
  setTimeout(() => playBeep(528, 0.5, 0.2), 300)
}

export function playSetStart() {
  // Punchy ascending — energising
  playBeep(880, 0.12, 0.3)
  setTimeout(() => playBeep(1100, 0.15, 0.35), 120)
}

export function playComplete() {
  [0, 150, 300, 500].forEach((t, i) => {
    const freqs = [880, 1100, 1320, 1760]
    setTimeout(() => playBeep(freqs[i], 0.3, 0.4), t)
  })
}
