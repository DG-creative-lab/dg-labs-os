import { useEffect, useState, type ReactNode } from 'react';
import { dispatchHomeBrowserState, onHomeBrowserToggle } from '../../services/homeBrowserEvents';
import type { ActiveProfileRuntime } from '../../profiles';
import CreativeBrowserWindow, { type BrowserPage } from './CreativeBrowserWindow';

type HomeDesktopProps = {
  profile: ActiveProfileRuntime;
  profiles?: readonly ActiveProfileRuntime[];
  surface?: 'platform' | 'profile';
  page?: BrowserPage;
  children?: ReactNode;
};

export default function HomeDesktop({
  profile,
  profiles = [profile],
  surface = 'profile',
  page,
  children,
}: HomeDesktopProps) {
  const [isBrowserOpen, setIsBrowserOpen] = useState(true);

  useEffect(() => {
    const unsubscribe = onHomeBrowserToggle(window, () => {
      setIsBrowserOpen((current) => !current);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    dispatchHomeBrowserState(window, isBrowserOpen);
  }, [isBrowserOpen]);

  return isBrowserOpen ? (
    <CreativeBrowserWindow
      profile={profile}
      profiles={profiles}
      surface={surface}
      page={page}
      onClose={() => setIsBrowserOpen(false)}
    >
      {children}
    </CreativeBrowserWindow>
  ) : null;
}
