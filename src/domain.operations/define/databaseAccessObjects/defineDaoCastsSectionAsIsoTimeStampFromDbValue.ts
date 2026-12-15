import { DAO_CAST_IMPL_DATE, DAO_CAST_IMPL_ISO_TIME_STAMP } from './constants';
import type { DaoCastsSection } from './defineDaoCastsCodeFile';

/**
 * .what = defines the shared cast that makes an `IsoTimeStamp` field true on both serialization paths
 * .why  = a `timestamptz` arrives as a `Date` raw and an iso-8601 string inside `json_build_object`,
 *         and an `IsoTimeStamp` is the utc string that `asIsoTimeStamp` of iso-time defines; one
 *         cast, both paths, one runtime value
 * .note = the cast is iso-time's own `asIsoTimeStamp`, so the format is the glossary's, never a copy
 * .note = included only when a domain object declares an `IsoTimeStamp`, since it imports iso-time:
 *         a consumer that declares none need not install it
 * .note = composed AFTER the date cast, which it calls
 */
export const defineDaoCastsSectionAsIsoTimeStampFromDbValue =
  (): DaoCastsSection => ({
    imports: [`import { asIsoTimeStamp, type IsoTimeStamp } from 'iso-time';`],
    content: `
/**
 * .what = casts a db value to the \`IsoTimeStamp\` its domain object declares
 * .why  = a \`timestamptz\` is a \`Date\` from a raw select and an iso-8601 \`string\` from inside
 *         \`json_build_object\`; \`asIsoTimeStamp\` of iso-time writes the one canonical string of that instant
 */
const ${DAO_CAST_IMPL_ISO_TIME_STAMP} = (value: Date | string): IsoTimeStamp =>
  asIsoTimeStamp(${DAO_CAST_IMPL_DATE}(value));
`.trim(),
  });
