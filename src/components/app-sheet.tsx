import { BottomSheet, RNHostView } from '@expo/ui';
import type { ReactElement } from 'react';

import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/**
 * Shared native BottomSheet wrapper for Android (Jetpack Compose), iOS, and Web.
 * Uses RNHostView({ vertical: true }) so React Native Pressable/TextInput controls
 * receive touch events properly inside Compose ModalBottomSheet without a nested Host.
 */
export function AppSheet({
  isPresented,
  onDismiss,
  children,
}: {
  isPresented: boolean;
  onDismiss: () => void;
  children: ReactElement;
}) {
  const c = getPalette(useColorScheme());

  return (
    <BottomSheet
      isPresented={isPresented}
      onDismiss={onDismiss}
      showDragIndicator
      contentPadding={0}
      containerColor={c.surface}
      scrimColor={c.scrim}
      shouldDismissOnBackPress
      shouldDismissOnClickOutside>
      <RNHostView matchContents={{ vertical: true }}>{children}</RNHostView>
    </BottomSheet>
  );
}
