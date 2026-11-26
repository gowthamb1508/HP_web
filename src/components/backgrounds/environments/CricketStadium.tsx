import React, { useEffect, useState } from 'react';
import ParticleSystem from '../elements/ParticleSystem';
import { FogLayer } from '../elements/AtmosphericLayers';
import { motion, AnimatePresence } from 'framer-motion';

interface CricketStadiumProps {
  variant?: 'normal' | 'wicket' | 'win' | 'lose' | 'boundary' | 'six';
}

const CricketStadium: React.FC<CricketStadiumProps> = ({ variant = 'normal' }) => {
  const [hasImage, setHasImage] = useState(false);

  useEffect(() => {
    let mounted = true;
    // Look for a user-provided stadium image in the public assets folder.
    // Put the image at `public/assets/cricket-stadium-bg.jpg` so the dev server serves it at
    // `/assets/cricket-stadium-bg.jpg`. If it's present, we'll use it as a background.
    fetch('/assets/cricket-stadium-bg.jpg', { method: 'HEAD' })
      .then((res) => {
        if (mounted && res.ok) setHasImage(true);
      })
      .catch(() => {
        /* ignore - fallback to procedural background */
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
     <div className="fixed inset-0 z-0 overflow-hidden bg-[#05070E]">
      {/* If a user-supplied stadium image exists in `public/assets`, use it; otherwise keep the procedural sky */}
      {hasImage ? (
        <div className="absolute inset-0 z-0">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/assets/cricket-stadium-bg.jpg')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        </div>
      ) : (
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(48,91,151,0.55),transparent_52%),linear-gradient(180deg,#020817_0%,#071426_42%,#101827_62%,#05070E_100%)]" />
          <div className="absolute inset-x-0 top-0 h-[62%] opacity-60 bg-[radial-gradient(ellipse_at_20%_30%,rgba(96,165,250,0.18),transparent_28%),radial-gradient(ellipse_at_78%_24%,rgba(168,85,247,0.16),transparent_26%),radial-gradient(ellipse_at_50%_55%,rgba(15,23,42,0.2),transparent_55)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070E] via-[#05070E]/15 to-transparent" />
        </div>
      )}

      {/* Stadium bowl and pitch */}
      <div className="absolute bottom-[18%] left-[-10%] right-[-10%] h-[38%] rounded-[50%] border-[3rem] border-slate-950/80 bg-[repeating-linear-gradient(90deg,rgba(30,41,59,0.75)_0_3px,transparent_3px_22px),linear-gradient(180deg,rgba(30,41,59,0.8),rgba(2,6,23,0.95))] shadow-[0_-20px_80px_rgba(59,130,246,0.15)]" />
      <div className="absolute bottom-0 left-[-8%] right-[-8%] h-[38%] rounded-[50%_50%_0_0] bg-[radial-gradient(ellipse_at_50%_0%,rgba(132,204,22,0.7),transparent_42%),linear-gradient(180deg,#365314 0%,#172b12 36%,#07130c 100%)] shadow-[0_-20px_60px_rgba(34,197,94,0.18)]" />
      <div className="absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[24%] h-[13%] rounded-[50%] bg-[linear-gradient(90deg,transparent,rgba(217,187,133,0.75),transparent)] opacity-50 blur-sm" />

      {/* Floodlights - Dramatic Highlights */}
      <div className="absolute top-0 left-0 right-0 h-full flex justify-around pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="relative w-1/6 h-[60%]">
            <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[420%] h-full bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.28)_0%,rgba(147,197,253,0.1)_22%,transparent_66%)] blur-[70px]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-[80%] bg-gradient-to-b from-white/40 to-transparent blur-md" />
          </div>
        ))}
      </div>

      {/* Stadium Structure (Dark Panels) */}
      <div className="absolute top-0 left-0 right-0 h-[40%] bg-gradient-to-b from-black/80 to-transparent z-[1]" />

      {/* Crowd Silhouettes (Higher Fidelity) */}
      <div className="absolute bottom-[16%] left-0 right-0 h-[24%] opacity-[0.18] pointer-events-none">
        <motion.div
          animate={variant === 'boundary' || variant === 'six' || variant === 'win' ? { y: [0, -10, 0] } : {}}
          transition={{ duration: 0.3, repeat: (variant === 'win' ? Infinity : 3) }}
          className="w-full h-full"
        >
          <svg width="100%" height="100%" viewBox="0 0 1000 100" preserveAspectRatio="none">
            <pattern id="crowd-v2" x="0" y="0" width="30" height="100" patternUnits="userSpaceOnUse">
               <circle cx="15" cy="40" r="10" fill="white" />
               <rect x="5" cy="55" width="20" height="40" rx="8" fill="white" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#crowd-v2)" />
          </svg>
        </motion.div>
      </div>

      {/* Atmospheric Particles */}
      <FogLayer color={variant === 'wicket' ? '#7f1d1d' : '#0f172a'} opacity={0.4} />
      <ParticleSystem type="dust" count={120} minSize={1} maxSize={2} speed={0.3} opacity={0.2} />

      {/* Dynamic Flashes */}
      <AnimatePresence>
        {variant === 'wicket' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-red-900/40 z-10 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Celebrations */}
      {(variant === 'boundary' || variant === 'six' || variant === 'win') && (
        <ParticleSystem
          type="sparkles"
          count={100}
          colors={['#fbbf24', '#ffffff', '#3b82f6']}
          speed={2}
        />
      )}
    </div>
  );
};

export default CricketStadium;
