import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
  busy?: boolean
}

export default function Button({
  variant = 'primary',
  busy = false,
  disabled,
  className = '',
  type = 'button',
  ...props
}: Props) {
  const color =
    variant === 'primary'
      ? 'bg-primary text-white hover:bg-primary-hover'
      : 'border border-primary/40 text-primary hover:bg-primary/5'
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy}
      className={`min-h-11 rounded-full px-5 py-2 text-sm font-semibold disabled:opacity-60 ${color} ${className}`}
    />
  )
}
