import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { AppSheet } from '@/components/app-sheet';
import { PercentSlider } from '@/components/percent-slider';
import { getPalette } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import type { AiTone, ThemeMode } from '@/services/interfaces/types';
import { createAkunStyles } from '@/style/akun.style';
import { createSheetStyles } from '@/style/sheet.style';

const AI_TONE_OPTIONS: { value: AiTone; title: string; desc: string; example: string }[] = [
  {
    value: 'strict',
    title: 'Strict',
    desc: 'Tegas berbasis angka. Menolak belanja yang bikin defisit.',
    example: '"Jangan dulu. Makan tinggal Rp40.000."',
  },
  {
    value: 'adaptive',
    title: 'Adaptive',
    desc: 'Santai saat aman, makin tegas saat kantong menipis.',
    example: '"Masih aman, tapi sisakan buat besok ya."',
  },
  {
    value: 'concise',
    title: 'Ringkas',
    desc: 'Hanya angka sisa dan status aman atau defisit.',
    example: '"Makan: Rp1.200.000 · Aman."',
  },
];

const THEME_OPTIONS: { value: ThemeMode; title: string; desc: string }[] = [
  { value: 'light', title: 'Terang', desc: 'Tampilan putih bersih dengan aksen biru langit.' },
  { value: 'dark', title: 'Gelap', desc: 'Nyaman untuk penggunaan malam dan hemat daya OLED.' },
  { value: 'system', title: 'Sistem', desc: 'Mengikuti pengaturan tampilan perangkat Android.' },
];

export default function AkunScreen() {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createAkunStyles(c), [c]);
  const sheetStyles = useMemo(() => createSheetStyles(c), [c]);
  const { user, logout } = useAuth();
  const { settings, setAiTone, setThemeMode, setWarnPct, toggleHideBalance } = useJagaSaku();

  const [toneOpen, setToneOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [warnOpen, setWarnOpen] = useState(false);

  const displayName = user?.name ?? 'Pengguna';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'J';
  const currentToneLabel =
    AI_TONE_OPTIONS.find((o) => o.value === settings.aiTone)?.title ?? 'Strict';
  const currentThemeLabel =
    THEME_OPTIONS.find((o) => o.value === settings.themeMode)?.title ?? 'Terang';

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Akun</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit profil"
          onPress={() => router.navigate('/edit-profile')}
          style={({ pressed }) => [styles.profileRow, pressed && styles.rowPressed]}>
          <View style={styles.avatar}>
            {user?.avatarUri ? (
              <Image source={{ uri: user.avatarUri }} style={styles.avatarImage} contentFit="cover" />
            ) : (
              <Text style={styles.avatarText}>{initial}</Text>
            )}
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileEmail}>{user?.email ?? 'Akun lokal'}</Text>
          </View>
          <Text style={styles.editHint}>Edit</Text>
        </Pressable>

        <View style={styles.sectionDivider} />

        <Pressable
          accessibilityRole="button"
          onPress={() => setToneOpen(true)}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
          <View style={styles.rowLeft}>
            <AppIcon android="auto_awesome" ios="sparkles" size={21} color={c.brand} />
            <Text style={styles.rowLabel}>Gaya Bahasa AI</Text>
          </View>
          <Text style={styles.rowValue}>{currentToneLabel}</Text>
        </Pressable>

        <View style={styles.rowDivider} />

        <Pressable
          accessibilityRole="button"
          onPress={() => setWarnOpen(true)}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
          <View style={styles.rowLeft}>
            <AppIcon android="warning" ios="exclamationmark.triangle" size={21} color={c.textSecondary} />
            <Text style={styles.rowLabel}>Ambang Peringatan</Text>
          </View>
          <Text style={styles.rowValue}>{settings.warnPct}%</Text>
        </Pressable>

        <View style={styles.rowDivider} />

        <Pressable
          accessibilityRole="button"
          onPress={() => setThemeOpen(true)}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
          <View style={styles.rowLeft}>
            <AppIcon
              android={settings.themeMode === 'dark' ? 'dark_mode' : settings.themeMode === 'system' ? 'brightness_auto' : 'light_mode'}
              ios={settings.themeMode === 'dark' ? 'moon' : settings.themeMode === 'system' ? 'circle.lefthalf.filled' : 'sun.max'}
              size={21}
              color={c.textSecondary}
            />
            <Text style={styles.rowLabel}>Tampilan</Text>
          </View>
          <Text style={styles.rowValue}>{currentThemeLabel}</Text>
        </Pressable>

        <View style={styles.rowDivider} />

        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <AppIcon
              android={settings.hideBalance ? 'visibility_off' : 'visibility'}
              ios={settings.hideBalance ? 'eye.slash' : 'eye'}
              size={21}
              color={c.textSecondary}
            />
            <Text style={styles.rowLabel}>Sembunyikan Saldo</Text>
          </View>
          <Switch
            value={settings.hideBalance}
            onValueChange={toggleHideBalance}
            trackColor={{ false: c.hairline, true: c.brand }}
          />
        </View>

        <View style={styles.sectionDivider} />

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            logout();
            router.replace('/(auth)/login');
          }}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
          <View style={styles.rowLeft}>
            <AppIcon android="logout" ios="rectangle.portrait.and.arrow.right" size={21} color={c.critical} />
            <Text style={[styles.rowLabel, styles.rowLabelDanger]}>Keluar</Text>
          </View>
        </Pressable>

        <Text style={styles.footer}>JagaSaku v1.0</Text>
      </ScrollView>

      <AppSheet isPresented={toneOpen} onDismiss={() => setToneOpen(false)}>
        <View style={sheetStyles.container}>
          <Text style={sheetStyles.title}>Gaya Bahasa AI</Text>
          <View style={{ gap: 10 }}>
            {AI_TONE_OPTIONS.map((opt) => {
              const selected = settings.aiTone === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setAiTone(opt.value);
                    setToneOpen(false);
                  }}
                  style={[sheetStyles.optionRow, selected && sheetStyles.optionRowSelected]}>
                  <View style={sheetStyles.optionBody}>
                    <Text style={sheetStyles.optionTitle}>{opt.title}</Text>
                    <Text style={sheetStyles.optionSub}>{opt.desc}</Text>
                    <Text style={sheetStyles.optionExample}>{opt.example}</Text>
                  </View>
                  <View style={[sheetStyles.radioOuter, selected && sheetStyles.radioOuterSelected, { marginTop: 2 }]}>
                    {selected ? <View style={sheetStyles.radioInner} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </AppSheet>

      <AppSheet isPresented={themeOpen} onDismiss={() => setThemeOpen(false)}>
        <View style={sheetStyles.container}>
          <Text style={sheetStyles.title}>Mode Tampilan</Text>
          <View style={{ gap: 10 }}>
            {THEME_OPTIONS.map((opt) => {
              const selected = settings.themeMode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setThemeMode(opt.value);
                    setThemeOpen(false);
                  }}
                  style={[sheetStyles.optionRow, selected && sheetStyles.optionRowSelected]}>
                  <View style={sheetStyles.optionBody}>
                    <Text style={sheetStyles.optionTitle}>{opt.title}</Text>
                    <Text style={sheetStyles.optionSub}>{opt.desc}</Text>
                  </View>
                  <View style={[sheetStyles.radioOuter, selected && sheetStyles.radioOuterSelected, { marginTop: 2 }]}>
                    {selected ? <View style={sheetStyles.radioInner} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </AppSheet>

      <AppSheet isPresented={warnOpen} onDismiss={() => setWarnOpen(false)}>
        <View style={sheetStyles.container}>
          <View style={{ gap: 4 }}>
            <Text style={sheetStyles.title}>Ambang Peringatan</Text>
            <Text style={sheetStyles.subtitle}>
              Geser untuk mengatur kapan kantong menampilkan status Waspada.
            </Text>
          </View>

          <View style={{ alignItems: 'center', gap: 2, paddingVertical: 8 }}>
            <Text
              style={{
                fontSize: 40,
                fontWeight: '700',
                color: c.text,
                fontVariant: ['tabular-nums'],
              }}>
              {settings.warnPct}%
            </Text>
            <Text style={sheetStyles.subtitle}>
              {settings.warnPct < 75
                ? 'Peringatan sangat awal'
                : settings.warnPct < 85
                  ? 'Seimbang untuk harian'
                  : 'Muncul saat kantong hampir habis'}
            </Text>
          </View>

          <View style={{ gap: 6 }}>
            <PercentSlider
              value={settings.warnPct}
              min={50}
              max={95}
              step={1}
              onChange={setWarnPct}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={sheetStyles.optionSub}>50%</Text>
              <Text style={sheetStyles.optionSub}>95%</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => setWarnOpen(false)}
            style={({ pressed }) => [sheetStyles.inkBtn, pressed && { opacity: 0.85 }]}>
            <Text style={sheetStyles.primaryBtnText}>Simpan {settings.warnPct}%</Text>
          </Pressable>
        </View>
      </AppSheet>
    </SafeAreaView>
  );
}
