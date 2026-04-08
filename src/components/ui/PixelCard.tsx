import { HTMLAttributes } from 'react'
import clsx from 'clsx'

interface PixelCardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: 'green' | 'purple' | 'orange' | 'none'
}

export default function PixelCard({ glow = 'none', className, children, ...props }: PixelCardProps) {
  return (
    <div
      className={clsx(
        'pixel-card',
        {
          'shadow-pixel-green border-accent-green/40': glow === 'green',
          'shadow-pixel-purple border-accent-purple/40': glow === 'purple',
          'shadow-pixel-orange border-accent-orange/40': glow === 'orange',
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
