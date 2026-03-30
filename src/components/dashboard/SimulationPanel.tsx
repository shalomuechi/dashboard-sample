'use client';

import { Sliders, Users, Building2, Landmark, Wrench, RotateCcw } from 'lucide-react';
import type { SimulationInput } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './SimulationPanel.module.css';

interface SimulationPanelProps {
  input: SimulationInput;
  onChange: (input: SimulationInput) => void;
}

const DEFAULT_INPUT: SimulationInput = {
  inflowDeltaPct: 0,
  outflowDeltaPct: 0,
  capexEvent: 0,
  staffChange: 0,
  occupancyDeltaPct: 0,
  rewardRevisionPct: 0,
  plannedCapex: 0,
};

const scenarios = [
  {
    label: '現状維持',
    description: '変更なし',
    input: { ...DEFAULT_INPUT },
  },
  {
    label: '人員強化',
    description: '介護士5名採用、稼働率+3%',
    input: { ...DEFAULT_INPUT, staffChange: 5, occupancyDeltaPct: 3 },
  },
  {
    label: 'コスト削減',
    description: '人員2名削減、設備投資なし',
    input: { ...DEFAULT_INPUT, staffChange: -2 },
  },
  {
    label: '報酬改定+投資',
    description: '報酬+2%、ICT投資3,000万',
    input: { ...DEFAULT_INPUT, rewardRevisionPct: 2, plannedCapex: 30000000 },
  },
];

const capexPresets = [
  { label: 'なし', value: 0 },
  { label: 'ICT導入\n3,000万', value: 30000000 },
  { label: '設備更新\n5,000万', value: 50000000 },
  { label: '新規開設\n1億', value: 100000000 },
];

export function SimulationPanel({ input, onChange }: SimulationPanelProps) {
  const isDefault = JSON.stringify(input) === JSON.stringify(DEFAULT_INPUT);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Sliders className={styles.headerIcon} />
        <h3 className={styles.title}>経営シミュレーション</h3>
        {!isDefault && (
          <button className={styles.resetBtn} onClick={() => onChange({ ...DEFAULT_INPUT })}>
            <RotateCcw size={12} /> リセット
          </button>
        )}
      </div>

      <div className={styles.scenarios}>
        {scenarios.map((s) => {
          const isActive = JSON.stringify(input) === JSON.stringify(s.input);
          return (
            <button
              key={s.label}
              className={`${styles.scenarioBtn} ${isActive ? styles.activeScenario : ''}`}
              onClick={() => onChange({ ...s.input })}
            >
              <span className={styles.scenarioLabel}>{s.label}</span>
              <span className={styles.scenarioDesc}>{s.description}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <label className={styles.label}>
            <Users size={14} /> 人員増減
          </label>
          <div className={styles.sliderRow}>
            <input
              type="range" min={-10} max={10} step={1}
              value={input.staffChange}
              onChange={(e) => onChange({ ...input, staffChange: Number(e.target.value) })}
              className={styles.slider}
            />
            <span className={styles.sliderValue}>
              {input.staffChange > 0 ? '+' : ''}{input.staffChange}名
            </span>
          </div>
          <span className={styles.impact}>
            人件費 {input.staffChange >= 0 ? '+' : ''}{formatAmount(input.staffChange * 300000)}/月
          </span>
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.label}>
            <Building2 size={14} /> 稼働率変動
          </label>
          <div className={styles.sliderRow}>
            <input
              type="range" min={-10} max={10} step={1}
              value={input.occupancyDeltaPct}
              onChange={(e) => onChange({ ...input, occupancyDeltaPct: Number(e.target.value) })}
              className={styles.slider}
            />
            <span className={styles.sliderValue}>
              {input.occupancyDeltaPct > 0 ? '+' : ''}{input.occupancyDeltaPct}%
            </span>
          </div>
          <span className={styles.impact}>売上への影響 約{input.occupancyDeltaPct >= 0 ? '+' : ''}{(input.occupancyDeltaPct * 0.8).toFixed(1)}%</span>
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.label}>
            <Landmark size={14} /> 介護報酬改定
          </label>
          <div className={styles.sliderRow}>
            <input
              type="range" min={-3} max={5} step={0.5}
              value={input.rewardRevisionPct}
              onChange={(e) => onChange({ ...input, rewardRevisionPct: Number(e.target.value) })}
              className={styles.slider}
            />
            <span className={styles.sliderValue}>
              {input.rewardRevisionPct > 0 ? '+' : ''}{input.rewardRevisionPct}%
            </span>
          </div>
          <span className={styles.impact}>介護売上（80%）に適用</span>
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.label}>
            <Wrench size={14} /> 設備投資計画
          </label>
          <div className={styles.capexButtons}>
            {capexPresets.map((p) => (
              <button
                key={p.value}
                className={`${styles.capexBtn} ${input.plannedCapex === p.value ? styles.activeCapex : ''}`}
                onClick={() => onChange({ ...input, plannedCapex: p.value })}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
