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
      // ----------------- 海 (Sea) -----------------
      case 'tuna':
      case 'tuna_recruit':
        return (
          <g>
            <path d="M15,50 C30,20 70,20 85,50 C70,80 30,80 15,50 Z" fill={colors.main} stroke="#1e3a8a" strokeWidth="2.5" />
            <path d="M15,50 L2,35 L8,50 L2,65 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
            <path d="M50,23 Q58,10 65,22 Z" fill="#93c5fd" />
            <circle cx="72" cy="42" r="6" fill="#ffffff" />
            <circle cx="74" cy="42" r="3" fill="#000000" />
            <path d="M82,50 Q85,52 82,55" fill="none" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round" />
            <path d="M62,40 Q60,50 62,60" fill="none" stroke="#1d4ed8" strokeWidth="2" />
          </g>
        );

      case 'shrimp':
        return (
          <g>
            <path d="M20,60 Q35,25 65,30 Q80,35 75,55 Q60,75 35,70 Z" fill="#f87171" stroke="#991b1b" strokeWidth="2.5" />
            <circle cx="80" cy="50" r="11" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
            <circle cx="70" cy="62" r="9" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
            <path d="M65,30 Q75,10 90,5" fill="none" stroke="#ef4444" strokeWidth="2" />
            <circle cx="62" cy="38" r="5" fill="#ffffff" />
            <circle cx="64" cy="38" r="2.5" fill="#000000" />
          </g>
        );

      case 'scallop':
        return (
          <g>
            {/* Scallop fan shell shape with beautiful scallop ridges */}
            <path
              d="M50,85 C20,80 12,45 20,28 C26,20 38,18 50,18 C62,18 74,20 80,28 C88,45 80,80 50,85 Z"
              fill="#fef08a"
              stroke="#d97706"
              strokeWidth="2.5"
            />
            {/* Fan Shell Grooves */}
            <path
              d="M50,18 L50,85 M35,22 Q42,50 44,82 M65,22 Q58,50 56,82 M24,32 Q36,55 40,80 M76,32 Q64,55 60,80"
              fill="none"
              stroke="#d97706"
              strokeWidth="1.8"
            />
            {/* Shell Base Hinge */}
            <path d="M38,83 L62,83 L58,89 L42,89 Z" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
            {/* Cute Face inside shell */}
            <circle cx="41" cy="50" r="4.5" fill="#1e293b" />
            <circle cx="42.5" cy="48.5" r="1.5" fill="#ffffff" />
            <circle cx="59" cy="50" r="4.5" fill="#1e293b" />
            <circle cx="60.5" cy="48.5" r="1.5" fill="#ffffff" />
            <circle cx="34" cy="56" r="3.5" fill="#f43f5e" opacity="0.6" />
            <circle cx="66" cy="56" r="3.5" fill="#f43f5e" opacity="0.6" />
            <path d="M46,58 Q50,63 54,58" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case 'puffer':
        return (
          <g>
            <circle cx="50" cy="50" r="32" fill="#fbbf24" stroke="#d97706" strokeWidth="2.5" />
            <path d="M18,50 L8,50 M50,18 L50,8 M82,50 L92,50 M50,82 L50,92 M27,27 L18,18 M73,27 L82,18 M27,73 L18,82 M73,73 L82,82" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="42" r="7" fill="#ffffff" />
            <circle cx="62" cy="42" r="3.5" fill="#000000" />
            <circle cx="62" cy="56" r="4" fill="#f87171" opacity="0.6" />
          </g>
        );

      case 'squid':
      case 'octopus':
        return (
          <g>
            <path d="M50,15 C30,15 28,45 35,60 C40,70 50,75 50,75 C50,75 60,70 65,60 C72,45 70,15 50,15 Z" fill="#c084fc" stroke="#7e22ce" strokeWidth="2.5" />
            <path d="M38,68 Q30,85 25,90 M45,72 Q42,88 40,92 M55,72 Q58,88 60,92 M62,68 Q70,85 75,90" fill="none" stroke="#7e22ce" strokeWidth="3" strokeLinecap="round" />
            <circle cx="42" cy="45" r="5" fill="#ffffff" />
            <circle cx="43" cy="45" r="2.5" fill="#000000" />
            <circle cx="58" cy="45" r="5" fill="#ffffff" />
            <circle cx="57" cy="45" r="2.5" fill="#000000" />
          </g>
        );

      case 'eel':
        return (
          <g>
            <path d="M20,70 Q40,30 60,60 T90,40" fill="none" stroke={colors.main} strokeWidth="16" strokeLinecap="round" />
            <path d="M20,70 Q40,30 60,60 T90,40" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.4" />
            <circle cx="86" cy="38" r="4" fill="#ffffff" />
            <circle cx="87" cy="38" r="2" fill="#000000" />
          </g>
        );

      case 'crab':
        return (
          <g>
            <ellipse cx="50" cy="55" rx="26" ry="18" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <path d="M28,45 Q15,30 18,18 Q30,22 32,35 Z M72,45 Q85,30 82,18 Q70,22 68,35 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
            <circle cx="42" cy="48" r="4" fill="#ffffff" />
            <circle cx="43" cy="48" r="2" fill="#000000" />
            <circle cx="58" cy="48" r="4" fill="#ffffff" />
            <circle cx="57" cy="48" r="2" fill="#000000" />
          </g>
        );

      case 'shark':
        return (
          <g>
            <path d="M10,55 C30,30 70,30 90,50 C70,75 30,75 10,55 Z" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
            <path d="M45,34 L52,15 L62,34 Z" fill="#475569" stroke="#1e293b" strokeWidth="2" />
            <path d="M10,55 L2,35 L8,55 L2,75 Z" fill="#475569" stroke="#1e293b" strokeWidth="2" />
            <circle cx="78" cy="46" r="4" fill="#ffffff" />
            <circle cx="79" cy="46" r="2" fill="#ef4444" />
            <path d="M72,56 L76,60 L80,56" fill="none" stroke="#ffffff" strokeWidth="2" />
          </g>
        );

      case 'whale':
        return (
          <g>
            <ellipse cx="50" cy="50" rx="36" ry="24" fill="#0284c7" stroke="#075985" strokeWidth="2.5" />
            <path d="M18,50 L4,35 L10,50 L4,65 Z" fill="#0369a1" stroke="#075985" strokeWidth="2" />
            <path d="M50,26 Q50,10 42,12 Q50,8 58,12 Z" fill="#38bdf8" />
            <circle cx="72" cy="45" r="5" fill="#ffffff" />
            <circle cx="74" cy="45" r="2.5" fill="#000000" />
            <path d="M72,55 Q78,57 82,53" fill="none" stroke="#075985" strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case 'god_whale':
        return (
          <g>
            {/* Poseidon Sea God Aura */}
            <circle cx="50" cy="50" r="44" fill="#0284c7" opacity="0.15" />
            {/* Divine Whale Body */}
            <ellipse cx="50" cy="52" rx="38" ry="26" fill="#0369a1" stroke="#082f49" strokeWidth="2.5" />
            {/* Golden Belly Contour */}
            <path d="M22,58 Q50,78 82,58 Q50,68 22,58 Z" fill="#38bdf8" opacity="0.6" />
            {/* Tail Flukes */}
            <path d="M14,52 L2,32 Q10,52 4,68 Z" fill="#0284c7" stroke="#082f49" strokeWidth="2" />
            {/* Majestic Poseidon Golden Crown & Trident Crest */}
            <path d="M60,26 L66,10 L72,20 L78,6 L84,20 L90,10 L96,26 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="1.8" />
            <circle cx="78" cy="18" r="2.5" fill="#38bdf8" />
            {/* Sea God Water Fountain Spout with Gold Sparkles */}
            <path d="M48,26 Q40,6 30,12 M48,26 Q50,4 52,2 M48,26 Q60,6 68,14" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="30" cy="10" r="1.5" fill="#fef08a" />
            <circle cx="52" cy="2" r="2" fill="#fef08a" />
            <circle cx="68" cy="12" r="1.5" fill="#fef08a" />
            {/* Noble Glowing Eye */}
            <circle cx="74" cy="46" r="6" fill="#fef08a" stroke="#d97706" strokeWidth="1.5" />
            <circle cx="76" cy="46" r="3" fill="#0f172a" />
            <circle cx="77" cy="45" r="1" fill="#ffffff" />
            {/* Divine Trident Mark on Body */}
            <path d="M45,46 L55,46 M50,40 L50,56 M44,40 L44,46 M56,40 L56,46" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case 'kraken':
      case 'kraken_god':
        return (
          <g>
            <path
              d="M50,12 C28,12 24,42 32,62 C40,75 60,75 68,62 C76,42 72,12 50,12 Z"
              fill="#581c87"
              stroke="#3b0764"
              strokeWidth="2.5"
            />
            {/* Tentacles */}
            <path
              d="M26,62 Q10,75 6,92 M34,68 Q22,82 20,95 M44,72 Q40,86 42,96 M56,72 Q60,86 58,96 M66,68 Q78,82 80,95 M74,62 Q90,75 94,92"
              fill="none"
              stroke="#7e22ce"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Sinister Red Eyes */}
            <circle cx="38" cy="42" r="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
            <circle cx="38" cy="42" r="2.5" fill="#000000" />
            <circle cx="62" cy="42" r="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
            <circle cx="62" cy="42" r="2.5" fill="#000000" />
            {/* Dark Aura Mark */}
            <path d="M46,26 L54,26 L50,32 Z" fill="#c084fc" />
          </g>
        );

      case 'leviathan':
        return (
          <g>
            {/* Serpentine Sea Dragon Body */}
            <path d="M12,78 Q35,10 65,65 T96,28" fill="none" stroke="#0369a1" strokeWidth="20" strokeLinecap="round" />
            <path d="M12,78 Q35,10 65,65 T96,28" fill="none" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" />
            {/* Dragon Dorsal Fins */}
            <polygon points="35,30 40,15 48,32" fill="#0284c7" stroke="#082f49" strokeWidth="1.5" />
            <polygon points="55,42 62,25 68,46" fill="#0284c7" stroke="#082f49" strokeWidth="1.5" />
            {/* Dragon Horns & Head */}
            <path d="M82,14 Q88,2 96,6 Q90,18 86,24" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
            <path d="M78,22 Q82,8 88,14" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
            {/* Glowing Dragon Eyes */}
            <circle cx="90" cy="24" r="4.5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
            <circle cx="91" cy="24" r="2" fill="#fef08a" />
            {/* Azure Mystic Breath Wisps */}
            <path d="M96,30 Q100,28 98,36" stroke="#67e8f9" strokeWidth="2" fill="none" />
          </g>
        );

      // ----------------- 🟡 PAC-MAN コラボ (PAC-MAN Collaboration) -----------------
      case 'pacman':
      case 'pacman_hero':
        return (
          <g>
            {/* Glowing Yellow Arcade Sphere */}
            <circle cx="48" cy="50" r="38" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
            {/* Classic PAC-MAN Mouth cutout */}
            <path d="M48,50 L84,30 A38,38 0 0,0 84,70 Z" fill="#0f172a" />
            {/* Cute Eye & Highlight */}
            <circle cx="48" cy="30" r="5" fill="#0f172a" />
            <circle cx="50" cy="28" r="1.5" fill="#ffffff" />
            {/* Power Pellet in front */}
            <circle cx="86" cy="50" r="6" fill="#fef08a" stroke="#eab308" strokeWidth="1.5" className="animate-ping" />
            <circle cx="86" cy="50" r="4.5" fill="#ffffff" />
          </g>
        );

      case 'pacman_god':
      case 'pacman_super':
        return (
          <g>
            {/* Super Cosmic Aura */}
            <circle cx="48" cy="50" r="44" fill="#fde047" opacity="0.3" />
            <path d="M48,6 L54,20 L68,20 L56,30 L60,44 L48,34 L36,44 L40,30 L28,20 L42,20 Z" fill="#fbbf24" opacity="0.4" />
            {/* Super Pac-Man Golden Body */}
            <circle cx="48" cy="50" r="38" fill="#facc15" stroke="#ca8a04" strokeWidth="2.5" />
            <path d="M48,50 L84,28 A38,38 0 0,0 84,72 Z" fill="#0f172a" />
            {/* Superhero Mask / Eyes */}
            <circle cx="46" cy="30" r="6" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
            <circle cx="48" cy="29" r="2.5" fill="#ffffff" />
            {/* Super Power Aura Pellet */}
            <circle cx="88" cy="50" r="7" fill="#f43f5e" stroke="#ffe4e6" strokeWidth="2" />
            <circle cx="88" cy="50" r="4" fill="#ffffff" />
            {/* Cosmic Energy Sparkles */}
            <polygon points="20,20 23,26 30,28 23,30 20,36 17,30 10,28 17,26" fill="#67e8f9" />
          </g>
        );

      case 'pacman_blinky':
        return (
          <g>
            {/* Blinky (Red Ghost) Body */}
            <path
              d="M20,50 C20,25 80,25 80,50 L80,82 L70,72 L60,82 L50,72 L40,82 L30,72 L20,82 Z"
              fill="#ef4444"
              stroke="#991b1b"
              strokeWidth="2.5"
            />
            {/* Big Classic Ghost Eyes (Looking Right) */}
            <ellipse cx="44" cy="44" rx="8" ry="10" fill="#ffffff" />
            <ellipse cx="66" cy="44" rx="8" ry="10" fill="#ffffff" />
            {/* Blue Pupils */}
            <circle cx="47" cy="44" r="4.5" fill="#2563eb" />
            <circle cx="69" cy="44" r="4.5" fill="#2563eb" />
          </g>
        );

      case 'pacman_pinky':
        return (
          <g>
            {/* Pinky (Pink Ghost) Body */}
            <path
              d="M20,50 C20,25 80,25 80,50 L80,82 L70,72 L60,82 L50,72 L40,82 L30,72 L20,82 Z"
              fill="#f472b6"
              stroke="#db2777"
              strokeWidth="2.5"
            />
            {/* Cute Eyes (Looking Up/Left) */}
            <ellipse cx="40" cy="44" rx="8" ry="10" fill="#ffffff" />
            <ellipse cx="62" cy="44" rx="8" ry="10" fill="#ffffff" />
            <circle cx="39" cy="40" r="4.5" fill="#2563eb" />
            <circle cx="61" cy="40" r="4.5" fill="#2563eb" />
            {/* Blush */}
            <circle cx="28" cy="56" r="3.5" fill="#f43f5e" opacity="0.6" />
            <circle cx="74" cy="56" r="3.5" fill="#f43f5e" opacity="0.6" />
          </g>
        );

      case 'pacman_inky':
        return (
          <g>
            {/* Inky (Cyan Ghost) Body */}
            <path
              d="M20,50 C20,25 80,25 80,50 L80,82 L70,72 L60,82 L50,72 L40,82 L30,72 L20,82 Z"
              fill="#38bdf8"
              stroke="#0284c7"
              strokeWidth="2.5"
            />
            {/* Timid Eyes (Looking Down) */}
            <ellipse cx="42" cy="46" rx="8" ry="10" fill="#ffffff" />
            <ellipse cx="64" cy="46" rx="8" ry="10" fill="#ffffff" />
            <circle cx="42" cy="50" r="4.5" fill="#1d4ed8" />
            <circle cx="64" cy="50" r="4.5" fill="#1d4ed8" />
          </g>
        );

      case 'pacman_clyde':
        return (
          <g>
            {/* Clyde (Orange Ghost) Body */}
            <path
              d="M20,50 C20,25 80,25 80,50 L80,82 L70,72 L60,82 L50,72 L40,82 L30,72 L20,82 Z"
              fill="#fb923c"
              stroke="#c2410c"
              strokeWidth="2.5"
            />
            {/* Whimsical Eyes (Looking Left) */}
            <ellipse cx="38" cy="44" rx="8" ry="10" fill="#ffffff" />
            <ellipse cx="60" cy="44" rx="8" ry="10" fill="#ffffff" />
            <circle cx="34" cy="44" r="4.5" fill="#2563eb" />
            <circle cx="56" cy="44" r="4.5" fill="#2563eb" />
          </g>
        );

      case 'pacman_ghost':
      case 'pacman_scared':
        return (
          <g>
            {/* Scared / Vulnerable Blue Ghost */}
            <path
              d="M20,50 C20,25 80,25 80,50 L80,82 L70,72 L60,82 L50,72 L40,82 L30,72 L20,82 Z"
              fill="#1e3a8a"
              stroke="#60a5fa"
              strokeWidth="2.5"
            />
            {/* Freaked Eyes */}
            <rect x="36" y="38" width="6" height="8" fill="#fde047" />
            <rect x="58" y="38" width="6" height="8" fill="#fde047" />
            {/* Squiggly Mouth */}
            <path d="M32,60 L40,56 L48,60 L56,56 L64,60 L70,56" fill="none" stroke="#fde047" strokeWidth="2.5" />
          </g>
        );

      // ----------------- 🐾 陸 (Land) -----------------
      case 'lion':
        return (
          <g>
            {/* Mane */}
            <circle cx="50" cy="50" r="36" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" />
            {/* Head */}
            <circle cx="50" cy="52" r="24" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
            {/* Ears */}
            <circle cx="34" cy="30" r="7" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
            <circle cx="66" cy="30" r="7" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
            {/* Eyes */}
            <circle cx="42" cy="46" r="4" fill="#000000" />
            <circle cx="58" cy="46" r="4" fill="#000000" />
            {/* Nose & Mouth */}
            <path d="M46,55 L54,55 L50,60 Z" fill="#78350f" />
            <path d="M50,60 Q44,66 40,63 M50,60 Q56,66 60,63" fill="none" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case 'panda':
        return (
          <g>
            <circle cx="50" cy="50" r="28" fill="#f97316" stroke="#c2410c" strokeWidth="2.5" />
            {/* Ears */}
            <circle cx="30" cy="28" r="8" fill="#ffffff" stroke="#c2410c" strokeWidth="2" />
            <circle cx="70" cy="28" r="8" fill="#ffffff" stroke="#c2410c" strokeWidth="2" />
            {/* Eye Patches */}
            <ellipse cx="40" cy="46" rx="6" ry="8" fill="#ffffff" />
            <ellipse cx="60" cy="46" rx="6" ry="8" fill="#ffffff" />
            <circle cx="41" cy="46" r="3" fill="#000000" />
            <circle cx="59" cy="46" r="3" fill="#000000" />
            {/* Snout */}
            <circle cx="50" cy="56" r="3" fill="#000000" />
          </g>
        );

      case 'zebra':
        return (
          <g>
            <ellipse cx="50" cy="50" rx="26" ry="30" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
            {/* Stripes */}
            <path d="M30,35 L45,40 M28,50 L48,50 M32,65 L46,60 M70,35 L55,40 M72,50 L52,50 M68,65 L54,60" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="38" cy="42" r="4" fill="#0f172a" />
            <circle cx="62" cy="42" r="4" fill="#0f172a" />
          </g>
        );

      case 'rabbit':
        return (
          <g>
            {/* Long Ears */}
            <path d="M38,40 C30,10 40,5 44,40 Z" fill="#fee2e2" stroke="#ef4444" strokeWidth="2" />
            <path d="M62,40 C70,10 60,5 56,40 Z" fill="#fee2e2" stroke="#ef4444" strokeWidth="2" />
            {/* Head */}
            <circle cx="50" cy="58" r="24" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2.5" />
            <circle cx="42" cy="54" r="4" fill="#ef4444" />
            <circle cx="58" cy="54" r="4" fill="#ef4444" />
            <path d="M48,62 L52,62 L50,65 Z" fill="#f43f5e" />
          </g>
        );

      case 'hyena':
      case 'jaguar':
      case 'wolf':
        return (
          <g>
            <polygon points="50,20 25,45 35,75 65,75 75,45" fill={colors.main} stroke="#0f172a" strokeWidth="2.5" />
            <polygon points="28,25 22,42 36,36" fill="#1e293b" />
            <polygon points="72,25 78,42 64,36" fill="#1e293b" />
            <circle cx="40" cy="48" r="4" fill="#fbbf24" />
            <circle cx="40" cy="48" r="2" fill="#000000" />
            <circle cx="60" cy="48" r="4" fill="#fbbf24" />
            <circle cx="60" cy="48" r="2" fill="#000000" />
            <polygon points="46,62 54,62 50,68" fill="#000000" />
          </g>
        );

      case 'kangaroo':
        return (
          <g>
            <ellipse cx="50" cy="55" rx="24" ry="28" fill="#d97706" stroke="#92400e" strokeWidth="2.5" />
            <circle cx="80" cy="45" r="10" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <circle cx="40" cy="44" r="4" fill="#000000" />
            <circle cx="60" cy="44" r="4" fill="#000000" />
          </g>
        );

      case 'gorilla':
        return (
          <g>
            <ellipse cx="50" cy="50" rx="34" ry="32" fill="#334155" stroke="#0f172a" strokeWidth="3" />
            <path d="M35,38 C35,30 45,30 50,38 C55,30 65,30 65,38 C65,55 35,55 35,38 Z" fill="#64748b" />
            <circle cx="42" cy="42" r="3" fill="#000000" />
            <circle cx="58" cy="42" r="3" fill="#000000" />
            <circle cx="47" cy="48" r="2" fill="#000000" />
            <circle cx="53" cy="48" r="2" fill="#000000" />
          </g>
        );

      case 'bear':
        return (
          <g>
            <circle cx="50" cy="52" r="30" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
            <circle cx="28" cy="30" r="9" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="72" cy="30" r="9" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="40" cy="46" r="4" fill="#0284c7" />
            <circle cx="60" cy="46" r="4" fill="#0284c7" />
            <ellipse cx="50" cy="58" rx="7" ry="5" fill="#38bdf8" />
            <circle cx="50" cy="56" r="3" fill="#0f172a" />
          </g>
        );

      case 'trex':
        return (
          <g>
            <path d="M25,75 C20,35 60,20 85,35 C88,50 75,65 65,70 Z" fill="#15803d" stroke="#14532d" strokeWidth="2.5" />
            <circle cx="68" cy="36" r="5" fill="#facc15" />
            <circle cx="70" cy="36" r="2" fill="#000000" />
            {/* Teeth */}
            <path d="M60,55 L65,62 L70,55 L75,62 L80,55" fill="none" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        );

      case 'mammoth':
      case 'rhino':
      case 'behemoth':
      case 'chimera':
        return (
          <g>
            <ellipse cx="50" cy="52" rx="34" ry="28" fill="#78350f" stroke="#451a03" strokeWidth="3" />
            {/* Horns / Tusks */}
            <path d="M25,65 Q10,50 15,30 M75,65 Q90,50 85,30" fill="none" stroke="#fef08a" strokeWidth="5" strokeLinecap="round" />
            <circle cx="40" cy="45" r="4" fill="#ef4444" />
            <circle cx="60" cy="45" r="4" fill="#ef4444" />
          </g>
        );

      // ----------------- 🦅 空 (Sky) -----------------
      case 'sparrow':
      case 'tit':
        return (
          <g>
            <circle cx="50" cy="50" r="26" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
            {/* Wings */}
            <path d="M26,50 Q10,60 20,70 Z M74,50 Q90,60 80,70 Z" fill="#eab308" />
            <polygon points="46,50 54,50 50,56" fill="#ea580c" />
            <circle cx="42" cy="44" r="3" fill="#000000" />
            <circle cx="58" cy="44" r="3" fill="#000000" />
          </g>
        );

      case 'seagull':
        return (
          <g>
            <ellipse cx="50" cy="50" rx="28" ry="20" fill="#ffffff" stroke="#94a3b8" strokeWidth="2.5" />
            <path d="M22,45 Q5,20 18,15 Q30,25 32,40 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
            <path d="M78,45 Q95,20 82,15 Q70,25 68,40 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
            <polygon points="50,52 65,55 50,58" fill="#f59e0b" />
            <circle cx="42" cy="44" r="3" fill="#000000" />
          </g>
        );

      case 'falcon':
      case 'eagle':
      case 'crow':
      case 'owl':
        return (
          <g>
            {/* Wings Extended */}
            <path d="M50,45 L10,20 Q25,50 35,65 Z M50,45 L90,20 Q75,50 65,65 Z" fill={colors.main} stroke="#0f172a" strokeWidth="2" />
            {/* Body */}
            <ellipse cx="50" cy="55" rx="18" ry="24" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
            {/* Beak */}
            <polygon points="46,50 54,50 50,62" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
            <circle cx="42" cy="44" r="4" fill="#000000" />
            <circle cx="58" cy="44" r="4" fill="#000000" />
          </g>
        );

      case 'pteranodon':
      case 'toucan':
        return (
          <g>
            <path d="M15,40 Q50,15 85,40 Q50,55 15,40 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
            <polygon points="50,35 90,40 50,50" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
            <circle cx="45" cy="38" r="4" fill="#000000" />
          </g>
        );

      case 'pegasus':
        return (
          <g>
            <ellipse cx="50" cy="55" rx="22" ry="24" fill="#ffffff" stroke="#38bdf8" strokeWidth="2" />
            {/* Feather Wings */}
            <path d="M35,45 Q5,15 25,20 Q20,35 32,45 Z M65,45 Q95,15 75,20 Q80,35 68,45 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
            <circle cx="42" cy="48" r="4" fill="#0284c7" />
            <circle cx="58" cy="48" r="4" fill="#0284c7" />
          </g>
        );

      case 'phoenix':
      case 'thunderbird':
      case 'griffon':
      case 'bahamut':
        return (
          <g>
            {/* Blazing Large Wings */}
            <path d="M50,50 Q10,10 5,30 Q15,60 35,70 Z M50,50 Q90,10 95,30 Q85,60 65,70 Z" fill={colors.main} stroke="#0f172a" strokeWidth="2" />
            {/* Crest */}
            <path d="M45,20 L50,5 L55,20 Z" fill="#facc15" />
            <ellipse cx="50" cy="55" rx="16" ry="22" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <polygon points="46,48 54,48 50,60" fill="#ef4444" />
            <circle cx="42" cy="42" r="4" fill="#ef4444" />
            <circle cx="58" cy="42" r="4" fill="#ef4444" />
          </g>
        );

      default:
        return (
          <g>
            <circle cx="50" cy="50" r="30" fill={colors.main} stroke="#0f172a" strokeWidth="2" />
            <circle cx="42" cy="45" r="4" fill="#ffffff" />
            <circle cx="58" cy="45" r="4" fill="#ffffff" />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className} ${
        isAnimated ? 'animate-bounce-gentle' : ''
      }`}
      style={{ width: numericSize, height: numericSize }}
    >
      <svg
        viewBox="0 0 100 100"
        width={numericSize}
        height={numericSize}
        className="w-full h-full drop-shadow-md"
      >
        {renderSvgBody()}
      </svg>
    </div>
  );
};
