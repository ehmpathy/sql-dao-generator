import { DAO_CAST_IMPL_DATE, DAO_CAST_IMPL_ISO_TIME_STAMP } from './constants';
import type { DaoCastsSection } from './defineDaoCastsCodeFile';

/**
 * .what = defines the shared cast that makes an `IsoTimeStamp` field true on both serialization paths
 * .why  = a `timestamptz` arrives as a `Date` raw and an iso-8601 string inside `json_build_object`,
 *         and an `IsoTimeStamp` is an iso-8601 utc string; one cast, both paths, one runtime value
 * .note = generic in its return, so the call site names the brand and this module needs no import
 *         of the package that declares it: a consumer that never declares an `IsoTimeStamp` need
 *         not install it
 * .note = composed AFTER the date cast, which it calls
 */
export const defineDaoCastsSectionAsIsoTimeStampFromDbValue =
  (): DaoCastsSection => ({
    imports: [],
    content: `
/**
 * .what = casts a db value to the \`IsoTimeStamp\` its domain object declares
 * .why  = a \`timestamptz\` is a \`Date\` from a raw select and an iso-8601 \`string\` from inside
 *         \`json_build_object\`; an \`IsoTimeStamp\` is the iso-8601 utc string of that instant
 * .note = the type parameter is the brand the call site's declared type names
 */
const ${DAO_CAST_IMPL_ISO_TIME_STAMP} = <TBrand extends string = string>(
  value: Date | string,
): TBrand => ${DAO_CAST_IMPL_DATE}(value).toISOString() as TBrand; // note: the brand is the declared type; the string is the instant, in utc
`.trim(),
  });
