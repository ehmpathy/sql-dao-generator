import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, then, useThen, when } from 'test-fns';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * .what = strips the ansi sgr escapes oclif writes into its help text
 * .why  = oclif writes bold and underline codes even to a pipe. escapes make a contract
 *         snapshot unreadable in a pr, and make a plain-text assertion fail
 * .note  = strips presentation only; every character a human reads survives
 */
const asPlainText = (input: string): string =>
  // biome-ignore lint/suspicious/noControlCharactersInRegex: an ansi escape IS a control char
  input.replace(/\u001B\[[0-9;]*m/g, '');

/**
 * .what = cuts a failed run's output down to the helpful error message a consumer reads
 * .why  = the output also carries the oclif warn and the node crash dump, which embed
 *         absolute paths; the message alone is portable, so it can be snapshotted
 */
const asPortableRefusal = (output: string): string =>
  asPlainText(output)
    .replace(/^[\s\S]*?(ConstraintError:)/, '$1')
    .split(/ Code: /)[0]! // the message and its metadata end here; the run banner and the crash dump after it carry absolute paths
    .trim();

/**
 * .what = the refusal a failed `generate` run prints, as the cli renders it, with its exit code
 * .why  = every refusal case reads the same fields; one transformer keeps them from drift
 * .note = the node crash dump after the oclif error carries absolute paths, so it is cut
 */
const asRefusalOfGenerate = (input: { stderr: string | undefined }): string =>
  asPlainText(input.stderr ?? '')
    .replace(/^[\s\S]*?(Error: User input error)/, '$1')
    .split(/\n\s*Command failed/)[0]!
    .trim();

/**
 * .what = acceptance tests for the generate command via built binary
 * .why = verifies the CLI works after build without ts-node at runtime
 */
describe('generate command via bin/run', () => {
  given('[case1] the project is built', () => {
    when('[t0] bin/run is executed with --help', () => {
      const result = useThen('help command completes', async () => {
        return await execAsync('./bin/run --help');
      });

      then('it shows USAGE instructions', () => {
        expect(result.stdout).toContain('USAGE');
      });

      then('the root help output matches snapshot', () => {
        // .why = `--help` is the first surface a consumer meets, and its text drifts silently
        // .note = the VERSION line is machine-specific (version, platform, node), so it is masked
        const stdoutPortable = asPlainText(result.stdout).replace(
          /^ {2}sql-dao-generator\/.*$/m,
          '  sql-dao-generator/{{version}} {{platform}} node-{{node}}',
        );
        expect(stdoutPortable).toMatchSnapshot();
      });
    });

    when('[t1] bin/run generate is executed with --help', () => {
      // .why = the subcommand help documents the flags. `--config` carries a default, so the
      //        help must never also mark it `(required)`
      // .note = unmasked: no version, path, or platform appears in it
      const result = useThen('generate help command completes', async () => {
        return await execAsync('./bin/run generate --help');
      });

      then('it documents the --config flag and its default', () => {
        expect(asPlainText(result.stdout)).toContain('-c, --config=<value>');
        expect(asPlainText(result.stdout)).toContain(
          '[default: codegen.sql.dao.yml]',
        );
      });

      then('it never claims a defaulted flag is also required', () => {
        expect(asPlainText(result.stdout)).not.toContain('(required)');
      });

      then('the generate help output matches snapshot', () => {
        expect(asPlainText(result.stdout)).toMatchSnapshot();
      });
    });

    when('[t2] bin/run generate is executed with valid config', () => {
      const testDir = genTempDir({
        slug: 'generate-acceptance',
        clone: './src/domain.operations/.test.assets/exampleProject',
        symlink: [{ at: 'node_modules', to: 'node_modules' }],
      });
      const configPath = path.join(testDir, 'codegen.sql.dao.yml');
      const daosOutputDir = path.join(testDir, 'src/access/daos');

      const result = useThen('generate command completes', async () => {
        return await execAsync(`./bin/run generate -c ${configPath}`);
      });

      then('stdout matches snapshot', () => {
        // .why = stripped, like every snapshot here: a snapshot shows escape codes, never color
        // .note = cost: a color regression ships with no visual diff
        expect(asPlainText(result.stdout)).toMatchSnapshot();
      });

      then('stderr matches snapshot', () => {
        // drop the oclif "could not find source" warn — it embeds this machine's absolute worktree
        // path, and shows only in some environments. it spans several lines behind oclif's ` ›   `
        // prefix, so the cut runs on plain text and takes the prefix too: stderr reads the same either way
        const stderrPortable = asPlainText(result.stderr).replace(
          /(?: ›\s+)?Warning: Could not find source[\s\S]*?compiled source\.\n?/g,
          '',
        );
        expect(stderrPortable).toMatchSnapshot();
      });

      then('it generates DAO directories', () => {
        const dirs = fs.readdirSync(daosOutputDir).sort();
        expect(dirs).toContain('trainDao');
        expect(dirs).toContain('locomotiveDao');
        expect(dirs).toContain('invoiceDao');
      });

      then('it generates findById files', () => {
        const trainDaoFiles = fs
          .readdirSync(path.join(daosOutputDir, 'trainDao'))
          .sort();
        expect(trainDaoFiles).toContain('findById.ts');
        expect(trainDaoFiles).toContain('upsert.ts');
        expect(trainDaoFiles).toContain('index.ts');
      });

      then('generated file structure matches snapshot', () => {
        const listFilesRecursively = (dir: string, prefix = ''): string[] => {
          const entries = fs
            .readdirSync(dir, { withFileTypes: true })
            .sort((a, b) => a.name.localeCompare(b.name));
          const files: string[] = [];
          for (const entry of entries) {
            const relativePath = prefix
              ? `${prefix}/${entry.name}`
              : entry.name;
            if (entry.isDirectory()) {
              files.push(
                ...listFilesRecursively(
                  path.join(dir, entry.name),
                  relativePath,
                ),
              );
            } else {
              files.push(relativePath);
            }
          }
          return files;
        };
        const generatedFiles = listFilesRecursively(daosOutputDir);
        expect(generatedFiles).toMatchSnapshot();
      });
    });

    when('[t3] bin/run is executed in a clean node environment', () => {
      const result = useThen('help command completes', async () => {
        return await execAsync('unset NODE_PATH && ./bin/run --help', {
          shell: '/bin/bash',
        });
      });

      then('it shows USAGE instructions', () => {
        expect(result.stdout).toContain('USAGE');
      });

      then('the help output is byte-identical to the [t0] run', () => {
        // .why = the claim is that NODE_PATH does not change the output, so compare it whole
        const stdoutPortable = asPlainText(result.stdout).replace(
          /^ {2}sql-dao-generator\/.*$/m,
          '  sql-dao-generator/{{version}} {{platform}} node-{{node}}',
        );
        expect(stdoutPortable).toMatchSnapshot();
      });
    });

    when(
      '[t4] bin/run generate is executed a SECOND time over its own output',
      () => {
        // .why = consumers re-run `generate` on every schema change; the unit suites prove the
        //        definers pure, and this proves the command idempotent over a dir it already wrote
        const testDir = genTempDir({
          slug: 'generate-acceptance-repeat',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');

        const outcome = useThen('both runs complete', async () => {
          const first = await execAsync(`./bin/run generate -c ${configPath}`);
          const second = await execAsync(`./bin/run generate -c ${configPath}`);
          return { first, second };
        });

        then('the second run is byte-identical to the first', () => {
          expect(outcome.second.stdout).toEqual(outcome.first.stdout);
        });

        then('the second run matches snapshot', () => {
          // .why = the equality above cannot see the shape a consumer meets on a re-run
          // .note = the second run is snapped: consumers see it most, and a cache would degrade it
          expect(asPlainText(outcome.second.stdout)).toMatchSnapshot();
        });
      },
    );

    when(
      '[t6] bin/run generate is executed over a repo whose only barrel is src/domain.objects',
      () => {
        // .why = the issue's own case, end to end: no src/domain, no key, and the daos still import
        //        the barrel the repo has
        const testDir = genTempDir({
          slug: 'generate-acceptance-no-shim',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        fs.rmSync(path.join(testDir, 'src/domain'), { recursive: true });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');

        const outcome = useThen('the generate command completes', async () =>
          execAsync(`./bin/run generate -c ${configPath}`),
        );

        then('stdout names the detected barrel', () => {
          expect(asPlainText(outcome.stdout)).toContain(
            '[IMPLICIT] src/domain.objects, the domain objects barrel',
          );
        });

        then('the generate stdout matches snapshot', () => {
          expect(asPlainText(outcome.stdout)).toMatchSnapshot();
        });

        then('the daos import domain objects from src/domain.objects', () => {
          const findById = fs.readFileSync(
            path.join(testDir, 'src/access/daos/trainDao/findById.ts'),
            'utf-8',
          );
          expect(findById).toMatch(/from '(\.\.\/)+domain\.objects';/);
          expect(findById).not.toContain('$PATH_TO_DOMAIN_OBJECT');
        });

        then('no generated dao file keeps an unfilled path placeholder', () => {
          const daoFiles = Array.from(
            fs.readdirSync(path.join(testDir, 'src/access/daos'), {
              recursive: true,
            }),
            String,
          ).filter((relpath) => relpath.endsWith('.ts'));
          expect(daoFiles.length).toBeGreaterThan(0);
          for (const relpath of daoFiles) {
            expect(
              fs.readFileSync(
                path.join(testDir, 'src/access/daos', relpath),
                'utf-8',
              ),
            ).not.toContain('$PATH_TO_');
          }
        });
      },
    );

    when(
      '[t7] bin/run generate is executed with a key that points at no file',
      () => {
        // .why = a refusal must reach the dev as the cli renders it, and must leave no dao on disk
        const testDir = genTempDir({
          slug: 'generate-acceptance-key-typo',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');
        fs.writeFileSync(
          configPath,
          fs
            .readFileSync(configPath, 'utf-8')
            .replace(
              'DatabaseConnection: src/util/database/getDbConnection#DatabaseConnection',
              'DatabaseConnection: src/util/database/getDbConnection#DatabaseConnection\n      domainObjects: src/domain.object',
            ),
        );

        const daosDir = path.join(testDir, 'src/access/daos');
        const daosFilesBefore = fs.existsSync(daosDir)
          ? Array.from(
              fs.readdirSync(daosDir, { recursive: true }),
              String,
            ).sort()
          : [];

        const outcome = useThen('the generate command fails loud', async () =>
          execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, output: '' }))
            .catch((error) => ({
              failed: true,
              code: error.code as number,
              output: asRefusalOfGenerate({ stderr: error.stderr }),
            })),
        );

        then('it exits 1, as its peer refusals do', () => {
          // .note = the dream fix.user-input-error-exits-2 flips this on purpose
          expect(outcome).toMatchObject({ failed: true, code: 1 });
        });

        then('it refuses, with the key and the paths tried', () => {
          expect(outcome.failed).toBe(true);
          expect(outcome.output.replace(/\s+/g, ' ')).toContain(
            'points at no file; tried src/domain.object.ts, src/domain.object/index.ts',
          );
        });

        then('it writes no dao', () => {
          // .note = the cloned project may carry daos already; a refusal leaves that dir as it was
          const daosFilesAfter = fs.existsSync(daosDir)
            ? Array.from(
                fs.readdirSync(daosDir, { recursive: true }),
                String,
              ).sort()
            : [];
          expect(daosFilesAfter).toEqual(daosFilesBefore);
        });

        then('the refusal as the cli renders it matches snapshot', () => {
          expect(outcome.output).toMatchSnapshot();
        });
      },
    );

    when(
      '[t12] bin/run generate is executed with a key that names a file that is not a barrel',
      () => {
        // .why = the keyed refusal reads differently from the detected one: its fix names the key, with no yaml block
        const testDir = genTempDir({
          slug: 'generate-acceptance-key-not-barrel',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');
        fs.writeFileSync(
          configPath,
          fs
            .readFileSync(configPath, 'utf-8')
            .replace(
              'DatabaseConnection: src/util/database/getDbConnection#DatabaseConnection',
              'DatabaseConnection: src/util/database/getDbConnection#DatabaseConnection\n      domainObjects: src/util/database/getDbConnection',
            ),
        );

        const outcome = useThen('the generate command fails loud', async () =>
          execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, code: 0, output: '' }))
            .catch((error) => ({
              failed: true,
              code: error.code as number,
              output: asRefusalOfGenerate({ stderr: error.stderr }),
            })),
        );

        then('it refuses and exits 1', () => {
          expect(outcome).toMatchObject({ failed: true, code: 1 });
        });

        then('the refusal as the cli renders it matches snapshot', () => {
          expect(outcome.output).toMatchSnapshot();
        });
      },
    );

    when(
      '[t8] bin/run generate is executed with a key that names a barrel, over a repo that has two',
      () => {
        // .why = the key is the one route for a layout detection does not know, and it must win
        //        over a barrel that detection would have picked first
        const testDir = genTempDir({
          slug: 'generate-acceptance-key-set',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');
        fs.writeFileSync(
          configPath,
          fs
            .readFileSync(configPath, 'utf-8')
            .replace(
              'DatabaseConnection: src/util/database/getDbConnection#DatabaseConnection',
              'DatabaseConnection: src/util/database/getDbConnection#DatabaseConnection\n      domainObjects: src/domain.objects',
            ),
        );

        const outcome = useThen('the generate command completes', async () =>
          execAsync(`./bin/run generate -c ${configPath}`),
        );

        then(
          'stdout names the configured barrel, not the one detection prefers',
          () => {
            const lines = asPlainText(outcome.stdout)
              .split('\n')
              .filter((line) => line.includes('the domain objects barrel'));
            expect(lines).toMatchSnapshot();
          },
        );

        then(
          'the daos import domain objects from the configured barrel',
          () => {
            const findById = fs.readFileSync(
              path.join(testDir, 'src/access/daos/trainDao/findById.ts'),
              'utf-8',
            );
            expect(findById).toMatch(/from '(\.\.\/)+domain\.objects';/);
          },
        );
      },
    );

    when(
      '[t9] bin/run generate is executed over a repo with no barrel at all',
      () => {
        // .why = a custom layout with no key refuses before any write, and teaches the key
        const testDir = genTempDir({
          slug: 'generate-acceptance-no-barrel',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        fs.rmSync(path.join(testDir, 'src/domain'), { recursive: true });
        fs.rmSync(path.join(testDir, 'src/domain.objects/index.ts'));
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');

        const outcome = useThen('the generate command fails loud', async () =>
          execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, code: 0, output: '' }))
            .catch((error) => ({
              failed: true,
              code: error.code as number,
              output: asRefusalOfGenerate({ stderr: error.stderr }),
            })),
        );

        then('it refuses and exits 1', () => {
          expect(outcome).toMatchObject({ failed: true, code: 1 });
        });

        then('the refusal as the cli renders it matches snapshot', () => {
          expect(outcome.output).toMatchSnapshot();
        });
      },
    );

    when(
      '[t10] bin/run generate is executed over a repo whose barrel is short a domain object',
      () => {
        // .why = a stale shim is caught at generate time, where it once broke every dao at tsc time
        const testDir = genTempDir({
          slug: 'generate-acceptance-short-barrel',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        fs.writeFileSync(
          path.join(testDir, 'src/domain/index.ts'),
          "export * from '../domain.objects/Train';\n",
        );
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');

        const outcome = useThen('the generate command fails loud', async () =>
          execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, code: 0, output: '' }))
            .catch((error) => ({
              failed: true,
              code: error.code as number,
              output: asRefusalOfGenerate({ stderr: error.stderr }),
            })),
        );

        then('it refuses and exits 1', () => {
          expect(outcome).toMatchObject({ failed: true, code: 1 });
        });

        then('the refusal as the cli renders it matches snapshot', () => {
          expect(outcome.output).toMatchSnapshot();
        });
      },
    );

    when(
      '[t11] bin/run generate is executed over a repo whose barrel re-exports by a path alias',
      () => {
        // .why = a static read cannot follow an alias, so the run warns that the exports are
        //        unverified and proceeds; a real run must surface that warn on stderr
        const testDir = genTempDir({
          slug: 'generate-acceptance-alias-barrel',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        fs.writeFileSync(
          path.join(testDir, 'src/domain/index.ts'),
          "export * from '@/src/domain.objects/Train';\n",
        );
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');

        const result = useThen('the generate command completes', async () =>
          execAsync(`./bin/run generate -c ${configPath}`),
        );

        then('stderr carries the unverified warn, and the run proceeds', () => {
          const warnLines = asPlainText(result.stderr)
            .split('\n')
            .filter((line) => line.includes('reaches modules by an alias'));
          expect(warnLines).toHaveLength(1);
          expect(warnLines[0]).toContain('unverified');
        });

        then('stderr as the cli renders it matches snapshot', () => {
          // the oclif "could not find source" warn embeds this machine's absolute path; mask it, as [t2] does
          const stderrPortable = asPlainText(result.stderr).replace(
            /(?: ›\s+)?Warning: Could not find source[\s\S]*?compiled source\.\n?/g,
            '',
          );
          expect(stderrPortable).toMatchSnapshot();
        });
      },
    );

    when(
      '[t5] bin/run generate is executed against a primitive-array fixture (the wish day-in-the-life)',
      () => {
        // `aliases: string[]` yields prop.ARRAY_OF(prop.VARCHAR()), which the installed
        // sql-schema-generator rejects; the consumer meets a ConstraintError that names the fix
        const testDir = genTempDir({
          slug: 'generate-acceptance-native-arrays',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(
          testDir,
          'codegen.sql.dao.nativeArrays.yml',
        );

        const outcome = useThen('the generate command fails loud', async () => {
          return await execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, output: '' }))
            .catch((error) => ({
              failed: true,
              // collapse whitespace: the cli word-wraps the error across lines, so a phrase reassembles here
              output: `${error.stderr ?? ''}\n${error.stdout ?? ''}\n${
                error.message ?? ''
              }`.replace(/\s+/g, ' '),
            }));
        });

        then(
          'it surfaces the helpful native-array ConstraintError, not a raw crash',
          () => {
            expect(outcome.failed).toBe(true);
            expect(outcome.output).toContain(
              'can not yet build a native primitive or enum array column',
            );
          },
        );

        then(
          'the error names the fix — upgrade or model as a reference',
          () => {
            expect(outcome.output).toContain('upgrade sql-schema-generator');
          },
        );

        then('the helpful error message matches snapshot', () => {
          // snapshot the portable message only: drop the oclif source-map warn before
          // `ConstraintError:` and the node crash dump after it — both carry absolute paths
          const helpfulMessage = outcome.output
            .replace(/^[\s\S]*?(ConstraintError:)/, '$1')
            .split(/[,{]\s*"?stderr"?/)[0]!
            .trim();
          expect(helpfulMessage).toMatchSnapshot();
        });
      },
    );

    when(
      '[t6] bin/run generate is executed against a fixture that declares a nullable ref (ehmpathy/sql-dao-generator#52)',
      () => {
        // .why = the unit and integration clamps stop at the generated text; this one runs the command
        //        and reads the cast it wrote to disk, the file a consumer reads
        const testDir = genTempDir({
          slug: 'generate-acceptance-nullable-ref',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(
          testDir,
          'codegen.sql.dao.nullableRef.yml',
        );

        // .note = the command and the read of the file it wrote run once; every case below shares the result
        const generated = useThen(
          'the generate command completes and the cast is read',
          async () => {
            // .note = hermetic: the clone carries the example project's committed daos, whose queries name views
            //         that only a full run of that project generates (its `provision/schema/sql` is gitignored, so a
            //         clean checkout lacks them); drop both, so this run reads only what it generates itself
            fs.rmSync(path.join(testDir, 'src/access/daos'), {
              recursive: true,
              force: true,
            });
            fs.rmSync(path.join(testDir, 'provision/schema/sql'), {
              recursive: true,
              force: true,
            });
            const result = await execAsync(
              `./bin/run generate -c ${configPath}`,
            );
            const cast = fs.readFileSync(
              path.join(
                testDir,
                'src/access/daos/shipmentDao/castFromDatabaseObject.ts',
              ),
              'utf-8',
            );
            return { result, cast };
          },
        );

        then(
          'the generate command reports what it generated, with no error',
          () => {
            expect(asPlainText(generated.result.stdout)).toContain(
              '[GENERATED]',
            );
            expect(generated.result.stderr).not.toContain('ConstraintError');
          },
        );

        then(
          'the written cast guards and reads the ref from one _uuid key',
          () => {
            expect(generated.cast).toContain(
              'carriageRef: dbObject.carriage_uuid === null ? null : { uuid: dbObject.carriage_uuid }',
            );
          },
        );

        then('stdout matches snapshot, the empty resource name masked', () => {
          // .note = the sql-schema-generator step logs `for ''` with no resource name (a dependency's log line,
          //         see the reseed dream); masked, so this snapshot does not pin the blemish
          expect(
            asPlainText(generated.result.stdout).replace(
              /for '[^']*'/g,
              'for <empty name masked>',
            ),
          ).toMatchSnapshot();
        });

        then('stderr matches snapshot, the oclif source warn dropped', () => {
          // .note = same cut as [t2]: the warn embeds this machine's absolute worktree path
          const stderrPortable = asPlainText(generated.result.stderr).replace(
            /(?: ›\s+)?Warning: Could not find source[\s\S]*?compiled source\.\n?/g,
            '',
          );
          expect(stderrPortable).toMatchSnapshot();
        });

        then('the written cast never names the absent _ref column', () => {
          expect(generated.cast).not.toContain('carriage_ref');
        });

        then('the written cast matches snapshot', () => {
          // .note = read from disk, so the import paths are the ones a consumer meets
          // .note = trimmed of the file's final newline, so it reads as the definer's snapshot of the same cast does
          expect(generated.cast.trimEnd()).toMatchSnapshot();
        });

        // .why = the text checks above prove the guard is written; this one runs the written cast,
        //        so a null fk is shown to read as null at runtime, the defect of #52
        // .note = the cast is run on a record in the shape the select returns; no database is crossed,
        //         and the find-by query's columns are clamped by the text cases of the integration test
        const castRun = useThen(
          'the written cast is run on a null and a present fk',
          async () => {
            // expose the fixture's domain objects where the cast imports them from
            fs.appendFileSync(
              path.join(testDir, 'src/domain.objects/index.ts'),
              "\nexport * from './nullableRef';\n",
            );
            fs.writeFileSync(
              path.join(testDir, 'run.cast.ts'),
              [
                "import { castFromDatabaseObject } from './src/access/daos/shipmentDao/castFromDatabaseObject';",
                'const base = { id: 1, uuid: "s-uuid", exid: "s-exid" };',
                'const nullFk = castFromDatabaseObject({ ...base, carriage_uuid: null } as any);',
                'const presentFk = castFromDatabaseObject({ ...base, carriage_uuid: "c-uuid" } as any);',
                'console.log(JSON.stringify({ nullFk, presentFk }));',
              ].join('\n'),
            );
            const { stdout } = await execAsync('npx tsx ./run.cast.ts', {
              cwd: testDir,
            });
            return JSON.parse(stdout.trim().split('\n').pop() as string);
          },
        );

        then(
          'the run cast reads a null fk as null, never { uuid: null }',
          () => {
            expect(castRun.nullFk.carriageRef).toBeNull();
          },
        );

        then('the run cast reads a present fk as { uuid }', () => {
          expect(castRun.presentFk.carriageRef).toEqual({ uuid: 'c-uuid' });
        });

        then('the run cast outcomes match snapshot', () => {
          expect(castRun).toMatchSnapshot();
        });
      },
    );
    when(
      '[t7] bin/run generate is executed over an entity another team owns (static origin)',
      () => {
        // .why = the wish: no dao and no table for an external entity; a ref to it persists as a plain uuid column
        const testDir = genTempDir({
          slug: 'generate-acceptance-external',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.external.yml');
        const daosOutputDir = path.join(testDir, 'src/access/daos');

        const outcome = useThen('both runs complete', async () => {
          const first = await execAsync(`./bin/run generate -c ${configPath}`);
          const second = await execAsync(`./bin/run generate -c ${configPath}`);
          return { first, second };
        });

        then('stdout names the external entity and its owner', () => {
          expect(asPlainText(outcome.first.stdout)).toContain(
            '[EXTERNAL] Instructor, owned by surfschool/svc-instructor; no table, no dao',
          );
        });

        then('stdout matches snapshot', () => {
          expect(asPlainText(outcome.first.stdout)).toMatchSnapshot();
        });

        then(
          'it generates a dao for the internal entity, and none for the external one',
          () => {
            const dirs = fs.readdirSync(daosOutputDir).sort();
            expect(dirs).toContain('lessonSearchDao');
            expect(dirs).not.toContain('instructorDao');
          },
        );

        then(
          'the ref persists as a plain uuid column, with no foreign key',
          () => {
            const upsert = fs.readFileSync(
              path.join(daosOutputDir, 'lessonSearchScopeDao/upsert.ts'),
              'utf-8',
            );
            expect(upsert).toContain('instructorUuid');
            expect(upsert).toMatchSnapshot();
          },
        );

        then('the cast reads the uuid back as a ref', () => {
          const cast = fs.readFileSync(
            path.join(
              daosOutputDir,
              'lessonSearchScopeDao/castFromDatabaseObject.ts',
            ),
            'utf-8',
          );
          expect(cast).toMatchSnapshot();
        });

        then('stderr matches snapshot', () => {
          // same cut as [t2]: drop the oclif source warn, which embeds this machine's absolute path
          const stderrPortable = asPlainText(outcome.first.stderr).replace(
            /(?: ›\s+)?[W]arning: Could not find source[\s\S]*?compiled source\.\n?/g,
            '',
          );
          expect(stderrPortable).toMatchSnapshot();
        });

        then('the schema declaration carries a plain uuid column', () => {
          const declaration = fs.readFileSync(
            path.join(
              testDir,
              'provision/schema/declarations/lessonSearchScope.ts',
            ),
            'utf-8',
          );
          expect(declaration).toMatchSnapshot();
        });

        then('the find by unique passes the uuid of a by-primary ref', () => {
          const findByUnique = fs.readFileSync(
            path.join(daosOutputDir, 'lessonSearchScopeDao/findByUnique.ts'),
            'utf-8',
          );
          expect(findByUnique).toMatchSnapshot();
        });

        then('the second run is byte-identical to the first', () => {
          expect(outcome.second.stdout).toEqual(outcome.first.stdout);
        });

        then(
          'the generated dao type-checks beside the external class',
          async () => {
            // .why = the wish: `test:types` passes with zero hand-patches
            // .note = only the generated files of this fixture are checked, so the unrelated fixtures stay out of scope
            // .note = the fixture classes are exported from the domain index of this temp clone only, as a consumer's are
            fs.appendFileSync(
              path.join(testDir, 'src/domain.objects/index.ts'),
              "\nexport * from './external';\n",
            );
            const typecheck = await execAsync(
              `./node_modules/.bin/tsc --noEmit -p ${path.join(testDir, 'tsconfig.external.json')}`,
            )
              .then(() => ({ output: '' }))
              .catch((error) => ({
                output: `${error.stdout ?? ''}${error.stderr ?? ''}`,
              }));
            expect(typecheck.output).toEqual('');
          },
        );
      },
    );

    when(
      '[t8] bin/run generate is executed over a domain literal that declares origin',
      () => {
        // a literal is nested, so it has no table to leave out; the consumer meets a ConstraintError with the fix
        const testDir = genTempDir({
          slug: 'generate-acceptance-external-literal',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(
          testDir,
          'codegen.sql.dao.externalLiteral.yml',
        );

        const outcome = useThen('the generate command fails loud', async () => {
          return await execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, output: '' }))
            .catch((error) => ({
              failed: true,
              output: `${error.stderr ?? ''}\n${error.stdout ?? ''}\n${
                error.message ?? ''
              }`.replace(/\s+/g, ' '),
            }));
        });

        then('it fails with a ConstraintError that names the fix', () => {
          expect(outcome.failed).toBe(true);
          expect(outcome.output).toContain('ConstraintError');
          expect(outcome.output).toContain('origin');
        });

        then('the refusal message matches snapshot', () => {
          expect(asPortableRefusal(outcome.output)).toMatchSnapshot();
        });

        then('it writes no dao for the literal', () => {
          expect(
            fs.existsSync(path.join(testDir, 'src/access/daos/regionDao')),
          ).toBe(false);
        });
      },
    );

    when(
      '[t9] bin/run generate is executed over a ref to an entity that the config excludes',
      () => {
        // the generator reads `static origin` from the referenced declaration, so an excluded target is refused with the config key to change
        const testDir = genTempDir({
          slug: 'generate-acceptance-external-out-of-set',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(
          testDir,
          'codegen.sql.dao.externalOutOfSet.yml',
        );

        const outcome = useThen('the generate command fails loud', async () => {
          return await execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, output: '' }))
            .catch((error) => ({
              failed: true,
              output: `${error.stderr ?? ''}\n${error.stdout ?? ''}\n${
                error.message ?? ''
              }`.replace(/\s+/g, ' '),
            }));
        });

        then(
          'it fails with a ConstraintError that names the config key',
          () => {
            expect(outcome.failed).toBe(true);
            expect(outcome.output).toContain('ConstraintError');
            expect(outcome.output).toContain('outside the generation set');
            expect(outcome.output).toContain('for.objects.exclude');
          },
        );

        then('the refusal message matches snapshot', () => {
          expect(asPortableRefusal(outcome.output)).toMatchSnapshot();
        });

        then('it writes no dao for the internal entity', () => {
          expect(
            fs.existsSync(
              path.join(testDir, 'src/access/daos/lessonSearchScopeDao'),
            ),
          ).toBe(false);
        });
      },
    );

    when(
      '[t10] bin/run generate is executed over an implicit uuid that names an external entity',
      () => {
        // .why = an implicit xUuid to an in-set entity becomes an x_id foreign key; to an external entity it stays a plain x_uuid
        const testDir = genTempDir({
          slug: 'generate-acceptance-external-implicit',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(
          testDir,
          'codegen.sql.dao.externalImplicit.yml',
        );
        const daosOutputDir = path.join(testDir, 'src/access/daos');

        const outcome = useThen('the generate command completes', async () => {
          return await execAsync(`./bin/run generate -c ${configPath}`);
        });

        then('stdout names the external entity and its owner', () => {
          expect(asPlainText(outcome.stdout)).toContain(
            '[EXTERNAL] Instructor, owned by surfschool/svc-instructor; no table, no dao',
          );
        });

        then('stdout matches snapshot', () => {
          expect(asPlainText(outcome.stdout)).toMatchSnapshot();
        });

        then('stderr matches snapshot', () => {
          // same cut as [t2]: drop the oclif source warn, which embeds this machine's absolute path
          const stderrPortable = asPlainText(outcome.stderr).replace(
            /(?: ›\s+)?[W]arning: Could not find source[\s\S]*?compiled source\.\n?/g,
            '',
          );
          expect(stderrPortable).toMatchSnapshot();
        });

        then('it generates no dao for the external entity', () => {
          const dirs = fs.readdirSync(daosOutputDir).sort();
          expect(dirs).toContain('lessonTallyDao');
          expect(dirs).not.toContain('instructorDao');
        });

        then(
          'the schema declaration carries a plain uuid column, with no foreign key',
          () => {
            const declaration = fs.readFileSync(
              path.join(
                testDir,
                'provision/schema/declarations/lessonTally.ts',
              ),
              'utf-8',
            );
            expect(declaration).not.toContain('REFERENCES');
            expect(declaration).toMatchSnapshot();
          },
        );

        then('the cast reads the uuid back as a plain value', () => {
          const cast = fs.readFileSync(
            path.join(
              daosOutputDir,
              'lessonTallyDao/castFromDatabaseObject.ts',
            ),
            'utf-8',
          );
          expect(cast).toMatchSnapshot();
        });

        then('the upsert writes the plain uuid, with no subquery', () => {
          const upsert = fs.readFileSync(
            path.join(daosOutputDir, 'lessonTallyDao/upsert.ts'),
            'utf-8',
          );
          expect(upsert).toMatchSnapshot();
        });
      },
    );

    when(
      '[t11] bin/run generate is executed over a ref to an external entity not keyed by uuid',
      () => {
        // a ref to an external entity persists its global uuid alone, so the consumer meets a refusal that names the fix
        const testDir = genTempDir({
          slug: 'generate-acceptance-external-slug',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(
          testDir,
          'codegen.sql.dao.externalSlug.yml',
        );

        const outcome = useThen('the generate command fails loud', async () => {
          return await execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, output: '' }))
            .catch((error) => ({
              failed: true,
              output: `${error.stderr ?? ''}\n${error.stdout ?? ''}\n${
                error.message ?? ''
              }`.replace(/\s+/g, ' '),
            }));
        });

        then('it fails with a ConstraintError that names the fix', () => {
          expect(outcome.failed).toBe(true);
          expect(outcome.output).toContain('ConstraintError');
          expect(outcome.output).toContain('static primary');
        });

        then('the refusal message matches snapshot', () => {
          expect(asPortableRefusal(outcome.output)).toMatchSnapshot();
        });

        then('it writes no dao for the internal entity', () => {
          expect(
            fs.existsSync(path.join(testDir, 'src/access/daos/lessonNoteDao')),
          ).toBe(false);
        });
      },
    );
  });
});
