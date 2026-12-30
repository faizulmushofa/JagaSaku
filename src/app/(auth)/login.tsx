import { Link, router } from 'expo-router';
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
import { BrandMark } from '@/components/brand-mark';
import { getPalette } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { createAuthStyles } from '@/style/auth.style';

export default function LoginScreen() {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createAuthStyles(c), [c]);
  const { login, loginWithGoogle } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    setError(null);
    const res = login({ email, password });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.replace('/(tabs)');
  };

  const handleGoogle = () => {
    setError(null);
    const res = loginWithGoogle();
    if (res.ok) router.replace('/(tabs)');
  };

  const fillDemo = () => {
    setEmail('demo@jagasaku.app');
    setPassword('password123');
    setError(null);
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <BrandMark size={36} />
            <Text style={styles.title}>Masuk</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email</Text>
              <View style={styles.inputRow}>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="nama@email.com"
                  placeholderTextColor={c.textMuted}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  returnKeyType="next"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Password</Text>
              <View style={styles.inputRow}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Masukkan password"
                  placeholderTextColor={c.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                  style={styles.input}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeBtn}>
                  <AppIcon
                    android={showPassword ? 'visibility_off' : 'visibility'}
                    ios={showPassword ? 'eye.slash' : 'eye'}
                    size={20}
                    color={c.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            <Link href="/(auth)/forgot-password" asChild>
              <Pressable accessibilityRole="link" style={styles.forgotLink}>
                <Text style={styles.linkText}>Lupa password?</Text>
              </Pressable>
            </Link>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={handleSubmit}
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}>
              <Text style={styles.primaryBtnText}>Masuk</Text>
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>atau</Text>
              <View style={styles.dividerLine} />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={handleGoogle}
              style={({ pressed }) => [styles.googleBtn, pressed && { backgroundColor: c.canvas }]}>
              <Text style={styles.googleGlyph}>G</Text>
              <Text style={styles.googleText}>Lanjutkan dengan Google</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Belum punya akun?</Text>
              <Link href="/(auth)/register" asChild>
                <Pressable accessibilityRole="link">
                  <Text style={styles.linkText}>Daftar</Text>
                </Pressable>
              </Link>
            </View>

            <Pressable accessibilityRole="button" onPress={fillDemo}>
              <Text style={styles.demoText}>Isi akun demo</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
