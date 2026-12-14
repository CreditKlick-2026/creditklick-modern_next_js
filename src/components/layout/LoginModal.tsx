"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MessageCircle, Loader2, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { verificationAPI } from '@/services/api'
import { ed, cx } from '@/components/editorial'
import Cookies from 'js-cookie'
import s from './LoginModal.module.css'

interface LoginModalProps {
    showLoginModal: boolean
    setShowLoginModal: (show: boolean) => void
    setIsLoggedIn: (isLoggedIn: boolean) => void
}

/** Login popup: mobile number only, then the 6-digit OTP. */
export function LoginModal({ showLoginModal, setShowLoginModal, setIsLoggedIn }: LoginModalProps) {
    const router = useRouter()
    const [mobileNumber, setMobileNumber] = useState('')
    const [mobileError, setMobileError] = useState('')
    const [otpSent, setOtpSent] = useState(false)
    const [otp, setOtp] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setShowLoginModal(false)
        }
        if (showLoginModal) {
            document.addEventListener('keydown', handleEscape)
            document.body.style.overflow = 'hidden'
        }
        return () => {
            document.removeEventListener('keydown', handleEscape)
            document.body.style.overflow = 'unset'
        }
    }, [showLoginModal, setShowLoginModal])

    if (!showLoginModal) return null

    const close = () => setShowLoginModal(false)

    const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // digits only; a pasted "+91 98765 43210" keeps its last 10 digits
        let value = e.target.value.replace(/\D/g, '')
        if (value.length > 10 && value.startsWith('91')) value = value.slice(-10)
        value = value.slice(0, 10)
        setMobileNumber(value)
        if (value.length === 10) setMobileError('')
    }

    const handleSendOTP = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
            setMobileError('Enter a valid 10-digit mobile number')
            return
        }
        setMobileError('')
        setIsLoading(true)

        try {
            const response = await verificationAPI.init({ mobile: mobileNumber, isLogin: true })
            const data = response.data

            if (data.requireSignup) {
                toast.error("User not found. Please Sign Up.")
            } else if (data.success) {
                setOtpSent(true)
                toast.success("OTP Sent Successfully")
            } else {
                setMobileError(data.error || "Failed to send OTP")
            }
        } catch (error: unknown) {
            console.error('Login Init Error:', error)
            const err = error as { response?: { data?: { error?: string } } }
            setMobileError(err.response?.data?.error || "Something went wrong")
        } finally {
            setIsLoading(false)
        }
    }

    const handleVerifyOTP = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!otp || otp.length !== 6) {
            setMobileError('Enter the 6-digit OTP')
            return
        }
        setIsLoading(true)
        try {
            const response = await verificationAPI.submit({ mobile: mobileNumber, otp: otp, flow: 'MTALKZ' })
            const data = response.data

            if (data.success) {
                Cookies.set('user', JSON.stringify(data.user), { expires: 7 })
                if (data.token) Cookies.set('accessToken', data.token, { expires: 7 })
                if (data.report) Cookies.set('cibil', JSON.stringify(data.report), { expires: 7 })

                toast.success('Login Successful!')
                setIsLoggedIn(true)
                setShowLoginModal(false)
                router.push('/report-analysis')
            } else {
                setMobileError(data.error || "Invalid OTP")
            }
        } catch (error: unknown) {
            console.error('OTP Verify Error:', error)
            const err = error as { response?: { data?: { error?: string } } }
            setMobileError(err.response?.data?.error || "Verification failed")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={s.backdrop}
                onClick={(e) => e.target === e.currentTarget && close()}
            >
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="login-title"
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 12 }}
                    className={s.card}
                >
                    <button type="button" onClick={close} className={s.close} aria-label="Close">
                        <X />
                    </button>

                    <Image src="/images/creditklick-logo.avif" alt="CreditKlick" width={512} height={256} className={s.logo} />

                    {!otpSent ? (
                        <form onSubmit={handleSendOTP} noValidate>
                            <h2 id="login-title" className={s.title}>Log in</h2>
                            <p className={s.sub}>Enter your mobile number. We&apos;ll send you a 6-digit OTP.</p>

                            <label htmlFor="login-mobile" className={s.label}>Mobile number</label>
                            <div className={cx(s.phone, mobileError && s.bad)}>
                                <span className={s.prefix}>+91</span>
                                <input
                                    id="login-mobile"
                                    type="tel"
                                    inputMode="numeric"
                                    autoComplete="tel-national"
                                    autoFocus
                                    value={mobileNumber}
                                    onChange={handleMobileChange}
                                    placeholder="10-digit mobile number"
                                    className={s.input}
                                    aria-invalid={!!mobileError}
                                    aria-describedby={mobileError ? 'login-error' : undefined}
                                />
                            </div>
                            {mobileError && <p id="login-error" className={s.error} role="alert">{mobileError}</p>}

                            <button type="submit" disabled={isLoading} className={cx(ed.btn, ed.btnSolid, s.submit)}>
                                {isLoading ? <Loader2 className={s.spin} aria-hidden="true" /> : null}
                                Send OTP
                            </button>

                            <p className={s.newUser}>
                                New user? <Link href="/credit-score" onClick={close}>Sign up</Link>
                            </p>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOTP} noValidate>
                            <h2 id="login-title" className={s.title}>Enter OTP</h2>
                            <p className={s.sub}>Sent to <strong>+91 {mobileNumber}</strong></p>

                            <label htmlFor="login-otp" className={s.label}>6-digit OTP</label>
                            <div className={cx(s.phone, mobileError && s.bad)}>
                                <input
                                    id="login-otp"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    autoFocus
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="••••••"
                                    className={cx(s.input, s.otp)}
                                    aria-invalid={!!mobileError}
                                    aria-describedby={mobileError ? 'login-error' : undefined}
                                />
                            </div>
                            {mobileError && <p id="login-error" className={s.error} role="alert">{mobileError}</p>}

                            <button type="submit" disabled={isLoading} className={cx(ed.btn, ed.btnSolid, s.submit)}>
                                {isLoading ? <Loader2 className={s.spin} aria-hidden="true" /> : null}
                                Verify &amp; log in
                            </button>

                            <button type="button" className={s.link} onClick={() => { setOtpSent(false); setOtp(''); setMobileError('') }}>
                                Change mobile number
                            </button>
                        </form>
                    )}

                    <div className={s.foot}>
                        <span><Lock aria-hidden="true" /> Secure login</span>
                        <a href="https://wa.me/9318427221?text=Need%20help%20with%20CreditKlick%20login" target="_blank" rel="noopener noreferrer">
                            <MessageCircle aria-hidden="true" /> Help on WhatsApp
                        </a>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}
