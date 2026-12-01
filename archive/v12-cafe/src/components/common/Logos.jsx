import React from 'react';

// LOGO 1 (Page 1 of Attached PDF): "V12 CARFE • CAFÉ & DESSERTS"
// Extracted with 100% mathematical fidelity directly from the official PDF vector stream
export const LogoWordmark = ({ className = 'h-10 w-auto', variant = 'light' }) => {
  const primaryFill = variant === 'light' ? '#F6F1E8' : '#121212';
  const orangeFill = '#F26A21';

  return (
    <img
      src={variant === 'light' ? '/assets/images/v12-wordmark-light.svg' : '/assets/images/v12-wordmark-dark.svg'}
      alt="V12 Carfé Café &amp; Desserts"
      className={className}
    />
  );
};

// LOGOS 2 & 3 (Pages 2 & 3 of Attached PDF):
// The Tachometer V-Shield with Outer Dial Ticks (Middle Orange) and Center 12
export const LogoEmblem = ({ className = 'h-10 w-auto', variant = 'light' }) => {
  return (
    <img
      src={variant === 'light' ? '/assets/images/v12-emblem-light.svg' : '/assets/images/v12-emblem-dark.svg'}
      alt="V12 Tachometer Emblem"
      className={className}
    />
  );
};
