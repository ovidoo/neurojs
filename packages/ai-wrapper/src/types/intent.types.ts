export type IntentType =
  | 'query_metric'
  | 'compare_instruments'
  | 'list_instruments'
  | 'explain_concept'
  | 'unknown';

export interface DateRange {
  from: string;  // ISO 8601
  to: string;    // ISO 8601
  label: string; // e.g. "last 30 days"
}

export interface Entity {
  raw: string;            // user's original text, e.g. "Vodafone"
  resolved?: unknown;     // consumer's search result, e.g. { ticker: 'VOD', ... }
  resolvedVia?: string;   // which knowledge base resolved it
  confidence: number;     // 0-1
}

export interface QueryIntent {
  type: IntentType;
  instrument?: Entity;
  metric?: string;
  dateRange?: DateRange | null;
  /** Extension point: consumer may register additional entity types */
  extraEntities?: Record<string, Entity>;
  rawQuery: string;
  confidence: number;
}

export interface DefaultParameter<T = unknown> {
  key: string;
  label: string;
  value: T;
  isUserModified: boolean;
  editorType: 'daterange' | 'text' | 'select' | 'number';
  options?: Array<{ label: string; value: T }>;
}
