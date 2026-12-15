import { ConstraintError, MalfunctionError } from 'helpful-errors';
import { getError, given, then, when } from 'test-fns';

import { asCodeWithDomainObjectImportsHydrated } from './asCodeWithDomainObjectImportsHydrated';

const FROM_FILE = '/repo/src/access/daos/locomotiveDao/upsert.ts';
const SOURCE_PATH_BY_NAME = {
  Locomotive: '/repo/src/domain.objects/Locomotive.ts',
  Engineer: '/repo/src/domain.objects/Engineer.ts',
  StateLicenseRecord: '/repo/src/access/svcs/svcStateBoard.ts',
};

describe('asCodeWithDomainObjectImportsHydrated', () => {
  given('[case1] a dao that imports one dobj, declared in its own file', () => {
    when('[t0] the import is hydrated', () => {
      const code = asCodeWithDomainObjectImportsHydrated({
        code: "import { Locomotive } from '$PATH_TO_DOMAIN_OBJECT';\n\nexport const x = 1;",
        fromFilePath: FROM_FILE,
        sourcePathByName: SOURCE_PATH_BY_NAME,
      });

      then('it imports from the declaration file, not a barrel', () => {
        // .why = a dobj outside the barrel `src/domain` must import from its own file
        expect(code).toContain(
          "import { Locomotive } from '../../../domain.objects/Locomotive';",
        );
        expect(code).not.toContain("src/domain'");
        expect(code).not.toContain('$PATH_TO_DOMAIN_OBJECT');
      });

      then('the rest of the file is untouched', () => {
        expect(code).toContain('export const x = 1;');
      });
    });
  });

  given('[case2] a dao that imports dobjs declared in different files', () => {
    when('[t0] the import is hydrated', () => {
      const code = asCodeWithDomainObjectImportsHydrated({
        code: "import { StateLicenseRecord, Engineer, Locomotive } from '$PATH_TO_DOMAIN_OBJECT';",
        fromFilePath: FROM_FILE,
        sourcePathByName: SOURCE_PATH_BY_NAME,
      });

      then('each declaration file is imported once, in path order', () => {
        expect(code.split('\n')).toEqual([
          "import { StateLicenseRecord } from '../../svcs/svcStateBoard';",
          "import { Engineer } from '../../../domain.objects/Engineer';",
          "import { Locomotive } from '../../../domain.objects/Locomotive';",
        ]);
      });
    });
  });

  given('[case3] a dao that imports a dobj no search path declares', () => {
    when('[t0] the import is hydrated', () => {
      const error = getError(() =>
        asCodeWithDomainObjectImportsHydrated({
          code: "import { Absent } from '$PATH_TO_DOMAIN_OBJECT';",
          fromFilePath: FROM_FILE,
          sourcePathByName: SOURCE_PATH_BY_NAME,
        }),
      );

      then('it throws a ConstraintError that names the fix', () => {
        expect(error).toBeInstanceOf(ConstraintError);
        expect(error.message).toContain("domain object 'Absent'");
        expect(error.message).toContain('fix:');
        expect(error.message).toContain('for.objects.search');
        expect(error.message).toMatchSnapshot();
      });
    });
  });

  given(
    '[case4] a dao whose placeholder import has a shape the pattern misses',
    () => {
      // .why = a definer that drifts to `import type { X }` would ship an import that never resolves
      when('[t0] the import is hydrated', () => {
        const error = getError(() =>
          asCodeWithDomainObjectImportsHydrated({
            code: "import type { Locomotive } from '$PATH_TO_DOMAIN_OBJECT';",
            fromFilePath: FROM_FILE,
            sourcePathByName: SOURCE_PATH_BY_NAME,
          }),
        );

        then('it throws, since the placeholder would survive', () => {
          expect(error).toBeInstanceOf(MalfunctionError);
          expect(error.message).toContain('placeholder');
          expect(error.message).toMatchSnapshot();
        });
      });
    },
  );
});
