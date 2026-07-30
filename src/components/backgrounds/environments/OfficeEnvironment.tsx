import React from 'react';
import ParticleSystem from '../elements/ParticleSystem';
import { CloudLayer } from '../elements/AtmosphericLayers';

const OfficeEnvironment: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#1e293b]">
      {/* Window View */}
      <div className="absolute top-12 left-1/4 w-[40%] h-[30%] bg-[#0f172a] rounded-lg border-4 border-slate-700 overflow-hidden shadow-2xl">
         <div className="absolute inset-0 bg-sky-900 opacity-20" />
         <CloudLayer count={3} opacity={0.3} />
      </div>

      {/* Desk Lamp Glow */}
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] bg-[radial-gradient(circle,_rgba(251,191,36,0.1)_0%,_transparent_70%)] blur-[80px] pointer-events-none" />

      {/* Floating Paper/Dust */}
      <ParticleSystem
        type="dust"
        count={50}
        minSize={1}
        maxSize={4}
        speed={0.3}
        opacity={0.2}
        colors={['#ffffff', '#cbd5e1']}
      />

      {/* Modern Geometry Overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
         <div className="absolute top-0 right-0 w-1/2 h-full border-l border-slate-400 rotate-12" />
         <div className="absolute bottom-0 left-0 w-full h-1/2 border-t border-slate-400 -rotate-6" />
      </div>
    </div>
  );
};

export default OfficeEnvironment;
