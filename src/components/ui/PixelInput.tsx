'use client'

import { InputHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'

interface PixelInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

const PixelInput = forwardRef<HTMLInputElement, PixelInputProps>(
  ({ label, className, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label className="font-pixel text-[8px] text-text-dim uppercase tracking-widest">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={clsx('pixel-input', className)}
          {...props}
        />
      </div>
    )
  }
)

PixelInput.displayName = 'PixelInput'

export default PixelInput
