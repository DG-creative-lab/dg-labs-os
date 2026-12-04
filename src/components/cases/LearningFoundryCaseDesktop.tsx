import type { ActiveProfileRuntime } from '../../profiles';
import HomeDesktop from '../global/HomeDesktop';
import LearningFoundryCase, { type LearningFoundryCaseProps } from './LearningFoundryCase';

export default function LearningFoundryCaseDesktop({
  profile,
  backHref,
  children,
}: LearningFoundryCaseProps & { profile: ActiveProfileRuntime }) {
  return (
    <HomeDesktop
      profile={profile}
      page={{
        title: 'Dessi’s Work',
        address: 'dg-os.com / @dessi / learning-foundry',
        backHref,
        backLabel: 'Back to Selected work',
      }}
    >
      <LearningFoundryCase backHref={backHref} embedded>
        {children}
      </LearningFoundryCase>
    </HomeDesktop>
  );
}
