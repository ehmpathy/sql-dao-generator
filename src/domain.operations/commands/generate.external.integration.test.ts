import { Client } from 'pg';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import fs from 'node:fs';
import path from 'node:path';
import { generate } from './generate';

jest.setTimeout(180 * 1000);

/**
 * .what = the sql that `generate` emits for a ref to an external entity, run against a real postgres
 * .why  = the wish: a ref to an entity another team owns persists as a plain `_uuid` column, with no
 *         foreign key. only a live server proves the column accepts a uuid no table here owns, reads
 *         it back, and keeps one record when the same null ref is upserted twice
 * .note = the schema lands in its own postgres schema, so this suite leaves the shared example tables alone
 * .note = `generate` moves the process into the project it writes, so the caller's cwd is restored
 */
describe('generate, over an entity another team owns, against a real database', () => {
  given(
    '[case1] the sql generated for LessonSearchScope, which refs Instructor',
    () => {
      const cwdBefore = process.cwd();
      const schemaName = `external_intg_${Date.now()}`;
      const opened: { client: Client | null } = { client: null };

      const scene = useBeforeAll(async () => {
        const testDir = genTempDir({
          slug: 'generate-external-intg',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        try {
          await generate({
            configPath: path.join(testDir, 'codegen.sql.dao.external.yml'),
          });
        } finally {
          process.chdir(cwdBefore);
        }

        // apply the generated sql into a schema of its own: the table first, then what reads and writes it
        const client = new Client({
          host: 'localhost',
          user: 'postgres',
          password: 'a-secure-password',
          database: 'superimportantdb',
          port: 7821,
        });
        await client.connect();
        opened.client = client;
        await client.query(`CREATE SCHEMA ${schemaName};`);
        await client.query(`SET search_path TO ${schemaName}, public;`);
        const sqlDir = path.join(testDir, 'provision/schema/sql');
        const sqlOf = (relpath: string) =>
          fs.readFileSync(path.join(sqlDir, relpath), 'utf-8');
        await client.query(sqlOf('tables/lesson_search_scope.sql'));
        await client.query(sqlOf('functions/upsert_lesson_search_scope.sql'));
        await client.query(
          sqlOf('views/view_lesson_search_scope_hydrated.sql'),
        );

        return {
          client,
          tablesGenerated: fs.readdirSync(path.join(sqlDir, 'tables')).sort(),
        };
      });
      afterAll(async () => {
        process.chdir(cwdBefore);
        if (!opened.client) return;
        await opened.client.query(`DROP SCHEMA ${schemaName} CASCADE;`);
        await opened.client.end();
      });

      const upsertScope = async (input: {
        region: string;
        instructorUuid: string | null;
      }) => {
        const result = await scene.client.query(
          // schema-qualified and typed: the shared database may carry a same-named function in public
          `SELECT dgv.id, dgv.uuid FROM ${schemaName}.upsert_lesson_search_scope($1::varchar, $2::uuid) AS dgv;`,
          [input.region, input.instructorUuid],
        );
        return result.rows[0] as { id: string; uuid: string };
      };
      const readInstructorUuid = async (input: { id: string }) => {
        const result = await scene.client.query(
          'SELECT instructor_uuid FROM view_lesson_search_scope_hydrated WHERE id = $1;',
          [input.id],
        );
        return result.rows[0].instructor_uuid as string | null;
      };

      when('[t0] the schema is generated', () => {
        then('no table exists for the external entity', () => {
          expect(scene.tablesGenerated).toContain('lesson_search_scope.sql');
          expect(scene.tablesGenerated).not.toContain('instructor.sql');
        });
      });

      when('[t1] a scope is upserted with a uuid no table here owns', () => {
        then(
          'the write succeeds, so the column has no foreign key, and the uuid reads back',
          async () => {
            const instructorUuid = '5b1bd6a7-6a11-4d10-9a3c-7a8f0e2f6d11';
            const upserted = await upsertScope({
              region: 'tx',
              instructorUuid,
            });
            expect(upserted.uuid).toEqual(expect.any(String));
            expect(await readInstructorUuid({ id: upserted.id })).toEqual(
              instructorUuid,
            );
          },
        );
      });

      when('[t2] a scope with a null ref is upserted twice', () => {
        then(
          'one record persists, and the null reads back as null',
          async () => {
            const first = await upsertScope({
              region: 'ca',
              instructorUuid: null,
            });
            const second = await upsertScope({
              region: 'ca',
              instructorUuid: null,
            });
            expect(second.id).toEqual(first.id);
            expect(await readInstructorUuid({ id: first.id })).toEqual(null);
          },
        );
      });
    },
  );
});
