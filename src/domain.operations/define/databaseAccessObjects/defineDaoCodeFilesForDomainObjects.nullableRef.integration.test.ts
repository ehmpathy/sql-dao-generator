import { introspect } from 'domain-objects-metadata';
import { given, then, when } from 'test-fns';

import { defineSqlSchemaGeneratorCodeFilesForDomainObjects } from '@/src/domain.operations/define/sqlSchemaGenerator/defineSqlSchemaGeneratorCodeFilesForDomainObjects';
import { defineSqlSchemaRelationshipsForDomainObjects } from '@/src/domain.operations/define/sqlSchemaRelationship/defineSqlSchemaRelationshipsForDomainObjects';

import { readFileSync } from 'node:fs';
import { defineDaoCodeFilesForDomainObjects } from './defineDaoCodeFilesForDomainObjects';

/**
 * .what = proves a typescript `Ref<typeof X> | null` declaration reaches the generated cast, find-by query, and hydrated view as one `_uuid` key
 * .why  = a nullable declared ref must guard on the same `_uuid` key its value reads, or a null fk passes the guard as `{ uuid: null }`.
 *         the unit clamps hand-build `nullable: true`; this one starts at the consumer's declaration, so the whole hop is clamped
 *         (origin: ehmpathy/sql-dao-generator#52)
 * .note = a clamp on generated text for one arm of one fixture, not the invariant "a cast reads only keys its select returns"
 * .note = the cast is run, not only read, by `generate.acceptance.test.ts` `[t6]`
 * .note = every entity gets an upsert dao, whatever its `updatable`: the upsert is asserted free of the absent `_ref` column and not snapped, since it omits an import; the write-side defects of a nullable ref are ehmpathy/sql-dao-generator#55's
 * .note = `shipmentDao/index.ts`, `findByUnique.ts`, and `findByUuid.ts` are generated and not asserted here: they read keys that #65 did not change
 *         and have the same shape as the entities the example project's `defineDaoCodeFilesForDomainObjects.integration.test.ts` snapshot already covers
 * .note = each case turns red under one injection, each restored to green:
 *         the pre-#65 guard key in `getOneCastExpressionForProperty` → the guard, `_ref`, and snapshot cases;
 *         a plain snake key in `getOneDbObjectKeyForProperty` → those plus the find-by case;
 *         a plain snake key at the declared-ref alias in `defineQuerySelectExpressionForSqlSchemaProperty` → the view case alone
 */
describe('defineDaoCodeFilesForDomainObjects', () => {
  // .note = derived once, since introspection and code generation are the costly steps, and both givens read the same files
  const domainObjects = introspect(
    `${__dirname}/../../.test.assets/exampleProject/src/domain.objects/nullableRef/index.ts`,
  );
  const sqlSchemaRelationships = defineSqlSchemaRelationshipsForDomainObjects({
    domainObjects,
  });
  const files = defineDaoCodeFilesForDomainObjects({
    domainObjects,
    sqlSchemaRelationships,
  });

  given(
    '[case1] a domain object that declares a nullable ref in typescript',
    () => {
      when('[t0] the dao files are defined from the real introspection', () => {
        const cast = files.find(
          (file) => file.relpath === 'shipmentDao/castFromDatabaseObject.ts',
        );

        then('it defines a cast for the entity that declares the ref', () => {
          expect(cast).toBeDefined();
        });

        then(
          'the cast guards and reads the ref from the same _uuid key',
          () => {
            expect(cast?.content).toContain(
              'carriageRef: dbObject.carriage_uuid === null ? null : { uuid: dbObject.carriage_uuid }',
            );
          },
        );

        then('the cast never names the absent _ref column', () => {
          expect(cast?.content).not.toContain('carriage_ref');
        });

        then(
          'the whole cast matches its snapshot, path tokens unsubstituted',
          () => {
            expect(cast?.content).toMatchSnapshot();
          },
        );

        then(
          'the find-by query selects the _uuid column the cast reads',
          () => {
            const findById = files.find(
              (file) => file.relpath === 'shipmentDao/findById.ts',
            );
            expect(findById?.content).toContain('shipment.carriage_uuid');
            expect(findById?.content).not.toContain('carriage_ref');
          },
        );

        then('the upsert never names the absent _ref column', () => {
          const upsert = files.find(
            (file) => file.relpath === 'shipmentDao/upsert.ts',
          );
          expect(upsert).toBeDefined();
          expect(upsert?.content).not.toContain('carriage_ref');
          expect(upsert?.content).toContain('carriageUuid:');
          // .note = not snapped: the generated upsert omits the import of `Carriage`, a defect of #55's list (see the dream), so a snapshot would pin a non-compiled file as approved
        });

        then(
          'the hydrated view aliases the _uuid column the query selects',
          () => {
            const view = defineSqlSchemaGeneratorCodeFilesForDomainObjects({
              domainObjects,
              sqlSchemaRelationships,
            }).find((file) =>
              file.relpath.endsWith('view_shipment_hydrated.sql'),
            );
            expect(view?.content).toContain('AS carriage_uuid');
            expect(view?.content).not.toContain('AS carriage_ref');
          },
        );
      });
    },
  );

  /**
   * .what = proves the runtime dependency the generated daos import is the one the readme tells consumers to declare
   * .why  = a consumer who skips the readme step meets a bare module-not-found; the readme must name a version this repo tests against
   * .note = the typecheck failure itself (case=3 `[t1]`) and its fix (`[t3]`) are docs-only: this repo has the package installed, so it cannot observe the failure
   */
  given('[case2] the generated daos and the readme', () => {
    when('[t0] the dao files are defined and the readme is read', () => {
      const root = `${__dirname}/../../../..`;

      then(
        'the generated daos import helpful-errors, which a consumer must declare',
        () => {
          const casts = files.find(
            (file) => file.relpath === '.generated/casts.ts',
          );
          const findByRef = files.find(
            (file) => file.relpath === 'shipmentDao/findByRef.ts',
          );
          // .note = a value import, never `import type`, since the generated code throws these errors at runtime
          const valueImport = /^import \{[^}]*\} from 'helpful-errors';/m;
          expect(casts?.content).toMatch(valueImport);
          expect(findByRef?.content).toMatch(valueImport);
        },
      );

      then(
        'the readme names the helpful-errors version this repo tests against',
        () => {
          const pkg = JSON.parse(readFileSync(`${root}/package.json`, 'utf-8'));
          const readme = readFileSync(`${root}/readme.md`, 'utf-8');
          expect(readme).toContain(
            `helpful-errors@${pkg.dependencies['helpful-errors']}`,
          );
        },
      );
    });
  });
});
