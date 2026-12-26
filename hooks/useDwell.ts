import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useIsFocused } from 'expo-router';

// how long a screen is read before it counts as more than a look
const DWELL_MS = 20_000;

// calls onDwell once the screen has been shown DWELL_MS while enabled. only the time the app is in front counts: in
// the background the clock stops and picks up where it was. leaving the screen starts it over
export function useDwell(enabled: boolean, onDwell: () => void) {
  const isFocused = useIsFocused();
  const watching = enabled && isFocused;

  useEffect(() => {
    if (!watching) return;
    let left = DWELL_MS;
    let startedAt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      startedAt = Date.now();
      timer = setTimeout(onDwell, left);
    };
    const stop = () => {
      clearTimeout(timer);
      timer = undefined;
      left = Math.max(0, left - (Date.now() - startedAt));
    };
    if (AppState.currentState === 'active') start();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        if (timer !== undefined) stop();
      } else if (timer === undefined) {
        start();
      }
    });
    return () => {
      subscription.remove();
      clearTimeout(timer);
    };
  }, [watching, onDwell]);
}
