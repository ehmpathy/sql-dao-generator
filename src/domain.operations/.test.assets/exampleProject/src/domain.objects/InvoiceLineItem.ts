import { DomainLiteral } from 'domain-objects';

import type { Price } from './Price';

export interface InvoiceLineItem {
  id?: number;
  price: Price;
  title: string; // e.g., "Work", "Protection", "AddOn: Liability Insurance"
  explanation: string; // "this is what the instructor charged you" or "this is what allows the school to protect..." or "you chose to add on..."
}
export class InvoiceLineItem
  extends DomainLiteral<InvoiceLineItem>
  implements InvoiceLineItem {}
