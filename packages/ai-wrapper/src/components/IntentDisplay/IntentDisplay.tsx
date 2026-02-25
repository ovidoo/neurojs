import React from 'react';
import { EntityTag } from './EntityTag';
import type { QueryIntent } from '../../types';

const INTENT_LABELS: Record<QueryIntent['type'], string> = {
  query_metric: 'Query metric',
  compare_instruments: 'Compare instruments',
  list_instruments: 'List instruments',
  explain_concept: 'Explain concept',
  unknown: 'Unknown',
};

const INTENT_COLORS: Record<QueryIntent['type'], string> = {
  query_metric: 'aiw-bg-blue-50 aiw-text-blue-700',
  compare_instruments: 'aiw-bg-purple-50 aiw-text-purple-700',
  list_instruments: 'aiw-bg-orange-50 aiw-text-orange-700',
  explain_concept: 'aiw-bg-teal-50 aiw-text-teal-700',
  unknown: 'aiw-bg-gray-50 aiw-text-gray-500',
};

interface IntentDisplayProps {
  intent: QueryIntent;
}

export function IntentDisplay({ intent }: IntentDisplayProps) {
  if (intent.type === 'unknown') return null;

  return (
    <div className="aiw-flex aiw-flex-wrap aiw-items-center aiw-gap-1.5 aiw-text-xs">
      <span
        className={`aiw-rounded-full aiw-px-2 aiw-py-0.5 aiw-font-medium ${INTENT_COLORS[intent.type]}`}
      >
        {INTENT_LABELS[intent.type]}
      </span>

      {intent.instrument && (
        <EntityTag entity={intent.instrument} />
      )}

      {intent.metric && (
        <span className="aiw-rounded-full aiw-px-2 aiw-py-0.5 aiw-bg-indigo-50 aiw-text-indigo-700 aiw-font-medium">
          {intent.metric}
        </span>
      )}

      {intent.extraEntities &&
        Object.entries(intent.extraEntities).map(([key, entity]) => (
          <EntityTag key={key} entity={entity} />
        ))}
    </div>
  );
}
