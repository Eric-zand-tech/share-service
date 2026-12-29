import type { Market } from '@/lib/types';

export type ProductVisualType =
  | 'plug-eu'
  | 'plug-uk'
  | 'switch-neutral'
  | 'doorbell-rf'
  | 'relay-mini'
  | 'relay-din';

export function ProductVisual({
  type,
  market,
  className = 'w-full h-56',
}: {
  type: ProductVisualType;
  market: Market;
  className?: string;
}) {
  if (type === 'plug-eu') {
    return (
      <svg viewBox="0 0 320 220" className={className} role="img" aria-label="EU Type F Schuko Smart Plug">
        <defs>
          <linearGradient id="euBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e8e8ed" />
          </linearGradient>
        </defs>
        <rect x="85" y="28" width="150" height="164" rx="44" fill="url(#euBody)" stroke="#d2d2d7" strokeWidth="2" />
        <circle cx="160" cy="110" r="54" fill="#f5f5f7" stroke="#c7c7cc" strokeWidth="2" />
        {/* Schuko top & bottom grounding clips */}
        <rect x="155" y="54" width="10" height="12" rx="2" fill="#8e8e93" />
        <rect x="155" y="154" width="10" height="12" rx="2" fill="#8e8e93" />
        {/* Two round EU socket holes */}
        <circle cx="136" cy="110" r="9" fill="#1d1d1f" />
        <circle cx="184" cy="110" r="9" fill="#1d1d1f" />
        {/* Subtle Apple-like LED status ring */}
        <circle cx="160" cy="110" r="59" fill="none" stroke="#0071e3" strokeWidth="2" strokeDasharray="16 8" opacity="0.7" />
        <text x="160" y="206" textAnchor="middle" fill="#6e6e73" fontSize="11" fontWeight="600">
          EU TYPE F · SCHUKO 16A / 3680W
        </text>
      </svg>
    );
  }

  if (type === 'plug-uk') {
    return (
      <svg viewBox="0 0 320 220" className={className} role="img" aria-label="UK BS 1363 Type G Smart Plug">
        <defs>
          <linearGradient id="ukBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e8e8ed" />
          </linearGradient>
        </defs>
        <rect x="78" y="30" width="164" height="156" rx="28" fill="url(#ukBody)" stroke="#d2d2d7" strokeWidth="2" />
        {/* UK Type G 3 rectangular shuttered slots */}
        <rect x="154" y="64" width="12" height="24" rx="2" fill="#1d1d1f" />
        <rect x="116" y="114" width="24" height="12" rx="2" fill="#1d1d1f" />
        <rect x="180" y="114" width="24" height="12" rx="2" fill="#1d1d1f" />
        {/* 13A Fuse badge */}
        <rect x="132" y="144" width="56" height="18" rx="9" fill="#1d1d1f" />
        <text x="160" y="156" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="600">
          13A FUSED
        </text>
        {/* Status LED */}
        <circle cx="216" cy="54" r="4" fill="#0071e3" />
        <text x="160" y="206" textAnchor="middle" fill="#6e6e73" fontSize="11" fontWeight="600">
          UK TYPE G · BS 1363 13A / 2990W
        </text>
      </svg>
    );
  }

  if (type === 'switch-neutral') {
    return (
      <svg viewBox="0 0 320 220" className={className} role="img" aria-label="Smart Wall Switch">
        <rect x="76" y="24" width="168" height="168" rx="18" fill="#ffffff" stroke="#d2d2d7" strokeWidth="2" />
        <rect x="92" y="40" width="136" height="136" rx="12" fill="#f5f5f7" stroke="#e5e5ea" strokeWidth="1.5" />
        {/* Crisp vertical divider for 2-gang aesthetic */}
        <line x1="160" y1="48" x2="160" y2="168" stroke="#d2d2d7" strokeWidth="1.5" />
        {/* Soft LED bars */}
        <rect x="116" y="146" width="22" height="3" rx="1.5" fill="#0071e3" />
        <rect x="182" y="146" width="22" height="3" rx="1.5" fill="#86868b" />
        <text x="160" y="208" textAnchor="middle" fill="#6e6e73" fontSize="11" fontWeight="600">
          {market === 'UK' ? 'UK BS 4662 · 21MM SHALLOW NO-NEUTRAL' : 'EU 60MM FLUSH · MATTER OVER THREAD'}
        </text>
      </svg>
    );
  }

  if (type === 'doorbell-rf') {
    return (
      <svg viewBox="0 0 320 220" className={className} role="img" aria-label="Battery-Free Kinetic Wireless Doorbell">
        {/* Outdoor Kinetic Button */}
        <rect x="52" y="42" width="76" height="134" rx="22" fill="#1d1d1f" />
        <circle cx="90" cy="116" r="24" fill="#2c2c2e" stroke="#48484a" strokeWidth="2" />
        <circle cx="90" cy="116" r="14" fill="none" stroke="#0071e3" strokeWidth="2" />
        <text x="90" y="70" textAnchor="middle" fill="#a1a1a6" fontSize="8" fontWeight="600">
          KINETIC IP65
        </text>
        {/* RF 868MHz waves */}
        <path d="M142 96 Q154 108 142 120" fill="none" stroke="#0071e3" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M154 86 Q172 108 154 130" fill="none" stroke="#0071e3" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        <text x="155" y="74" textAnchor="middle" fill="#0071e3" fontSize="9" fontWeight="700">
          868MHz
        </text>
        {/* Indoor Smart Chime */}
        <rect x="182" y="54" width="88" height="110" rx="26" fill="#ffffff" stroke="#d2d2d7" strokeWidth="2" />
        <circle cx="226" cy="109" r="28" fill="#f5f5f7" stroke="#0071e3" strokeWidth="2" strokeDasharray="6 4" />
        <text x="226" y="112" textAnchor="middle" fill="#1d1d1f" fontSize="9" fontWeight="600">
          {market} CHIME
        </text>
        <text x="160" y="206" textAnchor="middle" fill="#6e6e73" fontSize="11" fontWeight="600">
          ZERO BATTERIES · 300M RF + MATTER BRIDGE
        </text>
      </svg>
    );
  }

  if (type === 'relay-din') {
    return (
      <svg viewBox="0 0 320 220" className={className} role="img" aria-label="DIN Rail Dual 16A Ethernet Smart Relay">
        {/* DIN rail bar */}
        <rect x="34" y="96" width="252" height="24" rx="4" fill="#d2d2d7" />
        {/* Module housing */}
        <rect x="108" y="28" width="104" height="158" rx="12" fill="#161617" stroke="#3a3a3c" strokeWidth="2" />
        {/* Top terminals */}
        <rect x="122" y="38" width="18" height="14" rx="3" fill="#48484a" />
        <rect x="151" y="38" width="18" height="14" rx="3" fill="#48484a" />
        <rect x="180" y="38" width="18" height="14" rx="3" fill="#48484a" />
        {/* Center telemetry */}
        <rect x="122" y="68" width="76" height="44" rx="6" fill="#000000" stroke="#2c2c2e" />
        <circle cx="136" cy="84" r="3.5" fill="#30d158" />
        <circle cx="152" cy="84" r="3.5" fill="#0071e3" />
        <text x="160" y="102" textAnchor="middle" fill="#f5f5f7" fontSize="9" fontWeight="600">
          DIN 2PM · LAN
        </text>
        {/* RJ45 Ethernet port */}
        <rect x="140" y="128" width="40" height="26" rx="4" fill="#2c2c2e" stroke="#636366" />
        <text x="160" y="144" textAnchor="middle" fill="#a1a1a6" fontSize="8" fontWeight="700">
          RJ45
        </text>
        <text x="160" y="208" textAnchor="middle" fill="#6e6e73" fontSize="11" fontWeight="600">
          35MM DIN RAIL · DUAL 16A · ETHERNET + MQTT
        </text>
      </svg>
    );
  }

  // relay-mini
  return (
    <svg viewBox="0 0 320 220" className={className} role="img" aria-label="In-Wall Smart Relay Mini Gen3">
      <rect x="86" y="34" width="148" height="148" rx="26" fill="#0b3b5c" stroke="#0071e3" strokeWidth="2" />
      <text x="160" y="74" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
        AURAON MINI GEN3
      </text>
      <text x="160" y="92" textAnchor="middle" fill="#93c5fd" fontSize="9" fontWeight="600">
        ESP32-C6 · 16A · LOCAL MQTT
      </text>
      {/* Terminal block */}
      <rect x="102" y="124" width="116" height="42" rx="8" fill="#091e2e" />
      {['O', 'L', 'I', 'SW', 'N'].map((label, idx) => (
        <g key={label} transform={`translate(${110 + idx * 21}, 132)`}>
          <circle cx="8" cy="10" r="6" fill="#d2d2d7" />
          <text x="8" y="27" textAnchor="middle" fill="#e5e5ea" fontSize="8" fontWeight="700">
            {label}
          </text>
        </g>
      ))}
      <text x="160" y="206" textAnchor="middle" fill="#6e6e73" fontSize="11" fontWeight="600">
        29 × 34 × 16 MM · IN-WALL RELAY ({market})
      </text>
    </svg>
  );
}
