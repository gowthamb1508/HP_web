import React from 'react';
import { motion } from 'framer-motion';

interface BubbleBackgroundProps {
  count?: number;
  minSize?: number;
  maxSize?: number;
  opacity?: number;
  color?: string;
}

const BubbleBackground: React.FC<BubbleBackgroundProps> = ({
  count = 30,
  minSize = 40,
  maxSize = 120,
  opacity = 0.1,
  color = '255, 255, 255'
}) => {
  const bubbles = React.useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      size: Math.random() * (maxSize - minSize) + minSize,
      x: Math.random() * 100,
      delay: Math.random() * 20,
      duration: Math.random() * 20 + 20,
      drift: (Math.random() - 0.5) * 10,
    }));
  }, [count, minSize, maxSize]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          initial={{ y: '110vh', x: `${bubble.x}%`, opacity: 0, scale: 0.5 }}
          animate={{
            y: '-20vh',
            x: [`${bubble.x}%`, `${bubble.x + bubble.drift}%`, `${bubble.x}%`],
            opacity: [0, opacity, opacity, 0],
            scale: [0.5, 1, 1.2, 0.8],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: bubble.duration,
            delay: bubble.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            position: 'absolute',
            width: bubble.size,
            height: bubble.size,
            borderRadius: '50%',
            background: `radial-gradient(circle at 30% 30%, rgba(${color}, 0.2), rgba(${color}, 0.05))`,
            border: `1px solid rgba(${color}, 0.1)`,
            backdropFilter: 'blur(2px)',
            boxShadow: `inset -5px -5px 15px rgba(0,0,0,0.1), 5px 5px 20px rgba(0,0,0,0.1)`,
          }}
        />
      ))}
    </div>
  );
};

export default BubbleBackground;
