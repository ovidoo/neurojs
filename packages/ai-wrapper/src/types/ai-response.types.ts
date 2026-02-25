import type { QueryIntent, DefaultParameter } from './intent.types';
import type { SearchResult } from './rag.types';

export interface FollowUp {
  label: string;  // e.g. "Compare with HSBC"
  query: string;  // pre-filled query text
}

export interface AiResponse {
  intent: QueryIntent;
  /** Smart-filled missing parameters */
  defaults: DefaultParameter[];
  followUps: FollowUp[];
  /** Natural language response */
  message: string;
  retrievedContext: SearchResult[];
  modelUsed: string;
  durationMs: number;
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  /** Present on assistant messages */
  response?: AiResponse;
}
