import { DomainEntity } from 'domain-objects';

/**
 * a carriage carries things or people in a train
 */
export interface Carriage {
  id?: number;
  uuid?: string;
  cin: string;
}
export class Carriage extends DomainEntity<Carriage> implements Carriage {
  public static primary = ['uuid'] as const;
  public static unique = ['cin'] as const;
  public static updatable = [];
}
