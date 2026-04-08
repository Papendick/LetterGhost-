'use client'

import { ButtonHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'purple'
  size?: 'sm' | 'md' | 'lg'
}

const PixelButton = forwardRef<HTMLButtonElement, PixelButtonProps>(
  ({ variant = 'secondary', size = 'md', className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          'pixel-btn',
          {
            'pixel-btn-primary': variant === 'primary',
            'pixel-btn-secondary': variant === 'secondary',
            'pixel-btn-danger': variant === 'danger',
            'pixel-btn-ghost': variant === 'ghost',
            'font-pixel text-xs text-accent-purple bg-transparent border-2 border-accent-purple': variant === 'purple',
            'px-2 py-1 text-[8px]': size === 'sm',
            'px-4 py-2 text-xs': size === 'md',
            'px-6 py-3 text-sm': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

PixelButton.displayName = 'PixelButton'

export default PixelButton
