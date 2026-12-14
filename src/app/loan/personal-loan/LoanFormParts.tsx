"use client"

/* Building blocks for the /loan/personal-loan form card. Styles: LoanForm.module.css */

import type { ComponentType, InputHTMLAttributes, ReactNode } from 'react'
import { AlertCircle, Check, CheckCircle2 } from 'lucide-react'
import f from './LoanForm.module.css'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
type Icon = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>

export function FField({ label, aside, error, hint, htmlFor, children, className }: {
    label: string; aside?: ReactNode; error?: string; hint?: ReactNode; htmlFor?: string; children: ReactNode; className?: string
}) {
    return (
        <div className={cx(f.field, className)}>
            <label htmlFor={htmlFor} className={f.label}>
                <span>{label}</span>
                {aside ? <span className={f.labelAside}>{aside}</span> : null}
            </label>
            {children}
            {error
                ? <span className={f.error} role="alert"><AlertCircle aria-hidden="true" />{error}</span>
                : hint ? <span className={f.hint}>{hint}</span> : null}
        </div>
    )
}

/** Text input with a leading icon (or a text prefix like "+91" / "₹") and a tick once valid. */
export function IconInput({ icon: I, prefix, invalid, valid, ...rest }: {
    icon?: Icon; prefix?: string; invalid?: boolean; valid?: boolean
} & InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div className={cx(f.inputWrap, invalid && f.inputBad)}>
            {prefix ? <span className={f.prefix}>{prefix}</span> : I ? <span className={f.lead}><I aria-hidden="true" /></span> : null}
            <input {...rest} className={f.input} aria-invalid={invalid || undefined} />
            {valid && !invalid ? <CheckCircle2 className={f.tick} aria-hidden="true" /> : null}
        </div>
    )
}

export function Tiles<T extends string>({ label, value, options, onChange, invalid }: {
    label: string; value: T | ''; invalid?: boolean
    options: { value: T; title: string; sub: string; icon: Icon }[]; onChange: (v: T) => void
}) {
    return (
        <div className={cx(f.tiles, invalid && f.tilesBad)} role="radiogroup" aria-label={label}>
            {options.map(({ value: v, title, sub, icon: I }) => (
                <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={cx(f.tile, value === v && f.tileOn)}>
                    <span className={f.tileIcon}><I aria-hidden="true" /></span>
                    <span><b>{title}</b><small>{sub}</small></span>
                    <span className={f.tileCheck} aria-hidden="true"><Check /></span>
                </button>
            ))}
        </div>
    )
}

export function Pills<T extends string | number>({ label, value, options, onChange, invalid, className, style }: {
    label: string; value: T | ''; invalid?: boolean; className?: string; style?: React.CSSProperties
    options: { value: T; label: ReactNode; icon?: Icon }[]; onChange: (v: T) => void
}) {
    return (
        <div className={cx(f.pills, invalid && f.pillsBad, className)} style={style} role="radiogroup" aria-label={label}>
            {options.map(({ value: v, label: l, icon: I }) => (
                <button key={String(v)} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={cx(f.pill, value === v && f.pillOn)}>
                    {I ? <I aria-hidden="true" /> : null}{l}
                </button>
            ))}
        </div>
    )
}

export function SwitchRow({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
    return (
        <label className={f.switchRow}>
            <span>{children}</span>
            <input type="checkbox" role="switch" className={f.switchInput} checked={checked} onChange={(e) => onChange(e.target.checked)} />
            <span className={f.switch} aria-hidden="true" />
        </label>
    )
}

export function ConsentBox({ checked, onChange, invalid, children }: { checked: boolean; onChange: (v: boolean) => void; invalid?: boolean; children: ReactNode }) {
    return (
        <label className={cx(f.consent, invalid && f.consentBad)}>
            <input type="checkbox" className={f.switchInput} checked={checked} onChange={(e) => onChange(e.target.checked)} />
            <span className={f.checkbox} aria-hidden="true"><Check /></span>
            <span className={f.consentText}>{children}</span>
        </label>
    )
}
