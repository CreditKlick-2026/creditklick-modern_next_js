"use client"

import { useEffect, useRef } from 'react'
import m from './LayoutMotion.module.css'

/** Thin reading-progress bar at the top. Updates the bar directly (no React re-render, no framer-motion). */
export function ScrollProgress() {
    const barRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        let frame = 0
        const update = () => {
            frame = 0
            const el = document.documentElement
            const max = el.scrollHeight - el.clientHeight
            const progress = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0
            if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }
        update()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
        return () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [])

    return <div ref={barRef} className={m.progress} aria-hidden="true" />
}
