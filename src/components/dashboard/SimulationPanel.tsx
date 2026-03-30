'use client';

import { Sliders, Play } from 'lucide-react';
import type { SimulationInput } from '@/lib/types';
import { formatMan } from '@/lib/simulation';
import styles from './SimulationPanel.module.css';

interface SimulationPanelProps {
  input: SimulationInput;
  onChange: (input: SimulationInput) => void;
}

const scenarios = [
  { label: '通常', input: { inflowDeltaPct: 0, outflowDeltaPct: 0, capexEvent: 0 } },
  { label: '保守（守り）', input: { inflowDeltaPct: 5, outflowDeltaPct: -5, capexEvent: 0 } },
  { label: '攻め（投資）', input: { inflowDeltaPct: 5, outflowDeltaPct: 5, capexEvent: 100000000 } },
] as const;

const capexOptions = [0, 30000000, 50000000, 100000000];

export function SimulationPanel({ input, onChange }: SimulationPanelProps) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Sliders className={styles.headerIcon} />
        <h3 className={styles.title}>シミュレーション</h3>
        <span className={styles.badge}>Interactive</span>
      </div>

      <div className={styles.scenarios}>
        {scenarios.map((s) => (
          <button
            key={s.label}
            className={`${styles.scenarioBtn} ${
              input.inflowDeltaPct === s.input.inflowDeltaPct &&
              input.outflowDeltaPct === s.input.outflowDeltaPct &&
              input.capexEvent === s.input.capexEvent
                ? styles.activeScenario : ''
            }`}
            onClick={() => onChange({ ...s.input })}
          >
            <Play size={12} />
            {s.label}
          </button>
        ))}
      </div>

      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <label className={styles.label}>入金増減</label>
          <input
            type="range" min={-10} max={10} step={1}
            value={input.inflowDeltaPct}
            onChange={(e) => onChange({ ...input, inflowDeltaPct: Number(e.target.value) })}
            className={styles.slider}
          />
          <span className={styles.sliderValue}>{input.inflowDeltaPct > 0 ? '+' : ''}{input.inflowDeltaPct}%</span>
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.label}>出金増減</label>
          <input
            type="range" min={-10} max={10} step={1}
            value={input.outflowDeltaPct}
            onChange={(e) => onChange({ ...input, outflowDeltaPct: Number(e.target.value) })}
            className={styles.slider}
          />
          <span className={styles.sliderValue}>{input.outflowDeltaPct > 0 ? '+' : ''}{input.outflowDeltaPct}%</span>
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.label}>大型支出</label>
          <div className={styles.capexButtons}>
            {capexOptions.map((opt) => (
              <button
                key={opt}
                className={`${styles.capexBtn} ${input.capexEvent === opt ? styles.activeCapex : ''}`}
                onClick={() => onChange({ ...input, capexEvent: opt })}
              >
                {opt === 0 ? 'なし' : formatMan(opt)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
