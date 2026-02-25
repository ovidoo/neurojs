import React from 'react';
import { ParameterChip } from './ParameterChip';
import type { DefaultParameter } from '../../types';

interface ParameterChipsProps {
  defaults: DefaultParameter[];
  onUpdate?: (key: string, value: unknown) => void;
}

export function ParameterChips({ defaults, onUpdate }: ParameterChipsProps) {
  if (defaults.length === 0) return null;

  return (
    <div className="aiw-flex aiw-flex-wrap aiw-gap-1.5">
      {defaults.map(param => (
        <ParameterChip key={param.key} param={param} onUpdate={onUpdate} />
      ))}
    </div>
  );
}
