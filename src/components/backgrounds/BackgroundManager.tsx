import React, { lazy, Suspense } from 'react';

import GlobalLighting from './elements/GlobalLighting';

const CricketStadium = lazy(() => import('./environments/CricketStadium'));
const CyberArena = lazy(() => import('./environments/CyberArena'));
const SportsArena = lazy(() => import('./environments/SportsArena'));
const HandCricketBackground = lazy(() => import('./environments/HandCricketBackground'));
const OfficeEnvironment = lazy(() => import('./environments/OfficeEnvironment'));
const ZenDojo = lazy(() => import('./environments/ZenDojo'));
const FestivalPark = lazy(() => import('./environments/FestivalPark'));

interface BackgroundManagerProps {
  gameId?: string | null;
  variant?: 'normal' | 'win' | 'lose' | 'wicket' | 'boundary' | 'six';
}

const BackgroundManager: React.FC<BackgroundManagerProps> = ({
  gameId = 'home',
  variant = 'normal'
}) => {
  const renderEnvironment = () => {
    switch (gameId) {
      case 'hand-cricket':
        return <HandCricketBackground />;
      case 'cricket':
        return <CricketStadium variant={variant} />;
      case 'rps':
      case 'duel':
      case 'tap':
        return <CyberArena variant={variant as any} />;
      case 'home':
        return <CyberArena variant="dashboard" />;
      case 'football':
      case 'basketball':
        return <SportsArena variant={variant as any} />;
      case 'toss':
        return <OfficeEnvironment />;
      case 'tictactoe':
      case 'fruit':
        return <ZenDojo />;
      case 'balloon':
        return <FestivalPark />;
      default:
        return <CricketStadium variant="normal" />;
    }
  };

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Suspense fallback={<div className="fixed inset-0 bg-[#050816]" />}>
        {renderEnvironment()}
      </Suspense>
      <GlobalLighting />
    </div>
  );
};

export default BackgroundManager;
