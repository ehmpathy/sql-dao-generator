/**
 * .what = drops the slash prefix of a normalized path
 * .why  = a path joined from an empty root starts with a slash, and a relative path must not
 */
export const asPathWithoutSlashPrefix = (input: { path: string }): string =>
  input.path.replace(/^\//, '');
