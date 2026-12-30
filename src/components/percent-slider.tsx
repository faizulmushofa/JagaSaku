import { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';

import { getPalette, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const THUMB_SIZE = 24;
const TRACK_HEIGHT = 6;

/**
 * Interactive horizontal percentage slider supporting both drag and tap-to-jump.
 * Pure React Native so it renders and responds smoothly inside AppSheet/RNHostView
 * on Android, iOS, and Web without nested Compose Host issues.
 */
export function PercentSlider({
  value,
  min = 50,
  max = 95,
  step = 1,
  onChange,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (next: number) => void;
}) {
  const c = getPalette(useColorScheme());
  const [trackWidth, setTrackWidth] = useState(260);
  const trackWidthRef = useRef(trackWidth);
  trackWidthRef.current = trackWidth;

  const valueFromX = (locationX: number) => {
    const w = Math.max(1, trackWidthRef.current);
    const ratio = Math.min(1, Math.max(0, locationX / w));
    const raw = min + ratio * (max - min);
    const stepped = Math.round((raw - min) / step) * step + min;
    return Math.min(max, Math.max(min, stepped));
  };

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        onChangeRef.current(valueFromX(e.nativeEvent.locationX));
      },
      onPanResponderMove: (e) => {
        onChangeRef.current(valueFromX(e.nativeEvent.locationX));
      },
    })
  ).current;

  const ratio = Math.min(1, Math.max(0, (value - min) / Math.max(1, max - min)));
  const thumbLeft = ratio * Math.max(0, trackWidth - THUMB_SIZE);

  return (
    <View
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0) setTrackWidth(w);
      }}
      accessibilityRole="adjustable"
      accessibilityValue={{ min, max, now: value, text: `${value}%` }}
      {...panResponder.panHandlers}
      style={{
        height: 44,
        width: '100%',
        justifyContent: 'center',
        position: 'relative',
      }}>
      <View
        pointerEvents="none"
        style={{
          height: TRACK_HEIGHT,
          width: '100%',
          borderRadius: Radius.pill,
          backgroundColor: c.subtle,
          overflow: 'hidden',
        }}>
        <View
          style={{
            height: '100%',
            width: `${Math.round(ratio * 100)}%`,
            borderRadius: Radius.pill,
            backgroundColor: value >= 90 ? c.criticalAccent : value >= 80 ? c.warningAccent : c.brand,
          }}
        />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: thumbLeft,
          width: THUMB_SIZE,
          height: THUMB_SIZE,
          borderRadius: THUMB_SIZE,
          backgroundColor: c.surface,
          borderWidth: 2.5,
          borderColor: value >= 90 ? c.criticalAccent : value >= 80 ? c.warningAccent : c.brand,
          boxShadow: '0 2px 6px rgba(13, 21, 38, 0.16)',
        }}
      />
    </View>
  );
}
