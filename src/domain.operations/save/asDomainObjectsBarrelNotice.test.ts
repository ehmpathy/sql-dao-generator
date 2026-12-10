import { given, then, when } from 'test-fns';

import { DomainObjectsBarrelVia } from '@/src/domain.objects/constants';

import { asDomainObjectsBarrelNotice } from './asDomainObjectsBarrelNotice';

describe('asDomainObjectsBarrelNotice', () => {
  given('a detected barrel', () => {
    when('the notice is built', () => {
      then('it names the tag and the path', () => {
        const notice = asDomainObjectsBarrelNotice({
          via: DomainObjectsBarrelVia.DETECTED,
          path: 'src/domain.objects',
        });
        expect(notice).toContain('[DETECTED]');
        expect(notice).toContain('src/domain.objects');
        expect(notice).toContain('the domain objects barrel');
      });
    });
  });

  given('a configured barrel', () => {
    when('the notice is built', () => {
      then('it names the tag and the path', () => {
        const notice = asDomainObjectsBarrelNotice({
          via: DomainObjectsBarrelVia.CONFIGURED,
          path: 'src/entities',
        });
        expect(notice).toContain('[CONFIGURED]');
        expect(notice).toContain('src/entities');
      });
    });
  });
});
