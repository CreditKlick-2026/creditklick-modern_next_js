"use client"

import Link from 'next/link'
import type { CSSProperties } from 'react'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import m from '@/components/layout/LayoutMotion.module.css'

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` })

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
            <div
                className={`${m.riseIn} text-center`}
            >

                <div
                    className={`${m.pop} text-9xl md:text-[12rem] font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent`}
                    style={delay(0.2)}
                >
                    404
                </div>

                {/* Message */}
                <h1
                    className={`${m.fadeIn} text-3xl md:text-4xl font-bold text-gray-800 mt-4 mb-4`}
                    style={delay(0.4)}
                >
                    Page Not Found
                </h1>

                <p
                    className={`${m.fadeIn} text-gray-600 text-lg mb-8 max-w-md mx-auto`}
                    style={delay(0.5)}
                >
                    Oops! The page you&apos;re looking for doesn&apos;t exist or has been moved.
                </p>

                {/* Illustration */}
                <div
                    className={`${m.riseIn} text-8xl mb-8`}
                    style={delay(0.6)}
                >
                    🔍
                </div>

                {/* Action Buttons */}
                <div
                    className={`${m.fadeIn} flex flex-col sm:flex-row gap-4 justify-center`}
                    style={delay(0.7)}
                >
                    <Link href="/">
                        <Button variant="gradient" size="lg" className="w-full sm:w-auto">
                            <Home className="mr-2 w-5 h-5" />
                            Go Home
                        </Button>
                    </Link>
                    <button
                        onClick={() => window.history.back()}
                        className="px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center"
                    >
                        <ArrowLeft className="mr-2 w-5 h-5" />
                        Go Back
                    </button>
                </div>

                {/* Helpful Links */}
                <div
                    className={`${m.fadeIn} mt-12 text-gray-500`}
                    style={delay(0.8)}
                >
                    <p className="mb-4">You might find these links helpful:</p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link href="/credit-score" className="text-blue-600 hover:underline">Check Credit Score</Link>
                        <span className="text-gray-300">•</span>
                        <Link href="/credit-cards" className="text-blue-600 hover:underline">Credit Cards</Link>
                        <span className="text-gray-300">•</span>
                        <Link href="/refine" className="text-blue-600 hover:underline">Credit Refine</Link>
                        <span className="text-gray-300">•</span>
                        <Link href="/contact" className="text-blue-600 hover:underline">Contact Us</Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
