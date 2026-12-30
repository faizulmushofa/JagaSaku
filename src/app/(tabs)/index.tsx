import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { AppSheet } from '@/components/app-sheet';
import { BrandMark } from '@/components/brand-mark';
import { DeficitSheet } from '@/components/deficit-sheet';
import { FormattedAiText } from '@/components/formatted-ai-text';
import { ManualEntrySheet } from '@/components/manual-entry-sheet';
import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import { createAiStyles } from '@/style/ai.style';
import { createSheetStyles } from '@/style/sheet.style';
import { formatRupiah } from '@/utils/format';

const STARTER_PROMPTS = [
  {
    text: 'Tadi beli kopi 25rb dan bensin 15rb',
    android: 'receipt_long',
    ios: 'doc.text',
  },
  {
    text: 'Sisa kantong makan berapa?',
    android: 'account_balance_wallet',
    ios: 'wallet.pass',
  },
  {
    text: 'Boleh beli sepatu 400rb?',
    android: 'help_outline',
    ios: 'questionmark.circle',
  },
] as const;

const TONE_LABELS = {
  strict: 'Strict',
  adaptive: 'Adaptive',
  concise: 'Ringkas',
} as const;

export default function AiScreen() {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createAiStyles(c), [c]);
  const sheetStyles = useMemo(() => createSheetStyles(c), [c]);
  const {
    pockets,
    messages,
    chatSessions,
    activeSessionId,
    summary,
    settings,
    isAiTyping,
    sendChatMessage,
    updateDraftPocket,
    clearChat,
    selectChatSession,
    removeChatSession,
    confirmMessageDrafts,
    discardMessageDrafts,
  } = useJagaSaku();

  const [draftText, setDraftText] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualMode, setManualMode] = useState<'expense' | 'income' | 'pocket_transfer'>('expense');
  const [deficitPocketId, setDeficitPocketId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState<{
    messageId: string;
    draftId: string;
    pocketId: string;
  } | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const canSend = draftText.trim().length > 0 && !isAiTyping;

  const handleSend = (overrideText?: string, attachmentUri?: string) => {
    const content = (overrideText ?? draftText).trim();
    if ((!content && !attachmentUri) || isAiTyping) return;
    sendChatMessage(content, attachmentUri);
    if (!overrideText) setDraftText('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 600);
  };

  const handlePickImage = async () => {
    setAttachOpen(false);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      handleSend('Analisis foto / struk ini', result.assets[0].uri);
    }
  };

  const openManual = (mode: 'expense' | 'income' | 'pocket_transfer' = 'expense') => {
    setManualMode(mode);
    setManualOpen(true);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Riwayat chat"
            onPress={() => setHistoryOpen(true)}
            style={({ pressed }) => [styles.newChatBtn, pressed && { opacity: 0.65 }]}>
            <AppIcon android="menu" ios="line.3.horizontal" size={22} color={c.text} />
          </Pressable>
          <View style={styles.headerCenter}>
            <View style={styles.headerBrandRow}>
              <BrandMark size={20} />
              <Text style={styles.headerTitle}>JagaSaku</Text>
            </View>
            <Text style={styles.headerSub}>
              {settings.hideBalance ? 'Siap pakai Rp••••••' : `Siap pakai ${formatRupiah(summary.spendableBalance)}`}
              {' · '}
              {TONE_LABELS[settings.aiTone]}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Chat baru"
            onPress={clearChat}
            style={({ pressed }) => [styles.newChatBtn, pressed && { opacity: 0.65 }]}>
            <AppIcon android="edit" ios="square.and.pencil" size={19} color={c.textSecondary} />
          </Pressable>
        </View>

        {summary.deficitPocket ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setDeficitPocketId(summary.deficitPocket!.id)}
            style={({ pressed }) => [styles.deficitBanner, pressed && { opacity: 0.85 }]}>
            <Text style={styles.deficitText}>
              {summary.deficitPocket.name} defisit {formatRupiah(summary.deficitPocket.balanceInt)}
            </Text>
            <Text style={styles.deficitAction}>Tutup</Text>
          </Pressable>
        ) : null}

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          {messages.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyHeader}>
                <View style={styles.emptyLogoHalo}>
                  <BrandMark size={38} />
                </View>
                <Text style={styles.emptyTitle}>Catat atau tanya apa saja</Text>
                <Text style={styles.emptySub}>
                  Tulis pengeluaran harianmu atau cek keamanan kantong sebelum belanja.
                </Text>
              </View>
              <View style={styles.starterList}>
                {STARTER_PROMPTS.map((item) => (
                  <Pressable
                    key={item.text}
                    accessibilityRole="button"
                    onPress={() => handleSend(item.text)}
                    style={({ pressed }) => [
                      styles.starterItem,
                      pressed && { opacity: 0.75 },
                    ]}>
                    <View style={styles.starterIconWrap}>
                      <AppIcon android={item.android} ios={item.ios} size={18} color={c.brand} />
                    </View>
                    <Text style={styles.starterText}>{item.text}</Text>
                    <AppIcon android="arrow_forward" ios="arrow.right" size={16} color={c.textMuted} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            messages.map((msg, msgIdx) => {
              const isLatestAssistant =
                msg.role === 'assistant' && msgIdx === messages.length - 1;
              if (msg.role === 'user') {
                return (
                  <View key={msg.id} style={styles.userBubbleRow}>
                    <View style={[styles.userBubble, msg.attachmentUri ? { gap: 8 } : null]}>
                      {msg.attachmentUri ? (
                        <Image
                          source={{ uri: msg.attachmentUri }}
                          style={{ width: 180, height: 140, borderRadius: 12 }}
                          contentFit="cover"
                        />
                      ) : null}
                      <Text selectable style={styles.userBubbleText}>
                        {msg.text}
                      </Text>
                    </View>
                  </View>
                );
              }

              return (
                <View key={msg.id} style={styles.botGroup}>
                  <View style={styles.botHeaderRow}>
                    <BrandMark size={18} />
                    <Text style={styles.botLabel}>JagaSaku</Text>
                  </View>
                  <FormattedAiText text={msg.text} style={styles.botText} />

                  {msg.drafts && msg.drafts.length > 0 ? (
                    <View style={styles.draftCard}>
                      <View style={styles.draftHeaderRow}>
                        <Text style={styles.draftHeaderLabel}>DRAFT TRANSAKSI</Text>
                        <View style={styles.draftCountPill}>
                          <Text style={styles.draftCountText}>{msg.drafts.length} item</Text>
                        </View>
                      </View>
                      {msg.drafts.map((d, idx) => {
                        const pocket = pockets.find((p) => p.id === d.pocketId);
                        const isIncome = d.type === 'income';
                        return (
                          <View key={d.id} style={{ gap: 10 }}>
                            {idx > 0 ? <View style={styles.hairline} /> : null}
                            <View style={styles.draftRow}>
                              <View
                                style={[
                                  styles.draftTypeIcon,
                                  { backgroundColor: isIncome ? c.successTint : c.criticalTint },
                                ]}>
                                <AppIcon
                                  android={isIncome ? 'arrow_upward' : 'arrow_downward'}
                                  ios={isIncome ? 'arrow.up' : 'arrow.down'}
                                  size={16}
                                  color={isIncome ? c.success : c.critical}
                                />
                              </View>
                              <View style={{ flex: 1, gap: 2 }}>
                                <Text style={styles.draftTitle}>{d.title}</Text>
                                {msg.saved ? (
                                  <Text style={styles.draftPocketMuted}>
                                    {pocket?.name ?? 'Utama'}
                                  </Text>
                                ) : (
                                  <Pressable
                                    accessibilityRole="button"
                                    onPress={() =>
                                      setEditingDraft({
                                        messageId: msg.id,
                                        draftId: d.id,
                                        pocketId: d.pocketId,
                                      })
                                    }
                                    style={({ pressed }) => [
                                      styles.draftPocketPill,
                                      pressed && { opacity: 0.7 },
                                    ]}>
                                    <Text style={styles.draftPocketLink}>
                                      {pocket?.name ?? 'Utama'} · Ubah
                                    </Text>
                                  </Pressable>
                                )}
                              </View>
                              <Text
                                style={[
                                  styles.draftAmount,
                                  isIncome ? styles.draftAmountIncome : styles.draftAmountExpense,
                                ]}>
                                {isIncome ? '+' : '-'}
                                {formatRupiah(d.amountInt)}
                              </Text>
                            </View>
                          </View>
                        );
                      })}

                      {msg.saved ? (
                        <View style={styles.savedRow}>
                          <AppIcon android="check_circle" ios="checkmark.circle.fill" size={14} color={c.success} />
                          <Text style={styles.savedNote}>Tersimpan</Text>
                        </View>
                      ) : (
                        <View style={styles.draftActions}>
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => discardMessageDrafts(msg.id)}
                            style={({ pressed }) => [styles.draftBtnGhost, pressed && { opacity: 0.7 }]}>
                            <Text style={styles.draftBtnGhostText}>Batal</Text>
                          </Pressable>
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => confirmMessageDrafts(msg.id)}
                            style={({ pressed }) => [styles.draftBtnPrimary, pressed && { opacity: 0.85 }]}>
                            <Text style={styles.draftBtnPrimaryText}>
                              {msg.drafts.length > 1 ? `Simpan (${msg.drafts.length})` : 'Simpan'}
                            </Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  ) : null}

                  {msg.impactNote ? (
                    <FormattedAiText text={msg.impactNote} style={styles.impactText} />
                  ) : null}

                  {isLatestAssistant && (!msg.drafts || msg.drafts.length === 0) ? (
                    <View style={styles.quickActionRow}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => openManual('expense')}
                        style={({ pressed }) => [styles.quickActionChip, pressed && { opacity: 0.7 }]}>
                        <AppIcon android="remove" ios="minus" size={14} color={c.critical} />
                        <Text style={styles.quickActionText}>Catat keluar</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => openManual('income')}
                        style={({ pressed }) => [styles.quickActionChip, pressed && { opacity: 0.7 }]}>
                        <AppIcon android="add" ios="plus" size={14} color={c.success} />
                        <Text style={styles.quickActionText}>Catat masuk</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => openManual('pocket_transfer')}
                        style={({ pressed }) => [styles.quickActionChip, pressed && { opacity: 0.7 }]}>
                        <AppIcon android="swap_horiz" ios="arrow.left.arrow.right" size={14} color={c.brand} />
                        <Text style={styles.quickActionText}>Pindah kantong</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              );
            })
          )}

          {isAiTyping ? (
            <View style={styles.typingRow}>
              <ActivityIndicator size="small" color={c.brand} />
              <Text style={styles.typingText}>Menghitung...</Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.composerWrap}>
          <View style={[styles.composerPill, inputFocused && styles.composerPillFocused]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tambah lampiran"
              onPress={() => setAttachOpen(true)}
              style={({ pressed }) => [styles.plusBtn, pressed && { opacity: 0.65 }]}>
              <AppIcon android="add" ios="plus" size={22} color={c.textSecondary} />
            </Pressable>

            <TextInput
              value={draftText}
              onChangeText={setDraftText}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onSubmitEditing={() => handleSend()}
              placeholder="Tanya atau catat transaksi..."
              placeholderTextColor={c.textMuted}
              returnKeyType="send"
              style={styles.inputField}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kirim pesan"
              accessibilityState={{ disabled: !canSend }}
              disabled={!canSend}
              onPress={() => handleSend()}
              style={({ pressed }) => [
                styles.sendBtn,
                !canSend && styles.sendBtnDisabled,
                pressed && canSend && { opacity: 0.85 },
              ]}>
              <AppIcon
                android="arrow_upward"
                ios="arrow.up"
                size={19}
                color={canSend ? c.textOnInk : c.textMuted}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* ChatGPT-style Attachment Sheet */}
      <AppSheet isPresented={attachOpen} onDismiss={() => setAttachOpen(false)}>
        <View style={sheetStyles.container}>
          <Text style={sheetStyles.title}>Tambah</Text>
          <View style={{ gap: 10 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setAttachOpen(false);
                router.navigate('/scan');
              }}
              style={({ pressed }) => [sheetStyles.optionRow, pressed && { backgroundColor: c.canvas }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <AppIcon android="photo_camera" ios="camera" size={21} color={c.brand} />
                <View style={sheetStyles.optionBody}>
                  <Text style={sheetStyles.optionTitle}>Scan Struk</Text>
                  <Text style={sheetStyles.optionSub}>Buka kamera untuk foto struk atau QRIS</Text>
                </View>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={handlePickImage}
              style={({ pressed }) => [sheetStyles.optionRow, pressed && { backgroundColor: c.canvas }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <AppIcon android="photo_library" ios="photo" size={21} color={c.textSecondary} />
                <View style={sheetStyles.optionBody}>
                  <Text style={sheetStyles.optionTitle}>Foto dari Galeri</Text>
                  <Text style={sheetStyles.optionSub}>Lampirkan foto bukti bayar atau catatan</Text>
                </View>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setAttachOpen(false);
                openManual('expense');
              }}
              style={({ pressed }) => [sheetStyles.optionRow, pressed && { backgroundColor: c.canvas }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <AppIcon android="receipt_long" ios="doc.text" size={21} color={c.textSecondary} />
                <View style={sheetStyles.optionBody}>
                  <Text style={sheetStyles.optionTitle}>Catat Manual</Text>
                  <Text style={sheetStyles.optionSub}>Isi nominal transaksi langsung</Text>
                </View>
              </View>
            </Pressable>
          </View>
        </View>
      </AppSheet>

      {/* ChatGPT-style Chat History Sheet */}
      <AppSheet isPresented={historyOpen} onDismiss={() => setHistoryOpen(false)}>
        <View style={sheetStyles.container}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={sheetStyles.title}>Riwayat Chat</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                clearChat();
                setHistoryOpen(false);
              }}
              style={({ pressed }) => pressed && { opacity: 0.7 }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: c.brandText }}>+ Chat baru</Text>
            </Pressable>
          </View>

          {chatSessions.length === 0 ? (
            <Text style={sheetStyles.subtitle}>Belum ada riwayat percakapan.</Text>
          ) : (
            <View style={{ gap: 10 }}>
              {chatSessions.map((sess) => {
                const selected = sess.id === activeSessionId;
                return (
                  <Pressable
                    key={sess.id}
                    accessibilityRole="button"
                    onPress={() => {
                      selectChatSession(sess.id);
                      setHistoryOpen(false);
                    }}
                    style={[sheetStyles.optionRow, selected && sheetStyles.optionRowSelected]}>
                    <View style={sheetStyles.optionBody}>
                      <Text numberOfLines={1} style={sheetStyles.optionTitle}>
                        {sess.title}
                      </Text>
                      <Text style={sheetStyles.optionSub}>
                        {sess.messages.length} pesan
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Hapus ${sess.title}`}
                      onPress={() => removeChatSession(sess.id)}
                      style={({ pressed }) => [{ padding: 4 }, pressed && { opacity: 0.6 }]}>
                      <AppIcon android="delete" ios="trash" size={18} color={c.textMuted} />
                    </Pressable>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </AppSheet>

      <AppSheet isPresented={!!editingDraft} onDismiss={() => setEditingDraft(null)}>
        <View style={sheetStyles.container}>
          <Text style={sheetStyles.title}>Pilih Kantong</Text>
          <View style={{ gap: 10 }}>
            {pockets.map((p) => {
              const selected = editingDraft?.pocketId === p.id;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    if (editingDraft) {
                      updateDraftPocket(editingDraft.messageId, editingDraft.draftId, p.id);
                    }
                    setEditingDraft(null);
                  }}
                  style={[sheetStyles.optionRow, selected && sheetStyles.optionRowSelected]}>
                  <Text style={sheetStyles.optionTitle}>{p.name}</Text>
                  <View style={[sheetStyles.radioOuter, selected && sheetStyles.radioOuterSelected]}>
                    {selected ? <View style={sheetStyles.radioInner} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </AppSheet>

      <ManualEntrySheet
        isPresented={manualOpen}
        initialMode={manualMode}
        onDismiss={() => setManualOpen(false)}
        onDeficitTriggered={(pid) => setDeficitPocketId(pid)}
      />
      <DeficitSheet
        isPresented={!!deficitPocketId}
        deficitPocketId={deficitPocketId}
        onDismiss={() => setDeficitPocketId(null)}
      />
    </SafeAreaView>
  );
}
