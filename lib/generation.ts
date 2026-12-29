export const MAX_CODE = 40_000; // longer than any diagram the models can write in one reply
const MAX_PROBLEM = 2000;

type Input = { prompt: string; schema?: string; previousCode?: string; problem?: string };

/**
 * The message sent to the model. Text that is too long is shortened or explained, never silently left out: a fix request
 * without its problem would make the model start over blind.
 */
export function userMessage({ prompt, schema, previousCode, problem }: Input): string {
  let text = `Diagram request:\n${prompt}`;
  if (schema) text += `\n\nDataset tables (column names and statistics only):\n${schema}`;
  if (!problem) return text;

  const what = problem.slice(0, MAX_PROBLEM);
  if (previousCode && previousCode.length <= MAX_CODE) {
    return `${text}\n\nYour previous code has a problem.\nPrevious code:\n${previousCode}\nProblem:\n${what}\nReturn the corrected code only, in the same form. Keep every part the request asked for. If the code looks cut off, redraw it from scratch with far fewer shapes.`;
  }
  return `${text}\n\nYour previous answer was too long and had a problem:\n${what}\nDraw it again from scratch with far fewer shapes, avoiding that problem. Return the code only.`;
}
