export const MAX_CODE = 40_000; // longer than any diagram the models can write in one reply
const MAX_PROBLEM = 2000;

type Input = { prompt: string; schema?: string; previousCode?: string; problem?: string; change?: string };

/**
 * The message sent to the model. Text that is too long is shortened or explained, never silently left out: a fix request
 * without its problem would make the model start over blind.
 */
export function userMessage({ prompt, schema, previousCode, problem, change }: Input): string {
  let text = `Diagram request:\n${prompt}`;
  if (schema) text += `\n\nDataset tables (column names and statistics only):\n${schema}`;
  if (change && !problem) {
    return `${text}\n\nThe diagram already exists. Its current code:\n${previousCode}\nChange the user wants:\n${change}\nMake only this change and keep everything else as it is: the same form, names, wording, colors and positions, unless the change needs them to move. Return the complete updated code only.`;
  }
  if (change) text += `\nChange the user asked for, which the diagram must include:\n${change}`;
  if (!problem) return text;

  const what = problem.slice(0, MAX_PROBLEM);
  if (previousCode && previousCode.length <= MAX_CODE) {
    return `${text}\n\nYour previous code has a problem.\nPrevious code:\n${previousCode}\nProblem:\n${what}\nReturn the corrected code only, in the same form. Keep every part the request asked for. If the code looks cut off, redraw it from scratch with far fewer shapes.`;
  }
  return `${text}\n\nYour previous answer was too long and had a problem:\n${what}\nDraw it again from scratch with far fewer shapes, avoiding that problem. Return the code only.`;
}
