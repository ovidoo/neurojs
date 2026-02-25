import React, { useState } from 'react';
import { ChipEditor } from './ChipEditor';
import type { DefaultParameter, DateRange } from '../../types';

interface ParameterChipProps {
  param: DefaultParameter;
  onUpdate?: (key: string, value: unknown) => void;
}

function formatValue(param: DefaultParameter): string {
  if (param.editorType === 'daterange') {
    const range = param.value as DateRange | null;
    if (!range) return param.label;
    if (range.label) return range.label;
    return `${range.from} – ${range.to}`;
  }
  return param.label;
}

export function ParameterChip({ param, onUpdate }: ParameterChipProps) {
  const [editing, setEditing] = useState(false);

  function handleSave(value: unknown) {
    onUpdate?.(param.key, value);
  }

  return (
    <div className="aiw-relative aiw-inline-block">
      <button
        type="button"
        onClick={() => setEditing(v => !v)}
        className={`aiw-inline-flex aiw-items-center aiw-gap-1 aiw-rounded-full aiw-border aiw-px-2.5 aiw-py-0.5 aiw-text-xs aiw-font-medium aiw-transition-colors ${
          param.isUserModified
            ? 'aiw-border-primary aiw-bg-primary/10 aiw-text-primary'
            : 'aiw-border-dashed aiw-border-gray-400 aiw-text-gray-600 hover:aiw-border-primary hover:aiw-text-primary'
        }`}
      >
        {formatValue(param)}
        <span className="aiw-text-[10px] aiw-opacity-60">✏</span>
      </button>

      {editing && (
        <ChipEditor
          param={param}
          onSave={handleSave}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
