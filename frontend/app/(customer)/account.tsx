// Customer account screen.
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Header } from "@/src/components/Header";
import { useCart } from "@/src/cart";
import { LANG_LABELS, tr } from "@/src/i18n";
import { useRole } from "@/src/role";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

export default function AccountScreen() {
  const { lang, user, logout } = useStore();
  const { setRole } = useRole();
  const { clear } = useCart();
  const router = useRouter();

  const switchRole = async () => {
    await setRole(null);
    router.replace("/role-select");
  };

  const doLogout = async () => {
    clear();
    await setRole(null);
    await logout();
    router.replace("/login");
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("cust_account", lang)} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={{ fontSize: 36 }}>😊</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.name || "Customer"}</Text>
            <Text style={styles.phone}>📱 +91 {user?.phone}</Text>
          </View>
        </View>

        <Row icon="location" label={tr("acc_addresses", lang)} sub="घर नं. 12, रामपुर" />
        <Row icon="receipt" label={tr("cust_orders", lang)} sub="सभी ऑर्डर देखें" onPress={() => router.push("/orders")} />
        <Row icon="language" label={tr("acc_language", lang)} sub={LANG_LABELS[lang]} />
        <Row icon="help-circle" label={tr("acc_help", lang)} sub="24x7 हेल्प" />

        <View style={{ height: SPACING.lg }} />

        <TouchableOpacity style={styles.switchBtn} onPress={switchRole} testID="switch-role-btn">
          <Ionicons name="swap-horizontal" size={20} color={COLORS.secondary} />
          <Text style={styles.switchText}>{tr("switch_role", lang)}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={doLogout} testID="logout-btn">
          <Ionicons name="log-out" size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>{tr("logout", lang)}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function Row({ icon, label, sub, onPress }: { icon: any; label: string; sub?: string; onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={22} color="#FF7A1F" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        {sub && <Text style={styles.rowSub}>{sub}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: SPACING.sm },
  profileCard: { flexDirection: "row", alignItems: "center", gap: SPACING.md, backgroundColor: COLORS.surface, padding: SPACING.lg, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#FFE9D6", alignItems: "center", justifyContent: "center" },
  name: { ...TYPE.h2, color: COLORS.textPrimary },
  phone: { ...TYPE.small, marginTop: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: SPACING.md, backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border },
  rowIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#FFE9D6", alignItems: "center", justifyContent: "center" },
  rowLabel: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary },
  rowSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  switchBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#FFF4DC", padding: SPACING.md, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.primary, marginTop: SPACING.md },
  switchText: { fontSize: 16, fontWeight: "800", color: COLORS.secondary },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: SPACING.md, borderRadius: RADIUS.lg, marginTop: SPACING.sm },
  logoutText: { fontSize: 16, fontWeight: "800", color: COLORS.danger },
});
