// Role selection screen — shown after OTP verify or via 'Switch Role'.
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Header } from "@/src/components/Header";
import { tr } from "@/src/i18n";
import { useRole, type Role } from "@/src/role";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

export default function RoleSelectScreen() {
  const { lang, user } = useStore();
  const { setRole } = useRole();
  const router = useRouter();
  const [picking, setPicking] = useState<Role | null>(null);

  const pick = async (r: Role) => {
    setPicking(r);
    await setRole(r);
    if (r === "customer") router.replace("/(customer)");
    else router.replace("/(tabs)");
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("choose_role", lang)} subtitle={user?.name ? `${tr("greeting_hi", lang)}, ${user.name}` : undefined} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.hint}>{tr("choose_role_sub", lang)}</Text>

        {/* Customer */}
        <Pressable
          style={({ pressed }) => [styles.cardWrap, pressed && { transform: [{ scale: 0.98 }] }]}
          onPress={() => pick("customer")}
          disabled={picking !== null}
          testID="role-customer"
        >
          <LinearGradient colors={["#FF7A1F", "#F5A623"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
            <View style={styles.iconCircle}>
              <Text style={styles.bigEmoji}>🛒</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{tr("role_customer", lang)}</Text>
              <Text style={styles.cardSub}>{tr("role_customer_desc", lang)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={28} color="#fff" />
          </LinearGradient>
        </Pressable>

        {/* Shopkeeper */}
        <Pressable
          style={({ pressed }) => [styles.cardWrap, pressed && { transform: [{ scale: 0.98 }] }]}
          onPress={() => pick("shopkeeper")}
          disabled={picking !== null}
          testID="role-shopkeeper"
        >
          <LinearGradient colors={["#8B5E3C", "#5D3A1F"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
            <View style={styles.iconCircle}>
              <Text style={styles.bigEmoji}>🏪</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{tr("role_shopkeeper", lang)}</Text>
              <Text style={styles.cardSub}>{tr("role_shopkeeper_desc", lang)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={28} color="#fff" />
          </LinearGradient>
        </Pressable>

        <View style={styles.tip}>
          <Ionicons name="information-circle" size={18} color={COLORS.secondary} />
          <Text style={styles.tipText}>{tr("demo_mode", lang)} — Customer side mock data se chal raha hai.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: SPACING.lg, paddingTop: SPACING.xl },
  hint: { ...TYPE.body, color: COLORS.textSecondary, textAlign: "center", marginBottom: SPACING.sm },
  cardWrap: { borderRadius: RADIUS.xl, shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  card: { flexDirection: "row", alignItems: "center", gap: SPACING.md, padding: SPACING.lg, borderRadius: RADIUS.xl, minHeight: 120 },
  iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  bigEmoji: { fontSize: 36 },
  cardTitle: { fontSize: 20, fontWeight: "800", color: "#fff" },
  cardSub: { fontSize: 14, color: "#fff", opacity: 0.92, marginTop: 4 },
  tip: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FFF4DC", padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.md },
  tipText: { color: COLORS.secondary, fontSize: 13, flex: 1 },
});
