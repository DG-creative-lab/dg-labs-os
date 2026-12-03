import type { ReactNode } from 'react';
import type { ActiveProfileRuntime } from '../../profiles';
import HomeDesktop from '../global/HomeDesktop';
import OneSuiteCase from './OneSuiteCase';

export default function OneSuiteCaseDesktop({
  profile,
  children,
}: {
  profile: ActiveProfileRuntime;
  children?: ReactNode;
}) {
  return (
    <HomeDesktop
      profile={profile}
      page={{
        title: 'Dessi’s Work',
        address: 'dg-os.com / @dessi / onesuite-programmatic',
        backHref: '/@dessi/workbench',
      }}
    >
      <OneSuiteCase embedded>{children}</OneSuiteCase>
    </HomeDesktop>
  );
}
