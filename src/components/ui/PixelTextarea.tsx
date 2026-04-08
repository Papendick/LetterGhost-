'use client'

import { TextareaHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'

interface PixelTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
}

const PixelTextarea = forwardRef<HTMLTextAreaElement, PixelTextareaProps>(
  ({ label, className, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 h-full">
        {label && (
          <label className="font-pixel text-[8px] text-text-dim uppercase tracking-widest">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={clsx('pixel-textarea flex-1', className)}
          {...props}
        />
      </div>
    )
  }
)

PixelTextarea.displayName = 'PixelTextarea'

export default PixelTextarea
