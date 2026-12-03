import type { ReactNode } from 'react';
import type { ActiveProfileRuntime } from '../../profiles';
import HomeDesktop from '../global/HomeDesktop';
import OneSuiteCase from './OneSuiteCase';
import { dessiSelectedWork } from '../../data/portfolioCases';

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
        backHref: dessiSelectedWork.path,
        backLabel: 'Back to Selected work',
      }}
    >
      <OneSuiteCase embedded>{children}</OneSuiteCase>
    </HomeDesktop>
  );
}
