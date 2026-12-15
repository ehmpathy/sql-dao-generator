import { given, then, when } from 'test-fns';

import { DomainObjectsBarrelMech } from '@/src/domain.objects/constants';

import { asDomainObjectsBarrelNotice } from './asDomainObjectsBarrelNotice';

describe('asDomainObjectsBarrelNotice', () => {
  given('a detected barrel', () => {
    when('the notice is built', () => {
      then('it names the tag and the path', () => {
        const notice = asDomainObjectsBarrelNotice({
          mech: DomainObjectsBarrelMech.IMPLICIT,
          path: 'src/domain.objects',
        });
        expect(notice).toContain('[IMPLICIT]');
        expect(notice).toContain('src/domain.objects');
        expect(notice).toContain('the domain objects barrel');
      });
    });
  });

  given('a configured barrel', () => {
    when('the notice is built', () => {
      then('it names the tag and the path', () => {
        const notice = asDomainObjectsBarrelNotice({
          mech: DomainObjectsBarrelMech.EXPLICIT,
          path: 'src/entities',
        });
        expect(notice).toContain('[EXPLICIT]');
        expect(notice).toContain('src/entities');
      });
    });
  });
});
