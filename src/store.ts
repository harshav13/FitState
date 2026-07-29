import { create } from 'zustand'

export interface WorkoutConfig {
  name: string
  setDuration: number   // seconds
  restDuration: number  // seconds
  sets: number
}

type Phase = 'set' | 'rest'

interface WorkoutState {
  config: WorkoutConfig
  currentSet: number
  phase: Phase
  timeLeft: number
  isRunning: boolean
  isComplete: boolean
  setConfig: (c: WorkoutConfig) => void
  addSets: (num: number) => void
  tick: () => void
  togglePause: () => void
  reset: () => void
  start: () => void
}

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  config: { name: '', setDuration: 45, restDuration: 20, sets: 3 },
  currentSet: 1,
  phase: 'set',
  timeLeft: 45,
  isRunning: false,
  isComplete: false,

  setConfig: (c) => set({ config: c, timeLeft: c.setDuration, currentSet: 1, phase: 'set', isComplete: false }),

  addSets: (num) => set((s) => ({
    config: { ...s.config, sets: s.config.sets + num }
  })),

  start: () => {
    const { config } = get()
    set({ timeLeft: config.setDuration, currentSet: 1, phase: 'set', isRunning: true, isComplete: false })
  },

  tick: () => {
    const { timeLeft, phase, currentSet, config } = get()
    if (timeLeft > 1) {
      set({ timeLeft: timeLeft - 1 })
    } else {
      // transition
      if (phase === 'set') {
        if (currentSet < config.sets) {
          set({ phase: 'rest', timeLeft: config.restDuration })
        } else {
          set({ isRunning: false, isComplete: true })
        }
      } else {
        set({ phase: 'set', currentSet: currentSet + 1, timeLeft: config.setDuration })
      }
    }
  },

  togglePause: () => set((s) => ({ isRunning: !s.isRunning })),

  reset: () => {
    const { config } = get()
    set({ currentSet: 1, phase: 'set', timeLeft: config.setDuration, isRunning: false, isComplete: false })
  },
}))
