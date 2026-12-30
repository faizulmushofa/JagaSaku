import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { ManualEntrySheet } from '@/components/manual-entry-sheet';
import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { createScanStyles } from '@/style/scan.style';

export default function ScanScreen() {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createScanStyles(c), [c]);

  const [flashOn, setFlashOn] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scan Struk</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={flashOn ? 'Matikan lampu kilat' : 'Nyalakan lampu kilat'}
          accessibilityState={{ selected: flashOn }}
          onPress={() => setFlashOn((prev) => !prev)}
          style={({ pressed }) => [
            styles.iconCircle,
            flashOn && { backgroundColor: c.brandTint },
            pressed && { opacity: 0.75 },
          ]}>
          <AppIcon
            android="flash_on"
            ios="bolt"
            size={20}
            color={flashOn ? c.brand : c.text}
          />
        </Pressable>
      </View>

      <View style={styles.vfWrap}>
        <View style={styles.viewfinder}>
          <View style={styles.pillOverlay}>
            <Text style={styles.pillOverlayText}>Arahkan ke struk atau bukti QRIS</Text>
          </View>

          <View style={styles.frameGuide}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
            <View style={styles.scanLine} />
          </View>

          <View style={styles.pillOverlay}>
            <Text style={styles.noteText}>
              Hasil scan selalu jadi draf konfirmasi dulu.
            </Text>
          </View>
        </View>
      </View>

      {notice ? (
        <View style={styles.noticeBanner}>
          <Text style={styles.noticeText}>{notice}</Text>
        </View>
      ) : null}

      <View style={styles.controlsRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setNotice('Impor galeri OCR diaktifkan pada tahap P1. Gunakan Manual untuk mencatat sekarang.')
          }
          style={({ pressed }) => [styles.actionGroup, pressed && { opacity: 0.7 }]}>
          <View style={styles.actionCircle}>
            <AppIcon android="photo_library" ios="photo" size={20} color={c.text} />
          </View>
          <Text style={styles.actionLabel}>Galeri</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ambil foto struk"
          onPress={() =>
            setNotice('Modul kamera OCR (ML Kit / Vision API) diaktifkan pada tahap P1.')
          }
          style={({ pressed }) => [styles.shutterOuter, pressed && { opacity: 0.78 }]}>
          <View style={styles.shutterInner} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setManualOpen(true)}
          style={({ pressed }) => [styles.actionGroup, pressed && { opacity: 0.7 }]}>
          <View style={styles.actionCircle}>
            <AppIcon android="edit" ios="pencil" size={20} color={c.text} />
          </View>
          <Text style={styles.actionLabel}>Manual</Text>
        </Pressable>
      </View>

      <ManualEntrySheet isPresented={manualOpen} onDismiss={() => setManualOpen(false)} />
    </SafeAreaView>
  );
}
