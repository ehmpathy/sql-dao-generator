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
 * .what = reads every file under some dirs, keyed by its path relative to the dir it sits in
 * .why  = an acceptance test of a re-run compares what is on disk, since stdout cannot see a file change
 */
const getAllFileContentsByRelpath = (input: {
  dirs: string[];
}): Record<string, string> =>
  Object.fromEntries(
    input.dirs.flatMap((dir) =>
      fs
        .readdirSync(dir, { recursive: true })
        .map((name) => String(name))
        .filter((name) => fs.statSync(path.join(dir, name)).isFile())
        .sort()
        .map((name) => [
          `${path.basename(dir)}/${name}`,
          fs.readFileSync(path.join(dir, name), 'utf8'),
        ]),
    ),
  );

/**
 * .what = splits a refusal into its sentence and its metadata, so a snapshot shows each readably
 * .why  = the cli word-wraps the error, so the output is collapsed to one line before the cut; a
 *         collapsed metadata block reads as leaked debug output in a pr diff
 * .note = cuts before `Code:`, since the command echo there carries an absolute temp path
 */
const asRefusalPortable = (
  output: string,
): { message: string; metadata: unknown } => {
  const text = output
    .replace(/^[\s\S]*?((?:✋ )?ConstraintError:)/, '$1')
    .split(/\sCode:/)[0]!
    .trim();
  const at = text.indexOf(' { "');
  return {
    message: text.slice(0, at),
    metadata: JSON.parse(text.slice(at + 1)),
  };
};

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
          const filesAfterFirst = getAllFileContentsByRelpath({
            dirs: [
              path.join(testDir, 'provision/schema'),
              path.join(testDir, 'src/access/daos'),
            ],
          });
          const second = await execAsync(`./bin/run generate -c ${configPath}`);
          const filesAfterSecond = getAllFileContentsByRelpath({
            dirs: [
              path.join(testDir, 'provision/schema'),
              path.join(testDir, 'src/access/daos'),
            ],
          });
          return { first, second, filesAfterFirst, filesAfterSecond };
        });

        then('the second run is byte-identical to the first', () => {
          expect(outcome.second.stdout).toEqual(outcome.first.stdout);
        });

        then(
          'the second run leaves every generated file byte-identical',
          () => {
            // .why = stdout is a fixed list of `[GENERATED]` lines, so it stays equal even if a file
            //        changes on each run; the contents of the generated tree are what must not move
            expect(Object.keys(outcome.filesAfterFirst).length).toBeGreaterThan(
              0,
            );
            expect(outcome.filesAfterSecond).toEqual(outcome.filesAfterFirst);
          },
        );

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
            '[DETECTED] src/domain.objects, the domain objects barrel',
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
      '[t13] bin/run generate is executed over an unmarked, hand-edited declarations index',
      () => {
        // .why = a consumer who added a schema to `index.ts` before the marker
        //        existed must meet a refusal that names the fix, in place of a silent overwrite
        const testDir = genTempDir({
          slug: 'generate-acceptance-hand-edited-index',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');
        const declarationsDir = path.join(
          testDir,
          'provision/schema/declarations',
        );
        const indexPath = path.join(declarationsDir, 'index.ts');
        const indexHandEdited = [
          "import { locomotive } from './locomotive';",
          "import { reportDaily } from './reportDaily';",
          'export const generateSqlSchemasFor = [locomotive, reportDaily];',
          '',
        ].join('\n');

        const outcome = useThen('the generate command fails loud', async () => {
          // the clone carries a generated declarations dir; start from only the hand-edited index
          fs.rmSync(declarationsDir, { recursive: true, force: true });
          fs.mkdirSync(declarationsDir, { recursive: true });
          fs.writeFileSync(indexPath, indexHandEdited);
          return await execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, code: 0, output: '' }))
            .catch((error) => ({
              failed: true,
              code: error.code as number,
              // collapse whitespace: the cli word-wraps the error across lines, so a phrase reassembles here
              output: `${error.stderr ?? ''}\n${error.stdout ?? ''}\n${
                error.message ?? ''
              }`.replace(/\s+/g, ' '),
            }));
        });

        then('it exits non-zero', () => {
          // the oclif entrypoint exits 1 on an error; ci reads non-zero
          expect(outcome.failed).toBe(true);
          expect(outcome.code).toBeGreaterThan(0);
        });

        then('it names the foreign import and prints the marker', () => {
          expect(outcome.output).toContain("imports './reportDaily'");
          expect(outcome.output).toContain('// @sql-dao-generator curated');
        });

        then('the refusal message matches snapshot', () => {
          expect(asRefusalPortable(outcome.output)).toMatchSnapshot();
        });

        then('the index is byte-identical, and no file was written', () => {
          expect(fs.readFileSync(indexPath, 'utf8')).toEqual(indexHandEdited);
          expect(fs.readdirSync(declarationsDir)).toEqual(['index.ts']);
        });
      },
    );

    when(
      '[t14] bin/run generate is executed over a curated declarations index',
      () => {
        // .why = the curated example in the readme composes the generated twin and a hand-written
        //        neighbor schema, each imported with its `.ts` extension; the real loader of
        //        sql-schema-generator must load both, or the documented way to add a
        //        hand-written schema fails at the first run
        const testDir = genTempDir({
          slug: 'generate-acceptance-curated-index',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');
        const indexPath = path.join(
          testDir,
          'provision/schema/declarations/index.ts',
        );
        const neighborPath = path.join(
          testDir,
          'provision/schema/declarations/reportDaily.ts',
        );
        const neighborSchema = [
          "import { Literal, prop } from 'sql-schema-generator';",
          '',
          'export const reportDaily: Literal = new Literal({',
          "  name: 'report_daily',",
          '  properties: { total: prop.NUMERIC() },',
          '});',
          '',
        ].join('\n');
        const indexCurated = [
          '// @sql-dao-generator curated',
          "import { generateSqlSchemasFor as generated } from './index.generated.ts';",
          "import { reportDaily } from './reportDaily.ts';",
          '',
          'export const generateSqlSchemasFor = [...generated, reportDaily];',
          '',
        ].join('\n');

        const outcome = useThen('the generate command succeeds', async () => {
          fs.writeFileSync(neighborPath, neighborSchema);
          fs.writeFileSync(indexPath, indexCurated);
          // a stale twin, so a refresh shows as a change from it
          fs.writeFileSync(
            path.join(path.dirname(indexPath), 'index.generated.ts'),
            'export const generateSqlSchemasFor = [];\n',
          );
          return await execAsync(`./bin/run generate -c ${configPath}`)
            .then((result) => ({ failed: false, output: result.stdout }))
            .catch((error) => ({
              failed: true,
              output: `${error.stderr ?? ''}\n${error.stdout ?? ''}\n${
                error.message ?? ''
              }`.replace(/\s+/g, ' '),
            }));
        });

        then('it exits zero', () => {
          expect(outcome.output).not.toContain('ERR_MODULE_NOT_FOUND');
          expect(outcome.failed).toBe(false);
        });

        then('the run says it kept the index', () => {
          expect(outcome.output).toContain('[KEPT]');
        });

        then('the index is byte-identical', () => {
          expect(fs.readFileSync(indexPath, 'utf8')).toEqual(indexCurated);
        });

        then('the generated twin lists the full schema list', () => {
          const twin = fs.readFileSync(
            path.join(path.dirname(indexPath), 'index.generated.ts'),
            'utf8',
          );
          expect(twin).toContain('export const generateSqlSchemasFor');
          expect(twin).toContain('locomotive');
          // the whole twin, so a schema dropped from the full list fails the snapshot
          expect(twin).toMatchSnapshot();
        });

        then('the run output matches snapshot', () => {
          // .why = the `[KEPT]` line is the output a consumer of a curated index reads on every run
          expect(asPlainText(outcome.output)).toMatchSnapshot();
        });
      },
    );

    when(
      '[t15] bin/run generate is executed over a letter-case variant of a declaration file',
      () => {
        // .why = a hand rename can leave `Locomotive.ts` beside the generated `locomotive.ts`; the run
        //        converges the dir and says so, so a consumer sees what moved
        const testDir = genTempDir({
          slug: 'generate-acceptance-case-variant',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');
        const declarationsDir = path.join(
          testDir,
          'provision/schema/declarations',
        );

        const result = useThen('the generate command succeeds', async () => {
          fs.rmSync(path.join(declarationsDir, 'locomotive.ts'), {
            force: true,
          });
          fs.writeFileSync(
            path.join(declarationsDir, 'Locomotive.ts'),
            'export const stale = 1;',
          );
          return await execAsync(`./bin/run generate -c ${configPath}`);
        });

        then('the run says it renamed the file', () => {
          expect(result.stdout).toContain('[RENAMED]');
        });

        then('the dir has `locomotive.ts` and no `Locomotive.ts`', () => {
          const names = fs.readdirSync(declarationsDir);
          expect(names).toContain('locomotive.ts');
          expect(names).not.toContain('Locomotive.ts');
        });

        then(
          '`locomotive.ts` carries the generated schema, not the stale file',
          () => {
            const content = fs.readFileSync(
              path.join(declarationsDir, 'locomotive.ts'),
              'utf8',
            );
            expect(content).not.toContain('export const stale');
            expect(content).toContain('export const locomotive');
          },
        );

        then('the run output matches snapshot', () => {
          // the full stdout, so the `[RENAMED]` line shows in its place among the `[GENERATED]` lines
          expect(asPlainText(result.stdout)).toMatchSnapshot();
        });
      },
    );

    when(
      '[t16] bin/run generate is executed over a domain object that declares IsoTimeStamp metadata',
      () => {
        // .why = a dobj that declares `createdAt` as `IsoTimeStamp` used to throw at generate; it
        //        must now generate, and the dao must read the instant through the isoTimeStamp cast
        const testDir = genTempDir({
          slug: 'generate-acceptance-iso-time-stamp',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');
        const daoDir = path.join(testDir, 'src/access/daos/beaconDao');
        const beaconSource = [
          "import { DomainEntity } from 'domain-objects';",
          '',
          "export type IsoTimeStamp = string & { _brand: 'IsoTimeStamp' };",
          '',
          'export interface Beacon {',
          '  id?: number;',
          '  uuid?: string;',
          '  createdAt?: IsoTimeStamp;',
          '  callSign: string;',
          '}',
          'export class Beacon extends DomainEntity<Beacon> implements Beacon {',
          "  public static primary = ['uuid'] as const;",
          "  public static unique = ['callSign'] as const;",
          '  public static updatable = [];',
          "  public static alias = 'station';",
          '}',
          '',
        ].join('\n');

        const outcome = useThen('the generate command succeeds', async () => {
          fs.writeFileSync(
            path.join(testDir, 'src/domain.objects/Beacon.ts'),
            beaconSource,
          );
          // the daos import each dobj from the barrel, so the barrel must export it
          fs.appendFileSync(
            path.join(testDir, 'src/domain.objects/index.ts'),
            "export * from './Beacon';\n",
          );
          return await execAsync(`./bin/run generate -c ${configPath}`)
            .then((result) => ({ failed: false, output: result.stdout }))
            .catch((error) => ({
              failed: true,
              output: `${error.stderr ?? ''}\n${error.stdout ?? ''}`.replace(
                /\s+/g,
                ' ',
              ),
            }));
        });

        then('it exits zero', () => {
          // the output shows in the failure, so a refusal names its own cause
          expect(outcome.failed ? outcome.output : null).toBeNull();
        });

        then('the dao casts the instant through isoTimeStamp', () => {
          const cast = fs.readFileSync(
            path.join(daoDir, 'castFromDatabaseObject.ts'),
            'utf8',
          );
          expect(cast).toContain(
            'createdAt: asFromDatabase.isoTimeStamp(dbObject.created_at)',
          );
        });

        then('the upsert returns the instant through isoTimeStamp', () => {
          const upsert = fs.readFileSync(
            path.join(daoDir, 'upsert.ts'),
            'utf8',
          );
          expect(upsert).toContain('asFromDatabase.isoTimeStamp(createdAt)');
        });

        then(
          'the alias keys the upsert, so it reads `upsert({ station })`',
          () => {
            const upsert = fs.readFileSync(
              path.join(daoDir, 'upsert.ts'),
              'utf8',
            );
            expect(upsert).toContain('station: Beacon;');
            expect(upsert).not.toContain('beacon: Beacon;');
            // the whole file, so a reviewer reads the aliased signature in its place
            expect(upsert).toMatchSnapshot();
          },
        );

        then('the run output matches snapshot', () => {
          expect(asPlainText(outcome.output)).toMatchSnapshot();
        });

        then('the generated cast file matches snapshot', () => {
          const cast = fs.readFileSync(
            path.join(daoDir, 'castFromDatabaseObject.ts'),
            'utf8',
          );
          expect(cast).toMatchSnapshot();
        });
      },
    );

    when(
      '[t17] bin/run generate is executed over a generated index that imports a removed domain object',
      () => {
        // .why = a consumer who deletes a dobj and regenerates leaves a generated index with a stale
        //        import; the generated header means rewrite, so the run must converge and not refuse
        const testDir = genTempDir({
          slug: 'generate-acceptance-removed-dobj-import',
          clone: './src/domain.operations/.test.assets/exampleProject',
          symlink: [{ at: 'node_modules', to: 'node_modules' }],
        });
        const configPath = path.join(testDir, 'codegen.sql.dao.yml');
        const indexPath = path.join(
          testDir,
          'provision/schema/declarations/index.ts',
        );

        const outcome = useThen('the generate command succeeds', async () => {
          // the declarations are gitignored, so a fresh checkout has none; a first run writes them
          await execAsync(`./bin/run generate -c ${configPath}`);
          const indexGenerated = fs.readFileSync(indexPath, 'utf8');
          fs.writeFileSync(
            indexPath,
            indexGenerated.replace(
              "import { carriage } from './carriage.ts';",
              "import { carriage } from './carriage.ts';\nimport { ghost } from './ghost.ts';",
            ),
          );
          const result = await execAsync(`./bin/run generate -c ${configPath}`)
            .then(() => ({ failed: false, output: '' }))
            .catch((error) => ({
              failed: true,
              output: `${error.stderr ?? ''}\n${error.stdout ?? ''}`.replace(
                /\s+/g,
                ' ',
              ),
            }));
          return { ...result, indexGenerated };
        });

        then('it exits zero', () => {
          expect(outcome.failed ? outcome.output : null).toBeNull();
        });

        then('the index is rewritten without the stale import', () => {
          const index = fs.readFileSync(indexPath, 'utf8');
          expect(index).not.toContain('ghost');
          expect(index).toEqual(outcome.indexGenerated);
        });
      },
    );
  });
});
