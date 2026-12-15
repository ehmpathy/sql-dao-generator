import { DomainEntity, type Ref } from 'domain-objects';

import type { Carriage } from './Carriage';

/**
 * a shipment may or may not be loaded on a carriage yet
 *
 * .note = exercises the `Ref<typeof X> | null` declaration path: introspection to the generated cast guard
 */
export interface Shipment {
  id?: number;
  uuid?: string;
  exid: string;
  carriageRef: Ref<typeof Carriage> | null;
}
export class Shipment extends DomainEntity<Shipment> implements Shipment {
  public static primary = ['uuid'] as const;
  public static unique = ['exid'] as const;
  public static updatable = []; // the entity must declare the key; an upsert is generated for every entity regardless, and the nullable ref's write side is ehmpathy/sql-dao-generator#55's
}
