import { camelCase } from 'change-case';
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
    expect(codes.length).toEqual(domainObjects.length * 2 + 1); // sanity check; +1 because of index file
    expect(codes).toMatchSnapshot(); // and save example
  });

  it('[i001] writes one index that lists every domain object, and no second index', () => {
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
    const indexes = codes.filter((code) =>
      /(^|\/)index[^/]*\.ts$/.test(code.relpath),
    );
    expect(indexes.length).toEqual(1);
    expect(indexes[0]?.relpath).toEqual('index.ts');
    for (const domainObject of domainObjects) {
      const name = camelCase(domainObject.name);
      expect(indexes[0]?.content).toContain(
        `import { ${name} } from './${name}.ts';`,
      );
    }
  });
});
