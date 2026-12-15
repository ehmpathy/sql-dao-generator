/**
 * .what = the first line of a content, trimmed
 * .why  = a header or a marker is read from the first line alone
 */
export const getOneFirstLineOfContent = (input: { content: string }): string =>
  input.content.split('\n')[0]?.trim() ?? '';
