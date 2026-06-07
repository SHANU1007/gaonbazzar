// Phone + OTP login. Step 1: phone -> request OTP. Step 2: OTP + optional name/shop.
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { apiPost } from "@/src/api";
import { Header } from "@/src/components/Header";
import { useToast } from "@/src/components/Toast";
import { tr } from "@/src/i18n";
import { useStore, type User } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

export default function LoginScreen() {
  const { lang, loginWithUser } = useStore();
  const router = useRouter();
  const toast = useToast();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [loading, setLoading] = useState(false);

  const requestOtp = async () => {
    if (phone.replace(/\D/g, "").length < 6) {
      toast.show("Sahi mobile number daalein", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await apiPost<{ demo_otp: string }>("/auth/request-otp", { phone });
      setDemoOtp(res.demo_otp);
      setStep("otp");
      toast.show("OTP bhej diya gaya ✓", "success");
    } catch (e: any) {
      toast.show(e.message || "Error", "error");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (otp.length < 4) {
      toast.show("Sahi OTP daalein", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await apiPost<{ token: string; user: User }>("/auth/verify-otp", {
        phone,
        otp,
        name: name || undefined,
        shop_name: shopName || undefined,
        language: lang,
      });
      await loginWithUser(res.token, res.user);
      toast.show(`${tr("greeting_hi", lang)}, ${res.user.name} ✓`, "success");
      router.replace("/role-select");
    } catch (e: any) {
      toast.show(e.message || "Galat OTP", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.hero}>
            <Text style={styles.heroEmoji}>🛒</Text>
            <Text style={styles.heroTitle}>{tr("welcome", lang)}</Text>
            <Text style={styles.heroSub}>आपके गाँव का अपना डिजिटल बाज़ार</Text>
          </View>

          <View style={styles.card}>
            {step === "phone" ? (
              <>
                <Text style={styles.label}>📱 {tr("phone_label", lang)}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={tr("phone_placeholder", lang)}
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  maxLength={15}
                  testID="phone-input"
                />
                <TouchableOpacity
                  style={[styles.btnPrimary, loading && styles.btnDisabled]}
                  onPress={requestOtp}
                  disabled={loading}
                  testID="send-otp-btn"
                >
                  {loading ? (
                    <ActivityIndicator color={COLORS.primaryFg} />
                  ) : (
                    <>
                      <Ionicons name="send" size={20} color={COLORS.primaryFg} />
                      <Text style={styles.btnPrimaryText}>{tr("send_otp", lang)}</Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                {demoOtp && (
                  <View style={styles.demoBanner} testID="demo-otp-banner">
                    <Ionicons name="information-circle" size={18} color={COLORS.secondary} />
                    <Text style={styles.demoText}>
                      Demo OTP: <Text style={{ fontWeight: "800" }}>{demoOtp}</Text>
                    </Text>
                  </View>
                )}
                <Text style={styles.label}>🔐 {tr("otp_label", lang)}</Text>
                <TextInput
                  style={[styles.input, styles.otpInput]}
                  placeholder="------"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={setOtp}
                  maxLength={6}
                  testID="otp-input"
                />
                <Text style={styles.label}>
                  👤 {tr("name_label", lang)}{" "}
                  <Text style={styles.optional}>{tr("optional", lang)}</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="राम लाल"
                  placeholderTextColor={COLORS.textMuted}
                  value={name}
                  onChangeText={setName}
                  testID="name-input"
                />
                <Text style={styles.label}>
                  🏪 {tr("shop_label", lang)}{" "}
                  <Text style={styles.optional}>{tr("optional", lang)}</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="राम जनरल स्टोर"
                  placeholderTextColor={COLORS.textMuted}
                  value={shopName}
                  onChangeText={setShopName}
                  testID="shop-input"
                />
                <TouchableOpacity
                  style={[styles.btnPrimary, loading && styles.btnDisabled]}
                  onPress={verifyOtp}
                  disabled={loading}
                  testID="verify-otp-btn"
                >
                  {loading ? (
                    <ActivityIndicator color={COLORS.primaryFg} />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={20} color={COLORS.primaryFg} />
                      <Text style={styles.btnPrimaryText}>{tr("verify", lang)}</Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setStep("phone")} style={styles.linkBtn} testID="change-phone-btn">
                  <Text style={styles.linkText}>← Mobile number badlein</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <SafeAreaView edges={["bottom"]} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, paddingTop: SPACING.xl, gap: SPACING.xl },
  hero: { alignItems: "center", marginTop: SPACING.md },
  heroEmoji: { fontSize: 60, marginBottom: 8 },
  heroTitle: { ...TYPE.h1, color: COLORS.secondary },
  heroSub: { ...TYPE.body, color: COLORS.textSecondary, marginTop: 4, textAlign: "center" },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  label: { ...TYPE.body, fontWeight: "700", color: COLORS.textPrimary },
  optional: { color: COLORS.textMuted, fontSize: 13, fontWeight: "400" },
  input: {
    borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.md,
    padding: 14, fontSize: 17, backgroundColor: COLORS.surfaceAlt, color: COLORS.textPrimary,
    minHeight: 56,
  },
  otpInput: { textAlign: "center", fontSize: 28, letterSpacing: 8, fontWeight: "700" },
  btnPrimary: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    backgroundColor: COLORS.primary, paddingVertical: 16, borderRadius: RADIUS.md,
    minHeight: 56, marginTop: SPACING.sm,
  },
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { ...TYPE.button, color: COLORS.primaryFg },
  demoBanner: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: "#FFF4DC", borderColor: COLORS.primary, borderWidth: 1,
    padding: 10, borderRadius: RADIUS.md,
  },
  demoText: { color: COLORS.secondary, fontSize: 14, fontWeight: "500" },
  linkBtn: { alignItems: "center", padding: 8 },
  linkText: { color: COLORS.secondary, fontWeight: "600" },
});
