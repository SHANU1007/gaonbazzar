// Order Success screen — large checkmark animation, CTA to track.
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

export default function OrderSuccess() {
  const { lang } = useStore();
  const router = useRouter();

  return (
    <View style={styles.wrap}>
      <View style={styles.checkCircle}>
        <Ionicons name="checkmark" size={70} color="#fff" />
      </View>
      <Text style={styles.title}>{tr("cust_order_placed", lang)}</Text>
      <Text style={styles.sub}>सामान जल्दी आपके घर पहुँचाएगा 🙏</Text>
      <Text style={styles.orderId}>{tr("cust_order_id", lang)}: GB202506-NEW</Text>

      <View style={{ height: SPACING.xl }} />

      <TouchableOpacity style={styles.trackBtn} onPress={() => router.replace("/orders")} testID="track-btn">
        <Ionicons name="navigate" size={20} color="#fff" />
        <Text style={styles.trackText}>{tr("cust_track_order", lang)}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.homeBtn} onPress={() => router.replace("/(customer)")} testID="home-btn">
        <Text style={styles.homeText}>← {tr("cust_home", lang)}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: COLORS.background, alignItems: "center", justifyContent: "center", padding: SPACING.xl, gap: SPACING.md },
  checkCircle: { width: 130, height: 130, borderRadius: 65, backgroundColor: "#4CAF50", alignItems: "center", justifyContent: "center", shadowColor: "#4CAF50", shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 12 },
  title: { ...TYPE.h1, color: COLORS.success, textAlign: "center" },
  sub: { ...TYPE.body, color: COLORS.textSecondary, textAlign: "center" },
  orderId: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  trackBtn: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FF7A1F", paddingHorizontal: 32, paddingVertical: 14, borderRadius: RADIUS.pill },
  trackText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  homeBtn: { padding: SPACING.md },
  homeText: { color: COLORS.secondary, fontWeight: "700" },
});
