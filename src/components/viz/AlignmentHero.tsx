import { useState } from 'react';
import { motion } from 'framer-motion';
import { HEX, Slider } from '../ui/kit';

/** Distance of actual from expected behaviour for 12 pretend cases, over five improvement cycles. Case 9 regresses at cycle 3. */
const GAP = [[58, 40, 22, 8, 0, 0], [-30, -30, -12, 0, 0, 0], [0, 0, 0, 0, 0, 0], [72, 60, 48, 30, 14, 0], [-46, -20, 0, 0, 0, 0], [16, 0, 0, 0, 0, 0], [-64, -58, -40, -24, -10, 0], [38, 38, 20, 0, 0, 0], [0, 0, 0, 52, 18, 0], [-22, 0, 0, 0, 0, 0], [50, 44, 30, 18, 0, 0], [-68, -62, -56, -34, -26, -16]];
const NOTES = ['Before any evals. The team does not know which behaviours are off.', 'First 12 cases written and run. Two easy failures fixed.', 'Failures grouped by cause. The gaps are closing.', 'Watch case 9: a fix elsewhere broke something that used to work.', 'The regression was caught, because every case runs every time.', 'One stubborn case is left. New ones will arrive from production.'];
export function AlignmentHero() {
  const [c, setC] = useState(0), W = 560, y0 = 105, x = (i: number) => 28 + i * ((W - 56) / 11), ok = GAP.filter((g) => g[c] === 0).length;
  return (
    <figure className="panel p-4 sm:p-6">
      <div className="mb-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-ink"><span className="flex items-center gap-2"><i className="h-3.5 w-3.5 rounded-full border-2" style={{ borderColor: HEX.teal }} />Expected behaviour</span><span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full" style={{ background: HEX.cyan }} />Actual behaviour</span><span className="ml-auto num text-teal" aria-live="polite">{ok}/12 aligned</span></div>
      <svg viewBox={`0 0 ${W} 210`} className="w-full" role="img" aria-label={`${ok} of 12 test cases match expected behaviour after ${c} improvement cycles`}>
        <line x1="8" x2={W - 8} y1={y0} y2={y0} stroke={HEX.teal} strokeOpacity=".35" strokeWidth="1.5" />
        {GAP.map((g, i) => { const y = y0 + g[c], hit = g[c] === 0, reg = c > 0 && g[c - 1] === 0 && !hit, col = reg ? HEX.bad : HEX.cyan, sp = { type: 'spring' as const, stiffness: 90, damping: 15, delay: i * 0.02 }; return (
          <g key={i}><motion.line x1={x(i)} x2={x(i)} y1={y0} initial={{ y2: y0 }} animate={{ y2: y }} transition={sp} stroke={col} strokeOpacity=".55" strokeWidth="2" /><circle cx={x(i)} cy={y0} r="11" fill="#0B1F3A" stroke={HEX.teal} strokeWidth="2.5" /><motion.circle cx={x(i)} r="6" initial={{ cy: y0 }} animate={{ cy: y, fill: hit ? HEX.teal : col }} transition={sp} />{reg && <text x={x(i)} y={y + 24} textAnchor="middle" fill={HEX.bad} fontSize="14" fontWeight="600">regressed</text>}</g>); })}
      </svg>
      <Slider label="Improvement cycles" value={c} min={0} max={5} onChange={setC} />
      <figcaption className="min-h-[3rem] text-soft">{NOTES[c]}</figcaption>
    </figure>
  );
}
