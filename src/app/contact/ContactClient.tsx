"use client"

import { useState } from 'react'
import { Toaster, toast } from 'react-hot-toast'
import Image from 'next/image'
import { MapPin, Mail, Phone, Send, Loader2 } from 'lucide-react'
import { ed, cx, Section } from '@/components/editorial'
import { SectionGap } from '@/components/editorial/SectionGap'
import { contactsAPI } from '@/services/api'
import './contact.css'

interface FormErrors {
    name?: string
    phone?: string
    message?: string
    other?: string
}

export function ContactClient() {
    const [isSuccess, setIsSuccess] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [inputName, setInputName] = useState('')
    const [inputPhone, setInputPhone] = useState('')
    const [inputMessage, setInputMessage] = useState('')
    const [errors, setErrors] = useState<FormErrors | null>(null)

    const validations = (name: string, phone: string, message: string) => {
        const next: FormErrors = {}

        if (!name) {
            next.name = 'Name is required.'
        } else if (name.length < 3) {
            next.name = 'Please enter at least 3 characters.'
        } else if (name.length > 30) {
            next.name = 'Name must be less than 30 characters.'
        }

        if (!message) {
            next.message = 'Message is required.'
        } else if (message.length > 300) {
            next.message = 'Max 300 characters allowed in message.'
        }

        if (!phone) {
            next.phone = 'Phone number is required.'
        } else if (phone.length !== 10) {
            next.phone = '10 digit mobile number is required.'
        }

        setErrors(next)
        return !(next.name || next.phone || next.message)
    }

    const submitContact = async () => {
        setErrors(null)
        setIsLoading(true)

        if (!validations(inputName, inputPhone, inputMessage)) {
            setIsLoading(false)
            return
        }

        try {
            const response = await contactsAPI.submit({
                name: inputName,
                phone: inputPhone,
                message: inputMessage,
                sourcePage: '/contact',
            })

            if (response.data.success) {
                setIsSuccess(true)
                toast.success(response.data.message || 'Query submitted successfully!')
            } else {
                throw new Error(response.data.message || 'Submission failed')
            }
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } }
            const errorMessage = axiosErr.response?.data?.message || 'Something went wrong. Please try again.'
            setErrors({ other: errorMessage })
            toast.error(errorMessage)
            setIsSuccess(false)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="ct">
            <section className="ct-hero">
                <div className={ed.container}>
                    <div className="ct-hero-inner">
                        <span className={ed.eyebrow}>Get in touch</span>
                        <h1 className="ct-title">
                            Contact <span>CreditKlick.</span>
                        </h1>
                        <p className="ct-sub">
                            Have a question about your credit score, personal loan offers, or Credit Refine? Our team is here to assist you.
                        </p>
                    </div>
                </div>
            </section>

            {/* Info Cards */}
            <Section tight flush>
                <div className="ct-cards">
                    <div className="ct-card">
                        <span className={ed.iconBox}><MapPin aria-hidden="true" /></span>
                        <h2 className="ct-card-title">Locate Us</h2>
                        <p className="ct-card-text">
                            <strong>Corporate Office:</strong><br />
                            Plot No. 112, Udyog Vihar Phase-1,<br />
                            Sector 20, Gurugram, Haryana 122016
                        </p>
                        <p className="ct-card-text">
                            <strong>Registered Office:</strong><br />
                            C 125/1, Sector 2, Noida 201001
                        </p>
                    </div>

                    <div className="ct-card">
                        <span className={ed.iconBox}><Mail aria-hidden="true" /></span>
                        <h2 className="ct-card-title">Mail Box</h2>
                        <p className="ct-card-text">
                            Drop your mail in our inbox at <strong>support@creditklick.com</strong> and our team will reply soon.
                        </p>
                        <div className="ct-card-cta">
                            <a href="mailto:support@creditklick.com" className={cx(ed.btn, ed.btnSolid)} style={{ width: '100%' }}>
                                Drop here!
                            </a>
                        </div>
                    </div>

                    <div className="ct-card">
                        <span className={ed.iconBox}><Phone aria-hidden="true" /></span>
                        <h2 className="ct-card-title">HelpLine</h2>
                        <p className="ct-phone">+91 8800367367</p>
                        <p className="ct-card-text">Our team is here to assist you during business hours.</p>
                        <div className="ct-card-cta">
                            <a href="tel:8800367367" className={cx(ed.btn, ed.btnSolid)} style={{ width: '100%' }}>
                                Call us!
                            </a>
                        </div>
                    </div>
                </div>
            </Section>

            <SectionGap />

            {/* Query Form */}
            <Section tone="beige">
                <div className="ct-form-wrap">
                    {isSuccess ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                            <Image
                                src="/assets/success.gif"
                                width={400}
                                height={400}
                                style={{ maxWidth: 260, height: 'auto', marginBottom: 20 }}
                                alt="Query submitted"
                            />
                            <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Your query is submitted</h2>
                            <p style={{ color: 'var(--ed-muted)', marginTop: 8 }}>Please wait, our team will connect with you soon.</p>
                            <button
                                type="button"
                                className={cx(ed.btn, ed.btnOutline)}
                                style={{ marginTop: 24 }}
                                onClick={() => {
                                    setIsSuccess(false)
                                    setInputName('')
                                    setInputPhone('')
                                    setInputMessage('')
                                }}
                            >
                                Submit Another Query
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="ct-form-head">
                                <h2>Submit your query</h2>
                                <p>Send us a message and we will get back to you shortly.</p>
                            </div>

                            {errors?.other && (
                                <p className="ct-err" style={{ textAlign: 'center', marginBottom: 16 }}>{errors.other}</p>
                            )}

                            <div className="ct-row">
                                <div className="ct-field">
                                    <label htmlFor="ct-name">Name</label>
                                    <input
                                        id="ct-name"
                                        type="text"
                                        className="ct-input"
                                        placeholder="Enter your name"
                                        onChange={(event) => {
                                            if (event.target.value.length < 30) setInputName(event.target.value)
                                        }}
                                        value={inputName}
                                    />
                                    {errors?.name && <span className="ct-err">{errors.name}</span>}
                                </div>
                                <div className="ct-field">
                                    <label htmlFor="ct-phone">Phone</label>
                                    <input
                                        id="ct-phone"
                                        type="tel"
                                        inputMode="numeric"
                                        maxLength={10}
                                        className="ct-input"
                                        placeholder="10 digit mobile number"
                                        onChange={(event) => {
                                            setInputPhone(event.target.value.replace(/[^0-9]/g, '').slice(0, 10))
                                        }}
                                        value={inputPhone}
                                    />
                                    {errors?.phone && <span className="ct-err">{errors.phone}</span>}
                                </div>
                            </div>

                            <div className="ct-field">
                                <label htmlFor="ct-msg">Your Query</label>
                                <textarea
                                    id="ct-msg"
                                    rows={4}
                                    className="ct-input"
                                    placeholder="Enter your message here..."
                                    onChange={(event) => {
                                        if (event.target.value.length < 300) setInputMessage(event.target.value)
                                    }}
                                    value={inputMessage}
                                />
                                {errors?.message && <span className="ct-err">{errors.message}</span>}
                            </div>

                            <p className="ct-note">
                                By clicking submit you agree to our terms of service, privacy policy and how we use data as stated.
                            </p>

                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <button
                                    type="button"
                                    onClick={() => !isLoading && submitContact()}
                                    className={cx(ed.btn, ed.btnSolid)}
                                    style={{ minWidth: 200 }}
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                                            Please wait…
                                        </>
                                    ) : (
                                        <>
                                            <Send size={16} aria-hidden="true" />
                                            Submit
                                        </>
                                    )}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </Section>

            <SectionGap />

            {/* Map Section */}
            <Section>
                <div className="ct-map">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3507.0447959153394!2d77.07547797549878!3d28.50135737573001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d19459ca9b8a5%3A0x9f94f0c1d3b3c5d7!2sPlot%20No.%20112%2C%20Udyog%20Vihar%20Phase%201%2C%20Sector%2020%2C%20Gurugram%2C%20Haryana%20122016!5e0!3m2!1sen!2sin!4v1704787200000!5m2!1sen!2sin"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen={true}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="CreditKlick Office - Plot No. 112, Udyog Vihar Phase-1, Gurugram"
                    />
                </div>
            </Section>

            <Toaster position="top-center" />
        </div>
    )
}
