import { useRef, useEffect, useCallback } from 'react'
import { playTick } from '../sounds'

interface Props {
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  pad?: number
  className?: string
}

export default function ScrollPicker({ value, min, max, onChange, pad = 2, className = 'w-[80px]' }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const lastValueRef = useRef(value)
  const isScrollingRef = useRef(false)
  const ITEM_H = 60

  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i)

  const scrollToValue = useCallback((v: number, smooth = false) => {
    const el = containerRef.current
    if (!el) return
    const idx = v - min
    el.scrollTo({ top: idx * ITEM_H, behavior: smooth ? 'smooth' : 'instant' })
  }, [min])

  useEffect(() => {
    scrollToValue(value)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    let timeout: ReturnType<typeof setTimeout>

    const onScroll = () => {
      isScrollingRef.current = true
      clearTimeout(timeout)
      const idx = Math.round(el.scrollTop / ITEM_H)
      const newVal = Math.min(max, Math.max(min, min + idx))

      if (newVal !== lastValueRef.current) {
        lastValueRef.current = newVal
        playTick()
        onChange(newVal)
      }

      timeout = setTimeout(() => {
        isScrollingRef.current = false
        scrollToValue(newVal, true)
      }, 150)
    }

    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      clearTimeout(timeout)
    }
  }, [min, max, onChange, scrollToValue])

  return (
    <div
      ref={containerRef}
      className={`picker-column ${className}`}
      style={{ height: `${ITEM_H * 3}px` }}
    >
      {/* padding top/bottom so first/last items can center */}
      <div style={{ height: ITEM_H }} />
      {values.map((v) => {
        const diff = Math.abs(v - value)
        const cls = diff === 0 ? 'active' : diff === 1 ? 'near' : ''
        return (
          <div
            key={v}
            className={`picker-item ${cls}`}
            onClick={() => {
              scrollToValue(v, true)
              onChange(v)
            }}
          >
            {String(v).padStart(pad, '0')}
          </div>
        )
      })}
      <div style={{ height: ITEM_H }} />
    </div>
  )
}
