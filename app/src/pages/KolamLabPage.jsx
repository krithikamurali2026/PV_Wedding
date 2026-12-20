import React, { useState } from 'react';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';
import { LATTICE_TYPES, generateSikkuKolam } from '../utils/sikkuEngine.js';

const SEEDS = [
  'Padhu', 'Venkat', 'PadhuVenkat', 'Krithika', 'Lakshmi', 'Subramanian',
  'Meenakshi', 'Srirangam', 'Kaveri', 'Trichy', 'Bangalore', 'Kanjeevaram',
  'Mallipoo', 'Margazhi', 'Vanakkam', 'Vaazhga', 'Arundhati', 'Mandapam',
  'Oonjal', 'Kuthuvilakku', 'Thamboolam', 'Varmala', 'Vazhai', 'Kalasam',
];

/**
 * Dev-only /kolam-lab route to visually inspect 24 deterministic single-loop
 * Sikku Kolam seeds across all lattices in both "powder" and "zari" modes.
 */
export function KolamLabPage() {
  const [mode, setMode] = useState('powder');

  return (
    <div
      className="min-h-screen px-4 py-8"
      style={{
        background:
          mode === 'powder'
            ? 'radial-gradient(circle at 50% 0%, #7C3C2B 0%, #4E2418 55%, #2D130C 100%)'
            : 'linear-gradient(180deg, #1A0E12 0%, #2C1219 100%)',
        color: '#FAF3E3',
      }}
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#E6C76B]">Dev Verification • Single-Loop Engine</p>
            <h1 className="font-serif text-3xl text-[#FAF3E3]">Sikku Kolam Lab (24 Seeds)</h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('powder')}
              className={`px-4 py-2 rounded-full text-sm font-medium border ${
                mode === 'powder'
                  ? 'bg-[#FAF3E3] text-[#4E2418] border-[#FAF3E3]'
                  : 'border-[#E6C76B]/40 text-[#FAF3E3]'
              }`}
            >
              Powder (Terracotta)
            </button>
            <button
              type="button"
              onClick={() => setMode('zari')}
              className={`px-4 py-2 rounded-full text-sm font-medium border ${
                mode === 'zari'
                  ? 'bg-[#D4AF37] text-[#1A0E12] border-[#D4AF37]'
                  : 'border-[#E6C76B]/40 text-[#FAF3E3]'
              }`}
            >
              Zari (Gold)
            </button>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-[#D4AF37]/30 p-4 bg-black/20">
          <p className="text-xs uppercase tracking-widest text-[#E6C76B] mb-2">
            Continuous Single-Loop Border Strip (border:9)
          </p>
          <SikkuKolam seed="PadhuVenkatBorder" variant="border" mode={mode} size={86} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {SEEDS.map((seed, i) => {
            const latticeType = LATTICE_TYPES[i % LATTICE_TYPES.length];
            const meta = generateSikkuKolam({ seed, latticeType, width: 240, height: 240 });
            return (
              <div
                key={seed}
                className="rounded-2xl border border-[#D4AF37]/25 p-3 flex flex-col items-center bg-black/15"
              >
                <SikkuKolam
                  seed={seed}
                  latticeType={latticeType}
                  mode={mode}
                  size={150}
                  variant="mandala"
                />
                <div className="mt-2 text-center">
                  <div className="text-sm font-medium text-[#FAF3E3]">{seed}</div>
                  <div className="text-[11px] text-[#E6C76B]/85">
                    {latticeType} · loops={meta.loops} · x={meta.crossings.length}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
