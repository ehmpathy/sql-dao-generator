import { SqlSchemaExternalMethod } from '@/src/domain.objects/SqlSchemaExternalMetadata';
import { SqlSchemaReferenceMethod } from '@/src/domain.objects/SqlSchemaReferenceMetadata';
import { UnexpectedCodePathDetectedError } from '@/src/domain.operations/UnexpectedCodePathDetectedError';

/**
 * .what = casts the way a ref names its target into the way an external ref persists
 * .why  = every reference method has one answer; a nested external literal has none, since it is refused upstream, so it fails here and not as a plain column
 */
export const asExternalMethodFromReferenceMethod = (input: {
  method: SqlSchemaReferenceMethod;
}): SqlSchemaExternalMethod => {
  if (input.method === SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION)
    return SqlSchemaExternalMethod.EXPLICIT;
  if (input.method === SqlSchemaReferenceMethod.IMPLICIT_BY_UUID)
    return SqlSchemaExternalMethod.IMPLICIT;
  throw new UnexpectedCodePathDetectedError({
    reason: `a ref to an external entity must be by declaration or by implicit uuid, not by ${input.method}; a nested external literal is refused before this point`,
  });
};
