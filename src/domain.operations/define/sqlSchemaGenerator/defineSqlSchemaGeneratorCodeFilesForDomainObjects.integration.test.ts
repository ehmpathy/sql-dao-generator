import { introspect } from 'domain-objects-metadata';

import { defineSqlSchemaRelationshipsForDomainObjects } from '@/src/domain.operations/define/sqlSchemaRelationship/defineSqlSchemaRelationshipsForDomainObjects';

import { defineSqlSchemaGeneratorCodeFilesForDomainObjects } from './defineSqlSchemaGeneratorCodeFilesForDomainObjects';

describe('defineSqlSchemaGeneratorCodeFilesForDomainObjects', () => {
  it('should work on the example project', () => {
    const domainObjects = introspect(
      `${__dirname}/../../.test.assets/exampleProject/src/domain.objects/index.ts`,
    );
    const sqlSchemaRelationships = defineSqlSchemaRelationshipsForDomainObjects(
      { domainObjects },
    );
    const codes = defineSqlSchemaGeneratorCodeFilesForDomainObjects({
      domainObjects,
      sqlSchemaRelationships,
    });
    const codesWithoutTwin = codes.filter(
      (code) => !code.relpath.endsWith('index.generated.ts'),
    );
    expect(codesWithoutTwin.length).toEqual(domainObjects.length * 2 + 1); // sanity check; +1 because of index file
    expect(codes.length - codesWithoutTwin.length).toEqual(1); // plus the generated twin of the index, the intended new output of #55's declarations-index fix
    expect(codes).toMatchSnapshot(); // and save example
  });
});
