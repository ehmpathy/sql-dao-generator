import { given, then, when } from 'test-fns';

import { getAllNamesOfDomainObjectMetadatas } from './getAllNamesOfDomainObjectMetadatas';

describe('getAllNamesOfDomainObjectMetadatas', () => {
  given('metadatas of two domain objects', () => {
    when('the names are read', () => {
      then('it yields each name, in order', () => {
        const names = getAllNamesOfDomainObjectMetadatas({
          metadatas: new Set([{ name: 'Surfer' }, { name: 'Board' }]),
        });
        expect(names).toEqual(['Surfer', 'Board']);
      });
    });
  });

  given('no metadatas', () => {
    when('the names are read', () => {
      then('it yields no name', () => {
        expect(getAllNamesOfDomainObjectMetadatas({ metadatas: [] })).toEqual(
          [],
        );
      });
    });
  });
});
