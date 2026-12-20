import React from 'react';

export function BuildingArt({ monochrome = false }) {
  const wall1 = monochrome ? '#ffffff' : '#ffffff';
  const wall2 = monochrome ? '#eef1ff' : '#eef1ff';
  const wall3 = monochrome ? '#dce3ff' : '#dce3ff';
  const stroke = monochrome ? '#ffffff' : '#5b71ff';
  return (
    <svg viewBox="0 0 360 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="building-art-svg" style={{ width: '100%', height: 'auto' }}>
      <ellipse cx="182" cy="228" rx="156" ry="19" fill={monochrome ? 'rgba(255,255,255,0.12)' : 'rgba(78,99,245,0.10)'} />
      {/* Main building A */}
      <rect x="82" y="36" width="102" height="188" rx="18" fill={wall1} />
      <rect x="82" y="36" width="102" height="30" rx="14" fill={wall3} />
      {[78, 104, 130, 156, 182].map((y) =>
        [98, 126, 154].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="18" height="15" rx="5" fill={monochrome ? '#6d82ff' : '#c9d2ff'} />
        ))
      )}
      <rect x="122" y="192" width="24" height="32" rx="7" fill={monochrome ? '#4e63f5' : '#4e63f5'} />
      {/* Building B */}
      <rect x="180" y="72" width="86" height="152" rx="16" fill={wall2} />
      {[92, 118, 144, 170].map((y) =>
        [194, 220, 246].map((x) => (
          <rect key={`b-${x}-${y}`} x={x} y={y} width="14" height="16" rx="4" fill={monochrome ? '#8b9aff' : '#9cadff'} />
        ))
      )}
      <rect x="210" y="196" width="24" height="28" rx="6" fill={monochrome ? '#dce3ff' : '#6c80ff'} />
      {/* Side villa */}
      <path d="M28 126 L64 100 L100 126 V222 H28 V126 Z" fill={wall3} />
      <rect x="46" y="140" width="20" height="20" rx="5" fill={monochrome ? '#5d74ff' : '#4e63f5'} opacity={monochrome ? '.5' : '.7'} />
      <rect x="48" y="184" width="26" height="38" rx="6" fill={monochrome ? '#fff' : '#b8c3ff'} />
      {/* Floating badge card */}
      <g>
        <rect x="216" y="20" width="116" height="44" rx="14" fill="#ffffff" opacity={monochrome ? '0.94' : '1'} />
        <circle cx="243" cy="42" r="11" fill="#e5f9f3" />
        <path d="M238 42.5 L241.5 46 L248 39.5" stroke="#14a986" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="262" y="33" width="54" height="7" rx="3.5" fill="#dce3ff" />
        <rect x="262" y="45" width="36" height="6" rx="3" fill="#eef1ff" />
      </g>
      {/* Trees */}
      <circle cx="282" cy="186" r="26" fill={monochrome ? '#8ea0ff' : '#55d6b3'} opacity="0.92" />
      <rect x="279" y="203" width="6" height="21" rx="3" fill={monochrome ? '#ffffff' : '#b78654'} />
      <circle cx="310" cy="202" r="17" fill={monochrome ? '#b3c0ff' : '#14a986'} opacity="0.88" />
      <rect x="308" y="214" width="4" height="12" rx="2" fill={monochrome ? '#ffffff' : '#b78654'} />
      <circle cx="48" cy="208" r="15" fill={monochrome ? '#8ea0ff' : '#55d6b3'} />
      <rect x="46" y="218" width="4" height="10" rx="2" fill={monochrome ? '#ffffff' : '#b78654'} />
    </svg>
  );
}
