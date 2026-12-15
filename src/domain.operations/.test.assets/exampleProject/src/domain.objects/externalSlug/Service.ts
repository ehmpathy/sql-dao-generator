import { DomainEntity } from 'domain-objects';

/**
 * .what = a service its owner keys by slug, not by uuid
 */
export interface Service {
  slug: string;
  name: string;
}
export class Service extends DomainEntity<Service> implements Service {
  public static origin = 'ehmpathy/svc-service';
  public static primary = ['slug'] as const;
  public static unique = ['name'] as const;
  public static updatable = [];
}
