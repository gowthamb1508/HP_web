import React from 'react';
import { motion } from 'framer-motion';

interface PremiumButtonProps {
  label: string;
  onClick: () => void;
  color?: 'blue' | 'green' | 'red' | 'gold' | 'purple';
  icon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const PremiumButton: React.FC<PremiumButtonProps> = ({
  label,
  onClick,
  color = 'blue',
  icon,
  disabled = false,
  className = '',
  size = 'md'
}) => {
  const colorSchemes = {
    blue: 'from-blue-400 via-blue-500 to-blue-700 border-blue-300 shadow-[0_8px_0_rgb(29,78,216),0_15px_30px_rgba(29,78,216,0.4)]',
    green: 'from-green-400 via-green-500 to-green-700 border-green-300 shadow-[0_8px_0_rgb(21,128,61),0_15px_30px_rgba(21,128,61,0.4)]',
    red: 'from-red-400 via-red-500 to-red-700 border-red-300 shadow-[0_8px_0_rgb(185,28,28),0_15px_30px_rgba(185,28,28,0.4)]',
    gold: 'from-yellow-400 via-yellow-500 to-yellow-700 border-yellow-300 shadow-[0_8px_0_rgb(161,98,7),0_15px_30px_rgba(161,98,7,0.4)]',
    purple: 'from-purple-400 via-purple-500 to-purple-700 border-purple-300 shadow-[0_8px_0_rgb(126,34,206),0_15px_30px_rgba(126,34,206,0.4)]',
  };

  const sizeClasses = {
    sm: 'px-6 py-2 text-xs',
    md: 'px-8 py-3 text-sm',
    lg: 'px-12 py-5 text-xl',
    xl: 'px-16 py-7 text-3xl',
  };

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.05, y: -4 } : {}}
      whileTap={!disabled ? { scale: 0.95, y: 4 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={`
        relative group overflow-hidden rounded-[1.5rem] font-black italic tracking-tighter uppercase
        bg-gradient-to-b ${colorSchemes[color]}
        border-t-4 ${className}
        ${sizeClasses[size]}
        ${disabled ? 'opacity-50 grayscale cursor-not-allowed shadow-none border-none' : 'cursor-pointer active:shadow-none active:translate-y-2'}
        transition-all duration-150
        flex items-center justify-center gap-4
      `}
    >
      {/* Glossy Top Highlight */}
      <div className="absolute top-0 inset-x-0 h-[40%] bg-white/30 rounded-t-[1.5rem]" />

      {/* Side Highlights */}
      <div className="absolute inset-y-0 left-0 w-2 bg-white/10" />
      <div className="absolute inset-y-0 right-0 w-2 bg-black/10" />

      {icon && <span className="text-3xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)] z-10">{icon}</span>}
      <span className="relative z-10 drop-shadow-[0_3px_3px_rgba(0,0,0,0.5)] text-white">
        {label}
      </span>

      {/* Dynamic Shine */}
      <motion.div
        animate={{ x: ['-100%', '300%'] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
        className="absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-25deg] blur-md"
      />

      {/* Inner Glow */}
      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.button>
  );
};

export default PremiumButton;
