import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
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
import { getPalette } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { createProfileStyles } from '@/style/profile.style';

export default function EditProfileScreen() {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createProfileStyles(c), [c]);
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [avatarUri, setAvatarUri] = useState<string | null | undefined>(user?.avatarUri);
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const initial = (name.trim() || user?.name || 'J').charAt(0).toUpperCase();

  const handlePickPhoto = async () => {
    setError(null);
    setSaved(false);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setError('Izin galeri dibutuhkan untuk memilih foto profil.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    setError(null);
    setSaved(false);
    const res = updateProfile({
      name,
      email,
      avatarUri,
      newPassword: newPassword.trim() ? newPassword.trim() : undefined,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNewPassword('');
    setSaved(true);
    router.back();
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.65 }]}>
            <AppIcon android="arrow_back" ios="chevron.left" size={22} color={c.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Edit Profil</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.avatarSection}>
            <View style={styles.avatarCircle}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} contentFit="cover" />
              ) : (
                <Text style={styles.avatarInitial}>{initial}</Text>
              )}
            </View>

            <View style={styles.avatarActions}>
              <Pressable
                accessibilityRole="button"
                onPress={handlePickPhoto}
                style={({ pressed }) => pressed && { opacity: 0.7 }}>
                <Text style={styles.photoBtnText}>
                  {avatarUri ? 'Ganti foto' : 'Pilih foto'}
                </Text>
              </Pressable>
              {avatarUri ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setAvatarUri(null);
                    setSaved(false);
                  }}
                  style={({ pressed }) => pressed && { opacity: 0.7 }}>
                  <Text style={styles.removeBtnText}>Hapus</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nama panggilan</Text>
              <TextInput
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  setError(null);
                  setSaved(false);
                }}
                placeholder="Nama panggilan"
                placeholderTextColor={c.textMuted}
                style={styles.input}
                returnKeyType="next"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  setError(null);
                  setSaved(false);
                }}
                placeholder="nama@email.com"
                placeholderTextColor={c.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
                returnKeyType="next"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Password baru (opsional)</Text>
              <TextInput
                value={newPassword}
                onChangeText={(t) => {
                  setNewPassword(t);
                  setError(null);
                  setSaved(false);
                }}
                placeholder="Kosongkan jika tidak diubah"
                placeholderTextColor={c.textMuted}
                secureTextEntry
                autoCapitalize="none"
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={handleSave}
              />
              <Text style={styles.fieldHint}>Minimal 6 karakter.</Text>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            {saved ? <Text style={styles.successText}>Profil disimpan.</Text> : null}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            onPress={handleSave}
            style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}>
            <Text style={styles.saveBtnText}>Simpan Profil</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
