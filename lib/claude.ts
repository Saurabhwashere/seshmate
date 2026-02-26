import Anthropic from '@anthropic-ai/sdk';
import { ClaudeInsight, InsightCategory, InsightSeverity } from './types';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const VALID_SEVERITIES: InsightSeverity[] = ['critical', 'high', 'medium'];
const VALID_CATEGORIES: InsightCategory[] = ['rage_click', 'drop_off', 'error', 'confusion', 'ab_test'];

function validateInsight(obj: unknown, index: number): ClaudeInsight {
  if (typeof obj !== 'object' || obj === null) {
    throw new Error(`Insight ${index} is not an object`);
  }
  const o = obj as Record<string, unknown>;

  if (typeof o.rank !== 'number') throw new Error(`Insight ${index}: rank must be a number`);
  if (typeof o.title !== 'string') throw new Error(`Insight ${index}: title must be a string`);
  if (typeof o.description !== 'string') throw new Error(`Insight ${index}: description must be a string`);
  if (!VALID_SEVERITIES.includes(o.severity as InsightSeverity)) {
    throw new Error(`Insight ${index}: severity must be one of ${VALID_SEVERITIES.join('|')}`);
  }
  if (!VALID_CATEGORIES.includes(o.category as InsightCategory)) {
    throw new Error(`Insight ${index}: category must be one of ${VALID_CATEGORIES.join('|')}`);
  }
  if (typeof o.affected_sessions !== 'number') {
    throw new Error(`Insight ${index}: affected_sessions must be a number`);
  }
  if (typeof o.fix_suggestion !== 'string') throw new Error(`Insight ${index}: fix_suggestion must be a string`);
  if (typeof o.impact_reasoning !== 'string') throw new Error(`Insight ${index}: impact_reasoning must be a string`);
  const session_ids = Array.isArray(o.session_ids)
    ? (o.session_ids as unknown[]).filter((s): s is string => typeof s === 'string')
    : [];

  return {
    rank: o.rank,
    title: o.title,
    description: o.description,
    severity: o.severity as InsightSeverity,
    category: o.category as InsightCategory,
    affected_sessions: o.affected_sessions,
    fix_suggestion: o.fix_suggestion,
    impact_reasoning: o.impact_reasoning,
    session_ids,
  };
}

export async function analyzeWithClaude(posthogSummary: string): Promise<ClaudeInsight[]> {
  const prompt = `You are a UX analytics expert. Analyze this PostHog session data and identify the top 5 UX issues ranked by business impact severity.

DATA:
${posthogSummary}

Return ONLY valid JSON — an array of exactly 5 objects with no additional text, markdown, or explanation:
[{
  "rank": 1,
  "title": "...",
  "description": "...",
  "severity": "critical|high|medium",
  "category": "rage_click|drop_off|error|confusion|ab_test",
  "affected_sessions": <number>,
  "fix_suggestion": "...",
  "impact_reasoning": "...",
  "session_ids": ["<session_id_1>", "<session_id_2>"]
}]

Rules:
- severity must be exactly one of: critical, high, medium
- category must be exactly one of: rage_click, drop_off, error, confusion, ab_test
- affected_sessions must be a realistic integer based on the data
- Rank 1 should be the highest business impact issue
- session_ids must be an array of 1-3 real session IDs from the DATA above that best demonstrate this specific issue (copy the exact IDs as shown in the session list — do not invent IDs)
- If no specific sessions clearly demonstrate the issue, return an empty array []
- Return ONLY the JSON array, no other text`;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  // Extract JSON from the response (handle potential markdown code blocks)
  let jsonText = content.text.trim();
  const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonText = jsonMatch[1].trim();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error(`Failed to parse Claude response as JSON: ${jsonText.slice(0, 200)}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Claude response is not an array');
  }
  if (parsed.length !== 5) {
    throw new Error(`Expected 5 insights, got ${parsed.length}`);
  }

  return parsed.map((item, i) => validateInsight(item, i + 1));
}
