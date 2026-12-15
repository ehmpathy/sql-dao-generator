import {
  DomainObjectMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';
import { given, then, when } from 'test-fns';

import { asExternalDomainObjectReportLine } from './asExternalDomainObjectReportLine';

describe('asExternalDomainObjectReportLine', () => {
  given('an entity another team owns', () => {
    const domainObject = new DomainObjectMetadata({
      name: 'Instructor',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
      },
      decorations: {
        origin: 'surfschool/svc-instructor',
        alias: null,
        primary: ['uuid'],
        unique: null,
        updatable: null,
      },
    });

    when('the report line is cast', () => {
      then(
        'it names the object and its owner, and says no table, no dao',
        () => {
          const line = asExternalDomainObjectReportLine({ domainObject });
          expect(line).toContain(
            '[EXTERNAL] Instructor, owned by surfschool/svc-instructor; no table, no dao',
          );

          // strip the color escapes, so the snapshot reads clean in a pr, like every acceptance snapshot here
          // biome-ignore lint/suspicious/noControlCharactersInRegex: an ansi escape IS a control char
          const linePlain = line.replace(/\u001B\[[0-9;]*m/g, '');
          expect(linePlain).toMatchSnapshot();
        },
      );
    });
  });
});
