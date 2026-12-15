import { DomainEntity } from 'domain-objects';
import type { IsoDateStamp, IsoTimeStamp } from 'iso-time';
import type { IsoPriceWords } from 'iso-price';

/**
 * a surf lesson, with a date and a price declared by the iso-time and iso-price glossaries
 */
export interface SurfLesson {
  id?: number;
  uuid?: string;
  scheduledOn: IsoDateStamp;
  startsAt?: IsoTimeStamp; // a field name the database does not reserve
  price: IsoPriceWords;
  spot: string;
}
export class SurfLesson
  extends DomainEntity<SurfLesson>
  implements SurfLesson
{
  public static primary = ['uuid'] as const;
  public static unique = ['spot', 'scheduledOn'] as const;
  public static updatable = ['price'];
}
