/**
 * .what = lists each name once, in alphabetical order
 * .why  = a name given twice must be sourced and checked once, and a fixed order keeps the output
 *         of every run identical
 */
export const getAllUniqueNames = (input: { names: string[] }): string[] =>
  [...new Set(input.names)].sort();
