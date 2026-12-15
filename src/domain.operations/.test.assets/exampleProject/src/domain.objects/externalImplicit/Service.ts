import { DomainEntity } from 'domain-objects';

/**
 * .what = a service the lessons team does not own; its owner keeps the table
 */
export interface Service {
  uuid?: string;
  slug: string;
}
export class Service extends DomainEntity<Service> implements Service {
  public static origin = 'ehmpathy/svc-service';
  public static primary = ['uuid'] as const;
  public static unique = ['slug'] as const;
  public static updatable = [];
}
