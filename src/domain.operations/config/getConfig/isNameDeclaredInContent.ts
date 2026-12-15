/**
 * .what = whether a file's content declares a name as a class or an interface
 * .why  = a barrel that re-exports a dobj is introspected as if it declared it; only the file with
 *         the `class` or `interface` is its source
 * .note = the name is matched literally: a regex metacharacter in it never changes the match
 */
export const isNameDeclaredInContent = (input: {
  name: string;
  content: string;
}): boolean => {
  const nameLiteral = input.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b(class|interface)\\s+${nameLiteral}\\b`).test(
    input.content,
  );
};
