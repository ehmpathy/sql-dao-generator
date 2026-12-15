import type { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import {
  DECLARATIONS_INDEX_GENERATED_RELPATH,
  DECLARATIONS_INDEX_RELPATH,
} from '@/src/domain.operations/sqlSchemaGenerator/constants';

/**
 * .what = lists the module name of each per-object declaration file, without the extension
 * .why  = the index twins are no per-object module, so a verdict on the index compares its imports
 *         against these names alone
 */
export const getAllDeclarationModuleNames = (input: {
  files: GeneratedCodeFile[];
}): string[] =>
  input.files
    .filter((file) => /^[^/]+\.ts$/.test(file.relpath))
    .filter(
      (file) =>
        file.relpath !== DECLARATIONS_INDEX_RELPATH &&
        file.relpath !== DECLARATIONS_INDEX_GENERATED_RELPATH,
    )
    .flatMap((file) => [file.relpath.replace(/\.ts$/, '')]);
