/**
 * .what = the names of a set of domain object metadatas, in the order given
 * .why  = the name list is needed at two sites (the dao imports, the barrel export check); one
 *         named operation keeps both in step, and a caller sees what it yields
 */
export const getAllNamesOfDomainObjectMetadatas = (input: {
  metadatas: Iterable<{ name: string }>;
}): string[] => Array.from(input.metadatas, (metadata) => metadata.name);
