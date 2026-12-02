import React from 'react';
import { Sparkles, Flame, Check } from 'lucide-react';

export default function LivePizzaPreview({ base, sauce, cheese, veggies = [], price = 0 }) {
  // Map base to crust styling
  const getCrustColor = () => {
    const name = base?.name?.toLowerCase() || '';
    if (name.includes('wheat')) return { rim: '#B45309', center: '#D97706', label: '100% Whole Wheat Grain' };
    if (name.includes('pan')) return { rim: '#CA8A04', center: '#FDE047', label: 'Golden Deep Pan Fluffy' };
    if (name.includes('stuffed')) return { rim: '#EAB308', center: '#FEF08A', label: 'Gooey Cheese-Stuffed Crust' };
    if (name.includes('hand')) return { rim: '#D97706', center: '#FCD34D', label: 'Hand-Tossed Artisan Rim' };
    return { rim: '#D97706', center: '#FDE68A', label: 'Classic Thin Crispy Rim' };
  };

  // Map sauce to color
  const getSauceColor = () => {
    const name = sauce?.name?.toLowerCase() || '';
    if (name.includes('alfredo')) return { color: '#FEFCE8', opacity: 0.95, label: 'Creamy Garlic Alfredo' };
    if (name.includes('bbq')) return { color: '#78350F', opacity: 0.95, label: 'Smoky Bourbon BBQ' };
    if (name.includes('peri')) return { color: '#EA580C', opacity: 0.95, label: 'Spicy Peri-Peri Arrabbiata' };
    if (name.includes('pesto')) return { color: '#15803D', opacity: 0.95, label: 'Basil Pesto Verde' };
    return { color: '#DC2626', opacity: 0.95, label: 'San Marzano Marinara' };
  };

  // Map cheese to color
  const getCheeseDetails = () => {
    const name = cheese?.name?.toLowerCase() || '';
    if (name.includes('cheddar')) return { fill: '#F59E0B', spots: '#B45309', label: 'Aged Sharp Cheddar' };
    if (name.includes('quattro')) return { fill: '#FBBF24', spots: '#D97706', label: 'Four Cheese Quattro' };
    if (name.includes('parmesan')) return { fill: '#FEF08A', spots: '#CA8A04', label: 'Shaved Italian Parmesan' };
    if (name.includes('vegan')) return { fill: '#F8FAFC', spots: '#E2E8F0', label: 'Artisanal Vegan Melt' };
    return { fill: '#FEF3C7', spots: '#D97706', label: 'Fresh Shredded Mozzarella' };
  };

  const crust = getCrustColor();
  const sauceStyle = getSauceColor();
  const cheeseStyle = getCheeseDetails();

  // Pre-calculated coordinates for vegetables to display them neatly
  const veggiePositions = {
    pepper: [
      { cx: 160, cy: 130, angle: 30, color: '#16A34A' },
      { cx: 230, cy: 150, angle: -45, color: '#DC2626' },
      { cx: 140, cy: 220, angle: 15, color: '#EAB308' },
      { cx: 240, cy: 230, angle: 70, color: '#16A34A' },
      { cx: 185, cy: 185, angle: -20, color: '#DC2626' }
    ],
    mushroom: [
      { cx: 130, cy: 160, rot: 15 },
      { cx: 250, cy: 180, rot: -40 },
      { cx: 190, cy: 250, rot: 80 },
      { cx: 175, cy: 140, rot: -10 },
      { cx: 215, cy: 210, rot: 45 }
    ],
    onion: [
      { cx: 140, cy: 190, r: 25, rot: 10 },
      { cx: 230, cy: 130, r: 22, rot: 60 },
      { cx: 210, cy: 250, r: 24, rot: -30 },
      { cx: 170, cy: 230, r: 20, rot: 120 }
    ],
    olive: [
      { cx: 120, cy: 140 },
      { cx: 260, cy: 150 },
      { cx: 160, cy: 250 },
      { cx: 240, cy: 210 },
      { cx: 190, cy: 165 },
      { cx: 210, cy: 125 }
    ],
    jalapeno: [
      { cx: 150, cy: 170 },
      { cx: 240, cy: 170 },
      { cx: 180, cy: 215 },
      { cx: 220, cy: 140 },
      { cx: 170, cy: 125 }
    ],
    corn: [
      { cx: 135, cy: 175 }, { cx: 145, cy: 180 }, { cx: 140, cy: 185 },
      { cx: 225, cy: 160 }, { cx: 235, cy: 165 }, { cx: 230, cy: 170 },
      { cx: 175, cy: 240 }, { cx: 185, cy: 245 }, { cx: 180, cy: 250 },
      { cx: 195, cy: 150 }, { cx: 205, cy: 155 }
    ],
    tomato: [
      { cx: 160, cy: 150 },
      { cx: 225, cy: 195 },
      { cx: 150, cy: 215 },
      { cx: 210, cy: 225 }
    ],
    spinach: [
      { cx: 150, cy: 135, rot: 25 },
      { cx: 235, cy: 145, rot: -30 },
      { cx: 170, cy: 195, rot: 50 },
      { cx: 220, cy: 235, rot: -70 }
    ]
  };

  const hasVeggie = (keyword) => {
    return veggies.some(v => (typeof v === 'string' ? v : v.name || '').toLowerCase().includes(keyword));
  };

  return (
    <div className="relative bg-gradient-to-b from-stone-900 to-stone-950 rounded-3xl p-6 text-white shadow-2xl overflow-hidden border border-stone-800">
      
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-radial from-amber-500/10 via-transparent to-transparent pointer-events-none" />

      {/* Header Info */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2.5 py-1 rounded-full inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Live Oven Preview
          </span>
          <h3 className="text-xl font-display font-extrabold text-white mt-1">Artisan 12" Pie</h3>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-amber-400">₹{price}</p>
          <p className="text-[11px] text-stone-400">Estimated Total</p>
        </div>
      </div>

      {/* SVG Canvas Pizza Rendering */}
      <div className="relative flex items-center justify-center py-4 my-2">
        <svg 
          viewBox="0 0 380 380" 
          className="w-full max-w-[320px] sm:max-w-[340px] h-auto pizza-canvas-shadow transition-all duration-500"
        >
          <defs>
            {/* Crust Texture Radial Gradient */}
            <radialGradient id="crustGrad" cx="50%" cy="50%" r="50%">
              <stop offset="85%" stopColor={crust.rim} />
              <stop offset="96%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#451A03" />
            </radialGradient>

            {/* Sauce Gradient */}
            <radialGradient id="sauceGrad" cx="45%" cy="45%" r="50%">
              <stop offset="0%" stopColor={sauceStyle.color} stopOpacity="1" />
              <stop offset="90%" stopColor={sauceStyle.color} stopOpacity={sauceStyle.opacity} />
              <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0.9" />
            </radialGradient>

            {/* Cheese Melt Gradient */}
            <radialGradient id="cheeseGrad" cx="50%" cy="50%" r="50%">
              <stop offset="30%" stopColor={cheeseStyle.fill} />
              <stop offset="85%" stopColor={cheeseStyle.fill} />
              <stop offset="98%" stopColor={cheeseStyle.spots} stopOpacity="0.8" />
            </radialGradient>
          </defs>

          {/* 1. Crust Layer (Base) */}
          <circle cx="190" cy="190" r="170" fill="url(#crustGrad)" stroke="#572202" strokeWidth="4" />
          
          {/* Crust Rim details */}
          <circle cx="190" cy="190" r="162" fill="none" stroke="#FDE68A" strokeWidth="2" strokeDasharray="12,18" opacity="0.4" />
          <circle cx="190" cy="190" r="150" fill={crust.center} />

          {/* 2. Sauce Layer */}
          {sauce && (
            <circle 
              cx="190" 
              cy="190" 
              r="142" 
              fill="url(#sauceGrad)" 
              className="transition-all duration-500"
            />
          )}

          {/* 3. Melted Cheese Layer */}
          {cheese && (
            <g className="transition-all duration-500">
              <circle cx="190" cy="190" r="136" fill="url(#cheeseGrad)" opacity="0.95" />
              {/* Melt spots and blisters */}
              <circle cx="150" cy="140" r="9" fill={cheeseStyle.spots} opacity="0.6" />
              <circle cx="230" cy="170" r="14" fill={cheeseStyle.spots} opacity="0.5" />
              <circle cx="180" cy="220" r="11" fill={cheeseStyle.spots} opacity="0.7" />
              <circle cx="210" cy="130" r="8" fill={cheeseStyle.spots} opacity="0.6" />
              <circle cx="140" cy="200" r="12" fill={cheeseStyle.spots} opacity="0.5" />
              <circle cx="230" cy="225" r="9" fill={cheeseStyle.spots} opacity="0.6" />
            </g>
          )}

          {/* 4. Vegetable Toppings Layer */}
          <g id="toppings-layer">
            {/* Bell Peppers */}
            {hasVeggie('pepper') && veggiePositions.pepper.map((p, i) => (
              <path
                key={`pep_${i}`}
                d={`M ${p.cx-12} ${p.cy-4} C ${p.cx-8} ${p.cy-12}, ${p.cx+10} ${p.cy-10}, ${p.cx+14} ${p.cy+4} C ${p.cx+8} ${p.cy+10}, ${p.cx-8} ${p.cy+8}, ${p.cx-12} ${p.cy-4} Z`}
                fill={p.color}
                stroke="#0f172a"
                strokeWidth="1.2"
                transform={`rotate(${p.angle} ${p.cx} ${p.cy})`}
                className="animate-in fade-in"
              />
            ))}

            {/* Sautéed Mushrooms */}
            {hasVeggie('mushroom') && veggiePositions.mushroom.map((m, i) => (
              <g key={`mush_${i}`} transform={`rotate(${m.rot} ${m.cx} ${m.cy})`} className="animate-in fade-in">
                <path d={`M ${m.cx-12} ${m.cy} A 12 12 0 0 1 ${m.cx+12} ${m.cy} Z`} fill="#A8A29E" stroke="#57534E" strokeWidth="1.2" />
                <rect x={m.cx-3} y={m.cy} width="6" height="8" rx="2" fill="#E7E5E4" stroke="#57534E" strokeWidth="1" />
              </g>
            ))}

            {/* Red Onions */}
            {hasVeggie('onion') && veggiePositions.onion.map((o, i) => (
              <path
                key={`oni_${i}`}
                d={`M ${o.cx-o.r} ${o.cy} A ${o.r} ${o.r} 0 0 1 ${o.cx+o.r} ${o.cy}`}
                fill="none"
                stroke="#9333EA"
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${o.rot} ${o.cx} ${o.cy})`}
                className="animate-in fade-in"
              />
            ))}

            {/* Black Olives */}
            {hasVeggie('olive') && veggiePositions.olive.map((ol, i) => (
              <g key={`ol_${i}`} className="animate-in fade-in">
                <circle cx={ol.cx} cy={ol.cy} r="8" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
                <circle cx={ol.cx} cy={ol.cy} r="3.5" fill="#DC2626" />
              </g>
            ))}

            {/* Pickled Jalapeños */}
            {hasVeggie('jalape') && veggiePositions.jalapeno.map((j, i) => (
              <g key={`jal_${i}`} className="animate-in fade-in">
                <circle cx={j.cx} cy={j.cy} r="9" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
                <circle cx={j.cx} cy={j.cy} r="4" fill="#BBF7D0" stroke="#16A34A" strokeWidth="1" strokeDasharray="2,2" />
              </g>
            ))}

            {/* Sweet Corn */}
            {hasVeggie('corn') && veggiePositions.corn.map((c, i) => (
              <circle
                key={`corn_${i}`}
                cx={c.cx}
                cy={c.cy}
                r="4"
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth="1"
                className="animate-in fade-in"
              />
            ))}

            {/* Cherry Tomatoes */}
            {hasVeggie('tomato') && veggiePositions.tomato.map((t, i) => (
              <g key={`tom_${i}`} className="animate-in fade-in">
                <circle cx={t.cx} cy={t.cy} r="10" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
                <circle cx={t.cx-3} cy={t.cy-3} r="3" fill="#FCA5A5" />
              </g>
            ))}

            {/* Baby Spinach */}
            {hasVeggie('spinach') && veggiePositions.spinach.map((s, i) => (
              <path
                key={`spn_${i}`}
                d={`M ${s.cx} ${s.cy-12} Q ${s.cx+14} ${s.cy-2} ${s.cx+2} ${s.cy+12} Q ${s.cx-12} ${s.cy+4} ${s.cx} ${s.cy-12} Z`}
                fill="#14532D"
                opacity="0.9"
                transform={`rotate(${s.rot} ${s.cx} ${s.cy})`}
                className="animate-in fade-in"
              />
            ))}
          </g>
        </svg>
      </div>

      {/* Selected Ingredients Breakdown Pills */}
      <div className="space-y-2 mt-4 pt-3 border-t border-stone-800 text-xs text-stone-300">
        <div className="flex items-center justify-between">
          <span className="text-stone-400 font-medium">1. Base:</span>
          <span className="font-semibold text-amber-400 truncate max-w-[180px]">
            {base ? base.name : 'Choose Base...'}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-stone-400 font-medium">2. Sauce:</span>
          <span className="font-semibold text-rose-400 truncate max-w-[180px]">
            {sauce ? sauce.name : 'Choose Sauce...'}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-stone-400 font-medium">3. Cheese:</span>
          <span className="font-semibold text-yellow-300 truncate max-w-[180px]">
            {cheese ? cheese.name : 'Choose Cheese...'}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-stone-400 font-medium">4. Veggies:</span>
          <span className="font-semibold text-emerald-400">
            {veggies.length > 0 ? `${veggies.length} selected` : 'None selected'}
          </span>
        </div>
      </div>
    </div>
  );
}
