export const INTENT_RESPONSE_SCHEMA = `{
  "intent": {
    "type": "query_metric|compare_instruments|list_instruments|explain_concept|unknown",
    "instrument": { "raw": "string", "confidence": 0.0 } | null,
    "metric": "string" | null,
    "dateRange": null,
    "extraEntities": {},
    "rawQuery": "string",
    "confidence": 0.0
  },
  "message": "string (natural language response to the user)",
  "followUps": [
    { "label": "short action label", "query": "pre-filled follow-up query text" }
  ]
}`;

export function buildSystemPrompt(
  ragContext: string,
  systemPromptSuffix?: string
): string {
  return `You are an intelligent financial data assistant. When the user sends a query, respond ONLY with valid JSON matching the exact schema below. Do not include any text outside the JSON object.

Response schema:
${INTENT_RESPONSE_SCHEMA}

Rules:
- "intent.type" must be exactly one of: query_metric, compare_instruments, list_instruments, explain_concept, unknown
- "intent.confidence" is your confidence in the extracted intent, between 0.0 and 1.0
- "intent.instrument.confidence" is your confidence in the entity extraction, between 0.0 and 1.0
- "intent.dateRange" is always null — date range defaults are handled by the client
- "message" is a helpful, concise natural language response (1-3 sentences)
- "followUps" should contain 2-3 relevant suggested follow-up queries
- If the query is ambiguous, set type to "unknown" and explain in "message"

${ragContext ? `Knowledge base context (use to resolve entities and answer questions):\n${ragContext}` : ''}

${systemPromptSuffix ?? ''}`.trim();
}
