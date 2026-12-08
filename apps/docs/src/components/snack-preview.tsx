import { type RefObject, useEffect, useId, useRef, useState } from 'react';
import type { ItemData, SnackData } from '@/lib/registry';
import { CodeBlock } from './code-block';
import { H2, Stack } from './prose';

const isDark = () => document.documentElement.classList.contains('dark');

function useDark() {
  const [dark, setDark] = useState(isDark);
  useEffect(() => {
    const obs = new MutationObserver(() => setDark(isDark()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);
  return dark;
}

const SNACK_ORIGIN = 'https://snack.expo.dev';

// Saved anonymous snacks get deleted by Expo, so the code is handed to the embed the way
// Snack's embed.js does it: the frame waits for data and announces itself with expoFrameLoaded.
function useSnackData(frame: RefObject<HTMLIFrameElement | null>, iframeId: string, snack: SnackData) {
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const target = frame.current?.contentWindow;
      if (!target || e.origin !== SNACK_ORIGIN || e.source !== target) return;
      if (!Array.isArray(e.data) || e.data[0] !== 'expoFrameLoaded' || e.data[1]?.iframeId !== iframeId) return;
      target.postMessage(
        ['expoDataEvent', { iframeId, files: JSON.stringify(snack.files), dependencies: snack.dependencies }],
        SNACK_ORIGIN,
      );
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frame, iframeId, snack]);
}

export function SnackPreview({
  name,
  snack,
  example,
}: {
  name: string;
  snack: SnackData;
  example: NonNullable<ItemData['example']>;
}) {
  const dark = useDark();
  const mode = dark ? 'dark' : 'light';
  const frame = useRef<HTMLIFrameElement>(null);
  const iframeId = useId().replace(/[^a-zA-Z0-9]/g, '');
  useSnackData(frame, iframeId, snack);
  const params = new URLSearchParams({
    iframeId,
    waitForData: 'true',
    platform: 'web',
    preview: 'true',
    sdkVersion: snack.sdkVersion,
    name: `marcn ${name}`,
    theme: mode,
    deviceAppearance: mode,
  });
  const src = `${SNACK_ORIGIN}/embedded?${params}`;
  return (
    <>
      <H2>Preview</H2>
      <Stack>
        <div className="overflow-hidden rounded-lg border">
          <iframe
            key={mode}
            ref={frame}
            src={src}
            title="Expo Snack preview"
            loading="lazy"
            className="block h-[480px] w-full"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Runs on Expo Snack. Choose "My Device" in the preview to scan a QR code and open it in
          Expo Go.
        </p>
        <CodeBlock code={example.code} html={example.html} title="Example.tsx" />
      </Stack>
    </>
  );
}
