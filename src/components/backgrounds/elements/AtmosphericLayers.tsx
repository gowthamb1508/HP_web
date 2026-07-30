import React from 'react';
import { motion } from 'framer-motion';

export const FogLayer: React.FC<{ color?: string, opacity?: number }> = ({
  color = '#4b5563',
  opacity = 0.2
}) => (
  <div className="fixed inset-0 pointer-events-none z-0">
    <motion.div
      animate={{
        x: ['-10%', '0%', '-10%'],
        opacity: [opacity, opacity * 1.5, opacity]
      }}
      transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      className="absolute inset-[-10%] blur-[100px]"
      style={{ backgroundColor: color }}
    />
  </div>
);

export const CloudLayer: React.FC<{ count?: number, opacity?: number }> = ({
  count = 5,
  opacity = 0.1
}) => {
  const clouds = React.useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      size: Math.random() * 400 + 200,
      y: Math.random() * 100,
      duration: Math.random() * 60 + 60,
      delay: Math.random() * -100,
    }));
  }, [count]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {clouds.map((cloud) => (
        <motion.div
          key={cloud.id}
          initial={{ x: '-100%' }}
          animate={{ x: '150%' }}
          transition={{
            duration: cloud.duration,
            delay: cloud.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            position: 'absolute',
            top: `${cloud.y}%`,
            width: cloud.size,
            height: cloud.size / 2,
            background: `radial-gradient(circle, rgba(255,255,255,${opacity}) 0%, transparent 70%)`,
            borderRadius: '50%',
            filter: 'blur(50px)',
          }}
        />
      ))}
    </div>
  );
};

export const LightRays: React.FC<{ color?: string, opacity?: number }> = ({
  color = '#fbbf24',
  opacity = 0.1
}) => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 flex justify-center">
    <svg className="w-[200%] h-full opacity-30" viewBox="0 0 1000 1000">
      <defs>
        <radialGradient id="rayGradient" cx="50%" cy="0%" r="100%">
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {[...Array(10)].map((_, i) => (
        <motion.polygon
          key={i}
          points={`500,0 ${500 - 50 - i * 100},1000 ${500 + 50 + i * 100},1000`}
          fill="url(#rayGradient)"
          animate={{
            opacity: [0.1, 0.4, 0.1],
            rotate: [i * 2 - 10, i * 2 - 15, i * 2 - 10]
          }}
          style={{ transformOrigin: '50% 0%' }}
          transition={{
            duration: 5 + i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * -1
          }}
        />
      ))}
    </svg>
    <div className="absolute inset-0 backdrop-blur-[2px]" />
  </div>
);
