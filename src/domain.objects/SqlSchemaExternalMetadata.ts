import { z } from 'zod';

/**
 * .what = how a column points at a domain object that another team owns
 * .why  = an explicit `Ref<typeof X>` is a ref a by-primary value must back; an implicit `xUuid` is a plain string, so each consumer branches on this alone
 */
export enum SqlSchemaExternalMethod {
  EXPLICIT = 'EXPLICIT',
  IMPLICIT = 'IMPLICIT',
}

export const sqlSchemaExternalMetadataSchema = z.object({
  method: z.enum([
    SqlSchemaExternalMethod.EXPLICIT,
    SqlSchemaExternalMethod.IMPLICIT,
  ]),
  domainObjectName: z.string(),
  origin: z.string(),
});

/**
 * .what = the external domain object a column points at, when another team owns it
 * .why  = an external target has no table here, so the column is a plain `_uuid` and carries no `reference`; this names the target and its owner for the dao
 */
export interface SqlSchemaExternalMetadata {
  method: SqlSchemaExternalMethod;
  domainObjectName: string;
  origin: string;
}
