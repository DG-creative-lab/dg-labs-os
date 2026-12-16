import { useState, useRef, useEffect, useId, useLayoutEffect } from 'react';
import type { DesktopFocusedAppId } from '../../services/desktopAppRegistry';
import { dispatchDesktopAppFocus, onDockBoundsChange } from '../../services/desktopEvents';

// Global z-index counter
let globalZIndex = 10;

// Minimum window dimensions
const MIN_WIDTH = 400;
const MIN_HEIGHT = 300;
const TOP_INSET = 56;
const SIDE_INSET = 8;
// Match DesktopDock's minimum measured inset so hydration does not resize the frame.
const DEFAULT_BOTTOM_INSET = 96;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

type ViewportFit = {
  widthRatio: number;
  heightRatio: number;
};

type ViewportDimensions = {
  width: number;
  height: number;
  bottomInset: number;
};

export const getViewportFitBounds = (viewport: ViewportDimensions, viewportFit: ViewportFit) => {
  const maxWidth = Math.max(MIN_WIDTH, viewport.width - SIDE_INSET * 2);
  const maxHeight = Math.max(MIN_HEIGHT, viewport.height - TOP_INSET - viewport.bottomInset);
  const width = clamp(
    Math.round(maxWidth * clamp(viewportFit.widthRatio, 0.1, 1)),
    MIN_WIDTH,
    maxWidth
  );
  const height = clamp(
    Math.round(maxHeight * clamp(viewportFit.heightRatio, 0.1, 1)),
    MIN_HEIGHT,
    maxHeight
  );

  return {
    size: { width, height },
    position: {
      x: clamp(
        Math.round((viewport.width - width) / 2),
        SIDE_INSET,
        Math.max(SIDE_INSET, viewport.width - width - SIDE_INSET)
      ),
      y: clamp(
        Math.round((viewport.height - TOP_INSET - viewport.bottomInset - height) / 2) + TOP_INSET,
        TOP_INSET,
        Math.max(TOP_INSET, viewport.height - viewport.bottomInset - height)
      ),
    },
  };
};

const getBottomInset = () => {
  if (typeof window === 'undefined') return DEFAULT_BOTTOM_INSET;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--dg-dock-safe-bottom')
    .trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_BOTTOM_INSET;
};

export const getWindowBounds = (
  initialPosition: { x: number; y: number },
  initialSize: { width: number; height: number },
  centerOnMount: boolean
) => {
  if (typeof window === 'undefined') {
    return { position: initialPosition, size: initialSize };
  }

  const bottomInset = getBottomInset();
  const maxWidth = Math.max(MIN_WIDTH, window.innerWidth - SIDE_INSET * 2);
  const maxHeight = Math.max(MIN_HEIGHT, window.innerHeight - TOP_INSET - bottomInset);
  const width = clamp(initialSize.width, MIN_WIDTH, maxWidth);
  const height = clamp(initialSize.height, MIN_HEIGHT, maxHeight);

  if (!centerOnMount || window.innerWidth < 768) {
    const maxX = Math.max(SIDE_INSET, window.innerWidth - width - SIDE_INSET);
    const maxY = Math.max(TOP_INSET, window.innerHeight - bottomInset - height);
    return {
      size: { width, height },
      position: {
        x: clamp(initialPosition.x, SIDE_INSET, maxX),
        y: clamp(initialPosition.y, TOP_INSET, maxY),
      },
    };
  }

  return {
    size: { width, height },
    position: {
      x: clamp(
        Math.round((window.innerWidth - width) / 2),
        SIDE_INSET,
        Math.max(SIDE_INSET, window.innerWidth - width - SIDE_INSET)
      ),
      y: clamp(
        Math.round((window.innerHeight - TOP_INSET - bottomInset - height) / 2) + TOP_INSET,
        TOP_INSET,
        Math.max(TOP_INSET, window.innerHeight - bottomInset - height)
      ),
    },
  };
};

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface DraggableWindowProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  appId?: DesktopFocusedAppId;
  initialPosition?: { x: number; y: number };
  initialSize?: { width: number; height: number };
  className?: string;
  showTitle?: boolean;
  hideHeader?: boolean;
  centerOnMount?: boolean;
  isFocused?: boolean;
  viewportFit?: ViewportFit;
  ssrViewportFit?: boolean;
}

export default function DraggableWindow({
  title,
  onClose,
  children,
  appId,
  initialPosition = { x: 0, y: 0 },
  initialSize = { width: 400, height: 300 },
  className = '',
  showTitle = true,
  hideHeader = false,
  centerOnMount = false,
  isFocused = true,
  viewportFit,
  ssrViewportFit = false,
}: DraggableWindowProps) {
  const titleId = useId();
  const terminal = appId === 'terminal';
  // Keep the server and first client render identical. Viewport-aware centring is
  // applied in the layout effect below, before the browser paints.
  const [position, setPosition] = useState(initialPosition);
  const [size, setSize] = useState(initialSize);
  const [hasResolvedInitialBounds, setHasResolvedInitialBounds] = useState(!centerOnMount);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<
    'bottom' | 'right' | 'bottom-right' | 'left' | 'bottom-left' | null
  >(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [zIndex, setZIndex] = useState(globalZIndex);
  const [isMobile, setIsMobile] = useState(false);
  const hasAppliedInitialCenterRef = useRef(false);
  const windowRef = useRef<HTMLDivElement>(null);
  const initialX = initialPosition.x;
  const initialY = initialPosition.y;
  const initialWidth = initialSize.width;
  const initialHeight = initialSize.height;
  const viewportWidthRatio = viewportFit?.widthRatio;
  const viewportHeightRatio = viewportFit?.heightRatio;
  // Browser content must be visible before its React bundle arrives. CSS fits
  // the initial frame; the existing layout effect then takes over its geometry.
  const initialViewportFit =
    !hasResolvedInitialBounds && ssrViewportFit && centerOnMount && viewportFit;
  const initialFitStyle = initialViewportFit
    ? ({
        '--dg-initial-window-width': `clamp(${MIN_WIDTH}px, calc((100dvw - ${SIDE_INSET * 2}px) * ${clamp(initialViewportFit.widthRatio, 0.1, 1)}), calc(100dvw - ${SIDE_INSET * 2}px))`,
        '--dg-initial-window-height': `max(${MIN_HEIGHT}px, calc((100dvh - ${TOP_INSET}px - var(--dg-dock-safe-bottom, ${DEFAULT_BOTTOM_INSET}px)) * ${clamp(initialViewportFit.heightRatio, 0.1, 1)}))`,
      } as React.CSSProperties)
    : undefined;

  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    if (!centerOnMount || hasAppliedInitialCenterRef.current) {
      setHasResolvedInitialBounds(true);
      return;
    }
    if (window.innerWidth < 768) {
      setIsMobile(true);
      setHasResolvedInitialBounds(true);
      return;
    }
    const bounds = viewportFit
      ? getViewportFitBounds(
          {
            width: window.innerWidth,
            height: window.innerHeight,
            bottomInset: getBottomInset(),
          },
          viewportFit
        )
      : getWindowBounds(initialPosition, initialSize, true);
    setSize(bounds.size);
    setPosition(bounds.position);
    hasAppliedInitialCenterRef.current = true;
    setHasResolvedInitialBounds(true);
  }, [
    centerOnMount,
    initialHeight,
    initialWidth,
    initialX,
    initialY,
    viewportHeightRatio,
    viewportWidthRatio,
  ]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    hasAppliedInitialCenterRef.current = false;
  }, [isMobile]);

  // Keep existing windows visible if viewport size changes.
  useEffect(() => {
    if (isMobile) return;

    if (viewportFit) {
      const fitToViewport = () => {
        const bounds = getViewportFitBounds(
          {
            width: window.innerWidth,
            height: window.innerHeight,
            bottomInset: getBottomInset(),
          },
          viewportFit
        );
        setSize(bounds.size);
        setPosition(bounds.position);
      };
      window.addEventListener('resize', fitToViewport);
      const unsubscribeDockBounds = onDockBoundsChange(window, fitToViewport);
      fitToViewport();
      return () => {
        window.removeEventListener('resize', fitToViewport);
        unsubscribeDockBounds();
      };
    }

    const clampInViewport = () => {
      const bottomInset = getBottomInset();
      setSize((prev) => {
        const maxWidth = Math.max(MIN_WIDTH, window.innerWidth - SIDE_INSET * 2);
        const maxHeight = Math.max(MIN_HEIGHT, window.innerHeight - TOP_INSET - bottomInset);
        const width = clamp(prev.width, MIN_WIDTH, maxWidth);
        const height = clamp(prev.height, MIN_HEIGHT, maxHeight);
        return width === prev.width && height === prev.height ? prev : { width, height };
      });
      setPosition((prev) => {
        const maxX = Math.max(SIDE_INSET, window.innerWidth - size.width - SIDE_INSET);
        const maxY = Math.max(TOP_INSET, window.innerHeight - bottomInset - size.height);
        const x = clamp(prev.x, SIDE_INSET, maxX);
        const y = clamp(prev.y, TOP_INSET, maxY);
        return x === prev.x && y === prev.y ? prev : { x, y };
      });
    };
    window.addEventListener('resize', clampInViewport);
    clampInViewport();
    return () => window.removeEventListener('resize', clampInViewport);
  }, [isMobile, size.width, size.height, viewportHeightRatio, viewportWidthRatio]);

  const bringToFront = () => {
    globalZIndex += 1;
    setZIndex(globalZIndex);
    if (appId && typeof window !== 'undefined') {
      dispatchDesktopAppFocus(window, appId);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isMobile) return;

    if (e.target instanceof HTMLElement) {
      bringToFront();

      if (e.target.closest('.window-header')) {
        // Keep header controls (close/minimize etc.) clickable; only drag from empty header space.
        if (e.target.closest('button, a, input, textarea, select, [role="button"]')) {
          return;
        }
        setIsDragging(true);
        const rect = windowRef.current?.getBoundingClientRect();
        if (rect) {
          setDragOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }
        e.preventDefault();
      } else if (e.target.closest('.resize-handle')) {
        setIsResizing(true);
        setResizeDirection(
          e.target.getAttribute('data-direction') as
            | 'bottom'
            | 'right'
            | 'bottom-right'
            | 'left'
            | 'bottom-left'
        );
        e.preventDefault();
      }
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isMobile) return;

    if (isDragging) {
      const bottomInset = getBottomInset();
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;

      const windowWidth = windowRef.current?.offsetWidth || 0;
      const windowHeight = windowRef.current?.offsetHeight || 0;

      const maxX = Math.max(SIDE_INSET, window.innerWidth - windowWidth - SIDE_INSET);
      const maxY = Math.max(TOP_INSET, window.innerHeight - bottomInset - windowHeight);

      setPosition({
        x: clamp(newX, SIDE_INSET, maxX),
        y: clamp(newY, TOP_INSET, maxY),
      });
    } else if (isResizing) {
      const bottomInset = getBottomInset();
      const rect = windowRef.current?.getBoundingClientRect();
      if (rect) {
        const newSize = { ...size };
        const newPosition = { ...position };
        const maxWidth = Math.max(MIN_WIDTH, window.innerWidth - newPosition.x - SIDE_INSET);
        const maxHeight = Math.max(MIN_HEIGHT, window.innerHeight - bottomInset - newPosition.y);

        if (resizeDirection?.includes('right')) {
          newSize.width = clamp(e.clientX - rect.left, MIN_WIDTH, maxWidth);
        }

        if (resizeDirection?.includes('left')) {
          const boundedLeft = clamp(e.clientX, SIDE_INSET, rect.right - MIN_WIDTH);
          const newWidth = Math.max(MIN_WIDTH, rect.right - boundedLeft);
          newSize.width = newWidth;
          newPosition.x = clamp(rect.right - newWidth, SIDE_INSET, rect.right - MIN_WIDTH);
        }

        if (resizeDirection?.includes('bottom')) {
          newSize.height = clamp(e.clientY - rect.top, MIN_HEIGHT, maxHeight);
        }

        if (resizeDirection?.includes('bottom-left')) {
          const boundedLeft = clamp(e.clientX, SIDE_INSET, rect.right - MIN_WIDTH);
          const newWidth = Math.max(MIN_WIDTH, rect.right - boundedLeft);
          newSize.width = newWidth;
          newPosition.x = clamp(rect.right - newWidth, SIDE_INSET, rect.right - MIN_WIDTH);
          newSize.height = clamp(e.clientY - rect.top, MIN_HEIGHT, maxHeight);
        }

        setSize(newSize);
        setPosition(newPosition);
      }
    }
  };

  const handleMouseUp = () => {
    if (isMobile) return;
    setIsDragging(false);
    setIsResizing(false);
    setResizeDirection(null);
  };

  useEffect(() => {
    bringToFront();
    if (isMobile) return;

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
    };
  }, [isDragging, isResizing, resizeDirection, dragOffset, isMobile]);

  return (
    <div
      ref={windowRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-desktop-surface="window"
      data-initial-viewport-fit={initialViewportFit ? '' : undefined}
      className={`${
        isMobile ? 'fixed inset-0 m-4 rounded-xl' : 'fixed rounded-xl'
      } overflow-hidden border p-0 ${
        isFocused
          ? 'border-white/12 bg-[#1d1d1f] shadow-[0_24px_60px_rgba(0,0,0,0.42)]'
          : 'border-white/8 bg-[#1a1a1c]/96 shadow-[0_16px_38px_rgba(0,0,0,0.28)]'
      } ${
        isDragging ? 'cursor-grabbing' : 'cursor-default'
      } outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 ${className}`}
      style={{
        ...(initialViewportFit
          ? initialFitStyle
          : isMobile
            ? {}
            : {
                left: position.x,
                top: position.y,
                width: size.width,
                height: size.height,
              }),
        // Other windows retain the existing wait-for-position behavior.
        visibility: hasResolvedInitialBounds || initialViewportFit ? 'visible' : 'hidden',
        zIndex,
      }}
      onMouseDown={handleMouseDown}
    >
      {!hideHeader && (
        <div
          className={`window-header flex items-center space-x-2 px-4 rounded-t-xl sticky top-0 left-0 right-0 z-10 ${
            terminal
              ? 'h-8 bg-[#333436] text-gray-200'
              : isFocused
                ? 'h-6 bg-slate-800 text-gray-300'
                : 'h-6 bg-slate-900/90 text-gray-400'
          }`}
        >
          <button
            onClick={onClose}
            aria-label={`Close ${title}`}
            title="Close"
            className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 transition-colors outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0"
          />
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          {showTitle && (
            <span
              id={titleId}
              className={`text-sm flex-grow text-center font-semibold ${
                isFocused ? 'text-gray-300' : 'text-gray-400'
              }`}
            >
              {terminal && (
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block h-2.5 w-3.5 rounded-[2px] bg-sky-300 align-baseline before:block before:h-0.5 before:w-1.5 before:-translate-y-px before:rounded-t-sm before:bg-sky-300"
                />
              )}
              {title}
              {terminal && (
                <span aria-hidden="true" className="mr-14">
                  {' '}
                  — dg-os
                </span>
              )}
            </span>
          )}
        </div>
      )}
      <div className={terminal ? 'relative h-[calc(100%-2rem)]' : 'relative h-[calc(100%-1.5rem)]'}>
        {children}
        {!isMobile && (
          <>
            <div
              className="resize-handle absolute bottom-0 left-0 right-0 h-3 cursor-ns-resize z-20"
              data-direction="bottom"
            />
            <div
              className="resize-handle absolute right-0 top-0 bottom-0 w-3 cursor-ew-resize z-20"
              data-direction="right"
            />
            <div
              className="resize-handle absolute left-0 top-0 bottom-0 w-3 cursor-ew-resize z-20"
              data-direction="left"
            />
            <div
              className="resize-handle absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-20"
              data-direction="bottom-right"
            />
            <div
              className="resize-handle absolute bottom-0 left-0 w-4 h-4 cursor-nesw-resize z-20"
              data-direction="bottom-left"
            />
          </>
        )}
      </div>
    </div>
  );
}
