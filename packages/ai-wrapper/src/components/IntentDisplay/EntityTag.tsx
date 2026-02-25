import React from 'react';
import type { Entity } from '../../types';

interface EntityTagProps {
  entity: Entity;
}

export function EntityTag({ entity }: EntityTagProps) {
  const label = typeof entity.resolved === 'object' && entity.resolved !== null
    ? (entity.resolved as Record<string, unknown>).ticker as string ?? entity.raw
    : entity.raw;

  const isResolved = entity.resolved != null;

  return (
    <span
      className={`aiw-inline-flex aiw-items-center aiw-gap-1 aiw-rounded-full aiw-px-2 aiw-py-0.5 aiw-text-xs aiw-font-medium ${
        isResolved
          ? 'aiw-bg-green-100 aiw-text-green-800'
          : 'aiw-bg-gray-100 aiw-text-gray-600'
      }`}
      title={entity.resolvedVia ? `Resolved via ${entity.resolvedVia}` : undefined}
    >
      {isResolved && (
        <span className="aiw-w-1.5 aiw-h-1.5 aiw-rounded-full aiw-bg-green-500" />
      )}
      {label}
    </span>
  );
}
