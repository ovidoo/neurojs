import React, { useRef, useEffect } from 'react';
import type { DefaultParameter, DateRange } from '../../types';

interface ChipEditorProps {
  param: DefaultParameter;
  onSave: (value: unknown) => void;
  onClose: () => void;
}

export function ChipEditor({ param, onSave, onClose }: ChipEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (param.editorType === 'daterange') {
    const range = param.value as DateRange;
    return (
      <div
        ref={containerRef}
        className="aiw-absolute aiw-z-10 aiw-top-full aiw-left-0 aiw-mt-1 aiw-bg-white aiw-shadow-lg aiw-rounded-lg aiw-border aiw-border-gray-200 aiw-p-3 aiw-flex aiw-flex-col aiw-gap-2 aiw-min-w-[220px]"
      >
        <label className="aiw-text-xs aiw-text-gray-500">From</label>
        <input
          type="date"
          defaultValue={range?.from ?? ''}
          id={`${param.key}-from`}
          className="aiw-text-sm aiw-border aiw-border-gray-300 aiw-rounded aiw-px-2 aiw-py-1"
        />
        <label className="aiw-text-xs aiw-text-gray-500">To</label>
        <input
          type="date"
          defaultValue={range?.to ?? ''}
          id={`${param.key}-to`}
          className="aiw-text-sm aiw-border aiw-border-gray-300 aiw-rounded aiw-px-2 aiw-py-1"
        />
        <button
          type="button"
          onClick={() => {
            const fromEl = document.getElementById(`${param.key}-from`) as HTMLInputElement;
            const toEl = document.getElementById(`${param.key}-to`) as HTMLInputElement;
            if (fromEl.value && toEl.value) {
              const newRange: DateRange = {
                from: fromEl.value,
                to: toEl.value,
                label: `${fromEl.value} – ${toEl.value}`,
              };
              onSave(newRange);
            }
            onClose();
          }}
          className="aiw-text-xs aiw-bg-primary aiw-text-white aiw-rounded aiw-px-3 aiw-py-1"
        >
          Apply
        </button>
      </div>
    );
  }

  if (param.editorType === 'select' && param.options) {
    return (
      <div
        ref={containerRef}
        className="aiw-absolute aiw-z-10 aiw-top-full aiw-left-0 aiw-mt-1 aiw-bg-white aiw-shadow-lg aiw-rounded-lg aiw-border aiw-border-gray-200 aiw-overflow-hidden aiw-min-w-[160px]"
      >
        {param.options.map(opt => (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => { onSave(opt.value); onClose(); }}
            className="aiw-w-full aiw-text-left aiw-px-3 aiw-py-2 aiw-text-sm hover:aiw-bg-gray-50"
          >
            {opt.label}
          </button>
        ))}
      </div>
    );
  }

  // text / number fallback
  return (
    <div
      ref={containerRef}
      className="aiw-absolute aiw-z-10 aiw-top-full aiw-left-0 aiw-mt-1 aiw-bg-white aiw-shadow-lg aiw-rounded-lg aiw-border aiw-border-gray-200 aiw-p-2 aiw-flex aiw-gap-2"
    >
      <input
        autoFocus
        type={param.editorType === 'number' ? 'number' : 'text'}
        defaultValue={String(param.value ?? '')}
        id={`${param.key}-input`}
        className="aiw-text-sm aiw-border aiw-border-gray-300 aiw-rounded aiw-px-2 aiw-py-1 aiw-w-32"
        onKeyDown={e => {
          if (e.key === 'Enter') {
            const el = document.getElementById(`${param.key}-input`) as HTMLInputElement;
            onSave(param.editorType === 'number' ? Number(el.value) : el.value);
            onClose();
          } else if (e.key === 'Escape') {
            onClose();
          }
        }}
      />
      <button
        type="button"
        onClick={() => {
          const el = document.getElementById(`${param.key}-input`) as HTMLInputElement;
          onSave(param.editorType === 'number' ? Number(el.value) : el.value);
          onClose();
        }}
        className="aiw-text-xs aiw-bg-primary aiw-text-white aiw-rounded aiw-px-2 aiw-py-1"
      >
        OK
      </button>
    </div>
  );
}
