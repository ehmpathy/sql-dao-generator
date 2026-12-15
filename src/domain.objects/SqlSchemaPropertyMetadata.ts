import { DomainObject } from 'domain-objects';
import { z } from 'zod';

import {
  type SqlSchemaExternalMetadata,
  sqlSchemaExternalMetadataSchema,
} from './SqlSchemaExternalMetadata';
import { SqlSchemaReferenceMetadata } from './SqlSchemaReferenceMetadata';

const schema = z.object({
  name: z.string(),
  isNullable: z.boolean(),
  isUpdatable: z.boolean(),
  isArray: z.boolean(),
  isDatabaseGenerated: z.boolean(),
  reference: SqlSchemaReferenceMetadata.schema.nullable(),
  external: sqlSchemaExternalMetadataSchema.nullable(),
});

export interface SqlSchemaPropertyMetadata {
  name: string;
  isNullable: boolean;
  isUpdatable: boolean;
  isArray: boolean;
  isDatabaseGenerated: boolean; // when true, property is something that the database generates / defines for us - and is not something user can define
  reference: SqlSchemaReferenceMetadata | null;

  external: SqlSchemaExternalMetadata | null; // set when the target is owned by another service; then `reference` is null
}
export class SqlSchemaPropertyMetadata
  extends DomainObject<SqlSchemaPropertyMetadata>
  implements SqlSchemaPropertyMetadata
{
  public static schema = schema;
}
