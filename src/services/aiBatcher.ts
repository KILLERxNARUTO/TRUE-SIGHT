import { analyzeSentiment } from './aiService';

export type AiTask = { id: string; text: string; resolve: (r: { label: string; score: number } | null) => void };

const queue: AiTask[] = [];
let timer: NodeJS.Timeout | null = null;

function flush() {
  const tasks = queue.splice(0, queue.length);
  if (tasks.length === 0) return;
  // Simple sequential for now; replace with a true batch calling model that supports multiple inputs
  tasks.forEach(async (t) => {
    const res = await analyzeSentiment(t.text);
    t.resolve(res);
  });
}

export function enqueueSentiment(text: string) {
  return new Promise<{ label: string; score: number } | null>((resolve) => {
    queue.push({ id: Math.random().toString(36).slice(2), text, resolve });
    if (!timer) {
      timer = setTimeout(() => {
        timer = null;
        flush();
      }, 200);
    }
  });
}