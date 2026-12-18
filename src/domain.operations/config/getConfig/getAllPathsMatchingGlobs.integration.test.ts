import { given, then, useThen, when } from 'test-fns';

import { getAllPathsMatchingGlobs } from './getAllPathsMatchingGlobs';

const root = `${__dirname}/../../.test.assets/exampleProject`; // i.e., search the example project dir

describe('getAllPathsMatchingGlobs', () => {
  given('[case1] a glob that matches domain object files', () => {
    when('[t0] paths are enumerated', () => {
      const result = useThen('it succeeds', async () => ({
        files: await getAllPathsMatchingGlobs({
          globs: ['src/domain.objects/*.ts'],
          root,
        }),
      }));

      then('it includes each domain object file', () => {
        expect(result.files).toContain('src/domain.objects/Carriage.ts');
        expect(result.files).toContain('src/domain.objects/Engineer.ts');
        expect(result.files).toContain('src/domain.objects/Geocode.ts');
        expect(result.files).toContain('src/domain.objects/index.ts');
        expect(result.files).toContain('src/domain.objects/Locomotive.ts');
        expect(result.files).toContain('src/domain.objects/Train.ts');
        expect(result.files).toContain(
          'src/domain.objects/TrainLocatedEvent.ts',
        );
        expect(result.files).toContain('src/domain.objects/Station.ts');
      });

      then('it returns exactly the files that match', () => {
        expect(result.files.length).toEqual(17);
      });
    });
  });

  given('[case2] two globs', () => {
    when('[t0] paths are enumerated', () => {
      const result = useThen('it succeeds', async () => ({
        files: await getAllPathsMatchingGlobs({
          globs: [
            'src/domain.objects/Train*.ts',
            'src/domain.objects/Geocode.ts',
          ],
          root,
        }),
      }));

      then('it includes the paths each glob matches', () => {
        expect(result.files).toContain('src/domain.objects/Train.ts');
        expect(result.files).toContain(
          'src/domain.objects/TrainLocatedEvent.ts',
        );
        expect(result.files).toContain('src/domain.objects/Geocode.ts');
      });

      then('it returns exactly the files that match', () => {
        expect(result.files.length).toEqual(4);
      });
    });
  });

  given('[case3] a glob that starts with "!"', () => {
    when('[t0] paths are enumerated', () => {
      const result = useThen('it succeeds', async () => ({
        files: await getAllPathsMatchingGlobs({
          globs: ['src/domain.objects/*.ts', '!src/domain.objects/*.test.ts'],
          root,
        }),
      }));

      then('it keeps the paths the exclusion does not match', () => {
        expect(result.files).toContain(
          'src/domain.objects/TrainLocatedEvent.ts',
        );
      });

      then('it drops the paths the exclusion matches', () => {
        expect(result.files).not.toContain(
          'src/domain.objects/TrainLocatedEvent.test.ts',
        );
      });
    });
  });
});
