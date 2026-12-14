"use client"

import { useState, useEffect } from 'react'
import { ArrowUp } from 'lucide-react'
import m from './LayoutMotion.module.css'

export function FloatingActions() {
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        const toggleVisibility = () => {
            if (window.pageYOffset > 200) {
                setIsVisible(true)
            } else {
                setIsVisible(false)
            }
        }
        window.addEventListener('scroll', toggleVisibility, { passive: true })
        return () => window.removeEventListener('scroll', toggleVisibility)
    }, [])

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        })
    }

    return (
        <>

            {/* Go to Top Icon - Bottom Right (Exact Legacy Position) */}
            {isVisible && (
                <div className="fixed right-4 bottom-8 z-[9999]">
                    <button
                        type="button"
                        onClick={scrollToTop}
                        className={`${m.riseIn} bg-brand-soft text-brand border border-brand-soft p-3 rounded-full shadow-lg hover:bg-brand hover:text-white transition-all flex items-center justify-center`}
                        aria-label="Scroll to top"
                    >
                        <ArrowUp className="w-5 h-5" />
                    </button>
                </div>
            )}
        </>
    )
}
