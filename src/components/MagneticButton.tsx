import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: 'dark' | 'glass' | 'subtle';
  className?: string;
  ariaLabel?: string;
  type?: 'button' | 'submit';
}

export function MagneticButton({
  children,
  onClick,
  href,
  variant = 'dark',
  className = '',
  ariaLabel,
  type = 'button',
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - centerX) * 0.16,
      y: (e.clientY - centerY) * 0.22,
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const variantClasses =
    variant === 'dark'
      ? 'bg-[#1E1916] text-[#F7F0E8] hover:bg-[#2E2621] shadow-[0_12px_28px_-10px_rgba(30,25,22,0.45)] border border-[#1E1916]'
      : variant === 'glass'
        ? 'glass-pill text-[#1E1916] hover:bg-white/65 hover:border-white/90'
        : 'bg-white/40 text-[#1E1916] border border-white/65 hover:bg-white/70';

  const baseClasses = `group inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-medium tracking-[-0.01em] cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3E9DF] ${variantClasses} ${className}`;

  const content = (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 380, damping: 24, mass: 0.6 }}
      className="inline-block"
    >
      {href ? (
        <a href={href} onClick={onClick} aria-label={ariaLabel} className={baseClasses}>
          {children}
        </a>
      ) : (
        <button type={type} onClick={onClick} aria-label={ariaLabel} className={baseClasses}>
          {children}
        </button>
      )}
    </motion.div>
  );

  return content;
}
