import React from 'react'
import stadiumImage from '../../../assets/stadium-night-with-lights-crowd-people.jpg'

const HandCricketBackground: React.FC = () => (
  <div className="fixed inset-0 z-0 overflow-hidden bg-[#050816]" aria-hidden="true">
    <img
      src={stadiumImage}
      alt=""
      className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.72] saturate-90"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/65 via-[#020617]/20 to-[#020617]/25" />
    <div className="absolute inset-0 bg-[#020617]/10" />
  </div>
)

export default HandCricketBackground
