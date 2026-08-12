import React from 'react';
import { ElementType } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';

interface Props {
  baseId?: string;
  svgType?: string;
  element?: ElementType;
  className?: string;
  size?: number | 'sm' | 'md' | 'lg';
  isAnimated?: boolean;
}

export const CreatureAvatar: React.FC<Props> = ({
  baseId,
  svgType: propSvgType,
  element: propElement,
  className = '',
  size = 80,
  isAnimated = false,
}) => {
  // Derive svgType and element if baseId is provided
  const baseSpec = baseId ? CREATURE_DATABASE[baseId] : null;
  const svgType = propSvgType || baseSpec?.svgType || 'tuna';
  const element: ElementType = propElement || baseSpec?.element || 'water';

  // Convert size string to number if string passed
  let numericSize = 80;
  if (typeof size === 'number') {
    numericSize = size;
  } else if (size === 'sm') {
    numericSize = 48;
  } else if (size === 'md') {
    numericSize = 64;
  } else if (size === 'lg') {
    numericSize = 96;
  }

  const getElementColor = (el: ElementType) => {
    switch (el) {
      case 'water':
        return { main: '#3b82f6', glow: '#60a5fa', bg: '#dbeafe' };
      case 'electric':
        return { main: '#eab308', glow: '#fde047', bg: '#fef9c3' };
      case 'flame':
        return { main: '#ef4444', glow: '#fca5a5', bg: '#fee2e2' };
      case 'poison':
        return { main: '#a855f7', glow: '#c084fc', bg: '#f3e8ff' };
      case 'dark':
        return { main: '#475569', glow: '#94a3b8', bg: '#f1f5f9' };
      case 'cosmic':
        return { main: '#ec4899', glow: '#f472b6', bg: '#fce7f3' };
      default:
        return { main: '#3b82f6', glow: '#60a5fa', bg: '#dbeafe' };
    }
  };

  const colors = getElementColor(element);

  const renderSvgBody = () => {
    switch (svgType) {
      case 'tuna':
      case 'tuna_recruit':
        return (
          <g>
            {/* Tuna fish body */}
            <path
              d="M15,50 C30,20 70,20 85,50 C70,80 30,80 15,50 Z"
              fill={colors.main}
              stroke="#1e3a8a"
              strokeWidth="2.5"
            />
            {/* Tail */}
            <path d="M15,50 L2,35 L8,50 L2,65 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
            {/* Fin */}
            <path d="M50,23 Q58,10 65,22 Z" fill="#93c5fd" />
            {/* Eye */}
            <circle cx="72" cy="42" r="6" fill="#ffffff" />
            <circle cx="74" cy="42" r="3" fill="#000000" />
            {/* Cute mouth */}
            <path d="M82,50 Q85,52 82,55" fill="none" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round" />
            {/* Gills */}
            <path d="M62,40 Q60,50 62,60" fill="none" stroke="#1d4ed8" strokeWidth="2" />
          </g>
        );

      case 'tuna_knight':
        return (
          <g>
            {/* Armor Tuna */}
            <path
              d="M15,50 C30,18 70,18 85,50 C70,82 30,82 15,50 Z"
              fill="#2563eb"
              stroke="#0f172a"
              strokeWidth="3"
            />
            {/* Knight Helmet */}
            <path d="M60,25 C75,25 85,35 85,50 C75,50 65,45 60,25 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
            <path d="M72,32 L82,32 L82,38 L72,38 Z" fill="#0284c7" />
            {/* Sword */}
            <path d="M45,15 L75,10 L70,22 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
            {/* Tail */}
            <path d="M15,50 L2,30 L8,50 L2,70 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2" />
          </g>
        );

      case 'shrimp':
        return (
          <g>
            {/* Curved Shrimp Body */}
            <path
              d="M20,60 Q35,25 65,30 Q80,35 75,55 Q60,75 35,70 Z"
              fill="#f87171"
              stroke="#991b1b"
              strokeWidth="2.5"
            />
            {/* Boxing Gloves */}
            <circle cx="80" cy="50" r="11" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
            <circle cx="70" cy="62" r="9" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
            {/* Antennae */}
            <path d="M65,30 Q75,10 90,5" fill="none" stroke="#ef4444" strokeWidth="2" />
            <path d="M65,30 Q80,15 95,15" fill="none" stroke="#ef4444" strokeWidth="2" />
            {/* Eye */}
            <circle cx="62" cy="38" r="5" fill="#ffffff" />
            <circle cx="64" cy="38" r="2.5" fill="#000000" />
          </g>
        );

      case 'shrimp_thunder':
        return (
          <g>
            {/* Electric Prawn Boxer */}
            <path
              d="M20,60 Q35,20 65,25 Q80,30 75,50 Q60,70 35,65 Z"
              fill="#eab308"
              stroke="#854d0e"
              strokeWidth="3"
            />
            {/* Thunder Gloves */}
            <circle cx="82" cy="45" r="13" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
            {/* Electric aura sparks */}
            <path d="M82,32 L86,40 L80,42 L85,52" fill="none" stroke="#ffffff" strokeWidth="2" />
            {/* Antennae Lightning */}
            <path d="M65,25 L75,10 L70,8 L85,0" fill="none" stroke="#eab308" strokeWidth="2.5" />
            {/* Eye */}
            <circle cx="60" cy="32" r="5" fill="#ffffff" />
            <circle cx="62" cy="32" r="2.5" fill="#000000" />
          </g>
        );

      case 'scallop':
        return (
          <g>
            {/* Fan Shell */}
            <path
              d="M15,70 Q50,15 85,70 Q50,85 15,70 Z"
              fill="#fef08a"
              stroke="#a16207"
              strokeWidth="2.5"
            />
            {/* Shell Ridges */}
            <path d="M50,80 L25,45 M50,80 L38,30 M50,80 L50,22 M50,80 L62,30 M50,80 L75,45" stroke="#ca8a04" strokeWidth="1.5" />
            {/* Peeking Pearl Eye */}
            <circle cx="50" cy="55" r="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="50" cy="55" r="4" fill="#0284c7" />
          </g>
        );

      case 'puffer':
        return (
          <g>
            {/* Round Puffer Body */}
            <circle cx="50" cy="50" r="32" fill="#facc15" stroke="#713f12" strokeWidth="2.5" />
            {/* Spikes */}
            <path d="M20,30 L10,20 L28,38" fill="#ca8a04" stroke="#713f12" strokeWidth="1.5" />
            <path d="M50,18 L50,4 L55,20" fill="#ca8a04" stroke="#713f12" strokeWidth="1.5" />
            <path d="M80,30 L90,20 L72,38" fill="#ca8a04" stroke="#713f12" strokeWidth="1.5" />
            <path d="M82,70 L94,80 L70,72" fill="#ca8a04" stroke="#713f12" strokeWidth="1.5" />
            <path d="M18,70 L6,80 L30,72" fill="#ca8a04" stroke="#713f12" strokeWidth="1.5" />
            {/* Angry Eyes */}
            <circle cx="40" cy="42" r="6" fill="#ffffff" />
            <circle cx="42" cy="42" r="3" fill="#000000" />
            <circle cx="65" cy="42" r="6" fill="#ffffff" />
            <circle cx="63" cy="42" r="3" fill="#000000" />
            {/* Puffed Cheeks */}
            <circle cx="30" cy="54" r="5" fill="#fef08a" opacity="0.6" />
            <circle cx="75" cy="54" r="5" fill="#fef08a" opacity="0.6" />
          </g>
        );

      case 'eel':
        return (
          <g>
            {/* S-curve Eel Body */}
            <path
              d="M10,75 C25,40 40,80 60,35 C70,15 85,25 90,40"
              fill="none"
              stroke="#eab308"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Inner Belly */}
            <path
              d="M10,75 C25,40 40,80 60,35 C70,15 85,25 90,40"
              fill="none"
              stroke="#fef08a"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Head Eye */}
            <circle cx="86" cy="38" r="4" fill="#000000" />
            <circle cx="87" cy="37" r="1.5" fill="#ffffff" />
            {/* Electric Zigzags */}
            <path d="M25,50 L30,42 L26,40 L32,30" fill="none" stroke="#38bdf8" strokeWidth="2" />
          </g>
        );

      case 'squid':
        return (
          <g>
            {/* Triangular Squid Head */}
            <path d="M50,10 L80,55 L20,55 Z" fill="#c084fc" stroke="#581c87" strokeWidth="2.5" />
            {/* Mantle fins */}
            <path d="M50,10 L90,30 L80,55 Z" fill="#a855f7" />
            <path d="M50,10 L10,30 L20,55 Z" fill="#a855f7" />
            {/* Tentacles */}
            <path d="M25,55 C20,75 25,90 30,95" fill="none" stroke="#9333ea" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M40,55 C38,75 42,90 45,95" fill="none" stroke="#9333ea" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M60,55 C58,75 62,90 65,95" fill="none" stroke="#9333ea" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M75,55 C80,75 75,90 70,95" fill="none" stroke="#9333ea" strokeWidth="3.5" strokeLinecap="round" />
            {/* Glowing Ninja Eyes */}
            <ellipse cx="40" cy="45" rx="5" ry="3" fill="#facc15" />
            <ellipse cx="60" cy="45" rx="5" ry="3" fill="#facc15" />
          </g>
        );

      case 'kraken':
        return (
          <g>
            {/* Poison Kraken */}
            <circle cx="50" cy="35" r="28" fill="#581c87" stroke="#1e1b4b" strokeWidth="3" />
            {/* Big Evil Eye */}
            <circle cx="50" cy="35" r="12" fill="#a855f7" />
            <circle cx="50" cy="35" r="5" fill="#facc15" />
            <circle cx="50" cy="35" r="2" fill="#000000" />
            {/* Wavy Poison Tentacles */}
            <path d="M15,45 C-5,65 10,85 20,95" fill="none" stroke="#c084fc" strokeWidth="6" strokeLinecap="round" />
            <path d="M35,55 C25,75 35,90 40,98" fill="none" stroke="#a855f7" strokeWidth="6" strokeLinecap="round" />
            <path d="M65,55 C75,75 65,90 60,98" fill="none" stroke="#a855f7" strokeWidth="6" strokeLinecap="round" />
            <path d="M85,45 C105,65 90,85 80,95" fill="none" stroke="#c084fc" strokeWidth="6" strokeLinecap="round" />
          </g>
        );

      case 'crab':
      case 'crab_magma':
        return (
          <g>
            {/* Crab Shell */}
            <path
              d="M25,40 C25,25 75,25 75,40 C80,65 20,65 25,40 Z"
              fill={svgType === 'crab_magma' ? '#ef4444' : '#f97316'}
              stroke="#7c2d12"
              strokeWidth="2.5"
            />
            {/* Big Claws */}
            <path d="M15,35 Q0,20 10,10 Q25,15 22,32 Z" fill="#dc2626" stroke="#7c2d12" strokeWidth="2" />
            <path d="M85,35 Q100,20 90,10 Q75,15 78,32 Z" fill="#dc2626" stroke="#7c2d12" strokeWidth="2" />
            {/* Stalk Eyes */}
            <path d="M35,28 L35,18" stroke="#7c2d12" strokeWidth="3" />
            <circle cx="35" cy="16" r="4" fill="#ffffff" />
            <circle cx="35" cy="16" r="2" fill="#000000" />
            <path d="M65,28 L65,18" stroke="#7c2d12" strokeWidth="3" />
            <circle cx="65" cy="16" r="4" fill="#ffffff" />
            <circle cx="65" cy="16" r="2" fill="#000000" />
            {/* Crab Legs */}
            <path d="M20,55 L5,65 M20,60 L8,75 M80,55 L95,65 M80,60 L92,75" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      case 'angler':
        return (
          <g>
            {/* Angler body */}
            <circle cx="45" cy="52" r="28" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
            {/* Lure stalk & glowing ball */}
            <path d="M30,28 C20,10 50,0 68,12" fill="none" stroke="#64748b" strokeWidth="2.5" />
            <circle cx="70" cy="14" r="8" fill="#fde047" stroke="#eab308" strokeWidth="2" />
            {/* Scary Sharp Teeth Mouth */}
            <path d="M45,52 L70,45 L45,70 Z" fill="#0284c7" />
            <path d="M48,50 L53,58 L58,50 L63,58 L68,52" fill="none" stroke="#ffffff" strokeWidth="2" />
            {/* Glow eye */}
            <circle cx="30" cy="42" r="5" fill="#38bdf8" />
          </g>
        );

      case 'mecha_shark':
        return (
          <g>
            {/* Armor Shark */}
            <path
              d="M10,50 C30,15 80,20 95,50 C80,80 30,85 10,50 Z"
              fill="#64748b"
              stroke="#0f172a"
              strokeWidth="3"
            />
            {/* Cyber Visor */}
            <path d="M70,38 L92,46 L75,52 Z" fill="#ef4444" />
            {/* Dorsal Fin Weapon Cannon */}
            <path d="M40,25 L55,5 L65,22 Z" fill="#475569" stroke="#0f172a" strokeWidth="2" />
            <circle cx="60" cy="12" r="3" fill="#38bdf8" />
            {/* Mechanical Gills */}
            <line x1="55" y1="42" x2="55" y2="58" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="48" y1="42" x2="48" y2="58" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="41" y1="42" x2="41" y2="58" stroke="#38bdf8" strokeWidth="2.5" />
          </g>
        );

      case 'oarfish':
        return (
          <g>
            {/* Long Ribbon Body */}
            <path
              d="M10,65 Q30,25 50,65 Q70,25 90,40"
              fill="none"
              stroke="#f472b6"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Red Crest on Head */}
            <path d="M85,30 Q92,10 98,5 Q90,25 85,30 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
            {/* Stars spark */}
            <circle cx="90" cy="40" r="3" fill="#ffffff" />
            <circle cx="50" cy="30" r="2" fill="#ffffff" />
            <circle cx="20" cy="40" r="2" fill="#ffffff" />
          </g>
        );

      case 'salmon_dragon':
        return (
          <g>
            {/* Flaming Dragon Salmon */}
            <path
              d="M15,50 C35,15 75,15 90,50 C75,85 35,85 15,50 Z"
              fill="#dc2626"
              stroke="#7f1d1d"
              strokeWidth="3"
            />
            {/* Horns */}
            <path d="M70,20 L80,2 L72,25 Z" fill="#facc15" />
            <path d="M60,18 L68,5 L63,22 Z" fill="#facc15" />
            {/* Flame Breath */}
            <path d="M88,52 Q98,50 94,62 Q85,58 88,52 Z" fill="#f97316" />
            {/* Fierce Eye */}
            <polygon points="72,38 82,42 75,46" fill="#facc15" />
          </g>
        );

      case 'god_whale':
      case 'leviathan':
        return (
          <g>
            {/* Massive Whale Silhouette */}
            <path
              d="M10,55 C20,20 80,15 95,50 C85,75 40,85 10,55 Z"
              fill={svgType === 'god_whale' ? '#0284c7' : '#312e81'}
              stroke={svgType === 'god_whale' ? '#38bdf8' : '#a855f7'}
              strokeWidth="3.5"
            />
            {/* Crown or Horn */}
            <polygon points="75,20 82,5 88,20 95,12 90,28" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
            {/* Glowing Rune Lines */}
            <path d="M35,50 Q55,40 75,52" fill="none" stroke="#f0f9ff" strokeWidth="2.5" strokeDasharray="3 3" />
            {/* Divine Eye */}
            <circle cx="80" cy="40" r="6" fill="#ffffff" />
            <circle cx="82" cy="40" r="3" fill={svgType === 'god_whale' ? '#0284c7' : '#9333ea'} />
          </g>
        );

      default:
        return (
          <g>
            <circle cx="50" cy="50" r="35" fill={colors.main} stroke="#ffffff" strokeWidth="2" />
            <circle cx="40" cy="40" r="5" fill="#ffffff" />
            <circle cx="60" cy="40" r="5" fill="#ffffff" />
            <path d="M40,60 Q50,70 60,60" fill="none" stroke="#ffffff" strokeWidth="3" />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-2xl p-2 transition-transform duration-300 ${
        isAnimated ? 'animate-bounce' : ''
      } ${className}`}
      style={{
        width: numericSize,
        height: numericSize,
        backgroundColor: colors.bg,
        boxShadow: `0 4px 14px ${colors.glow}40`,
      }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
        {renderSvgBody()}
      </svg>
    </div>
  );
};
