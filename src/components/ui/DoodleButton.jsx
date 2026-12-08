import { motion } from 'framer-motion'
import { useSensoryFeedback } from '../../hooks/sensoryContext'

const VARIANT_CLASSES = {
  paper: 'bg-white text-ink hover:bg-paper-alt',
  mint: 'bg-mint text-ink hover:brightness-95',
  sun: 'bg-sun text-ink hover:brightness-95',
  coral: 'bg-coral text-ink hover:brightness-95',
  ink: 'bg-ink text-paper hover:bg-ink/90',
}

const SIZE_CLASSES = {
  sm: 'min-h-11 px-3 py-1.5 text-xs rounded-xl shadow-[2px_2px_0px_#1A1A1A] active:shadow-[0px_0px_0px_#1A1A1A]',
  md: 'px-4 py-2.5 text-sm rounded-xl shadow-[4px_4px_0px_#1A1A1A] active:shadow-[1px_1px_0px_#1A1A1A]',
  lg: 'px-6 py-3.5 text-base rounded-2xl shadow-[4px_4px_0px_#1A1A1A] active:shadow-[1px_1px_0px_#1A1A1A]',
}

export default function DoodleButton({
  children,
  onClick,
  variant = 'paper',
  size = 'md',
  tilt = 'none',
  soundType = 'click',
  hapticType = 'tap',
  disabled = false,
  type = 'button',
  className = '',
  ariaLabel,
  ariaPressed,
  ariaCurrent,
}) {
  const { playClick, playPop } = useSensoryFeedback()

  const baseRotate = tilt === 'left' ? -1 : tilt === 'right' ? 1 : 0

  const handleClick = (e) => {
    if (disabled) return
    if (soundType === 'click') playClick(hapticType)
    if (soundType === 'pop') playPop(hapticType)
    if (onClick) onClick(e)
  }

  return (
    <motion.button
      type={type}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      aria-current={ariaCurrent}
      disabled={disabled}
      onClick={handleClick}
      initial={false}
      animate={{ rotate: baseRotate }}
      whileHover={disabled ? {} : { rotate: 0, y: -2, scale: 1.02 }}
      whileTap={disabled ? {} : { x: 3, y: 3, rotate: baseRotate, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      className={`
        inline-flex items-center justify-center gap-2
        border-2 border-ink font-bold cursor-pointer select-none
        transition-colors disabled:opacity-50 disabled:cursor-not-allowed
        ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.paper}
        ${SIZE_CLASSES[size] || SIZE_CLASSES.md}
        ${className}
      `}
    >
      {children}
    </motion.button>
  )
}
