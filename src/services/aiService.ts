import OpenAI from 'openai';
import { env } from '../config/env';

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

type SentimentLabel = 'positive' | 'neutral' | 'negative';

export async function analyzeSentiment(text: string): Promise<{ label: SentimentLabel; score: number } | null> {
  if (!openai) return null;
  const prompt = `Classify the sentiment of the following text as one of: positive, neutral, negative.\nReturn JSON with keys label and score (0..1).\nText: ${text}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a sentiment analysis classifier.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0,
  });

  const content = response.choices[0]?.message?.content || '{}';
  try {
    const parsed = JSON.parse(content);
    let label = String(parsed.label || '').toLowerCase();
    if (!['positive', 'neutral', 'negative'].includes(label)) label = 'neutral';
    const score = Math.max(0, Math.min(1, Number(parsed.score ?? 0.5)));
    return { label: label as SentimentLabel, score };
  } catch {
    return { label: 'neutral', score: 0.5 };
  }
}