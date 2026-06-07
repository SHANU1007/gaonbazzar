// Orders list — status pills + tap to track.
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Header } from "@/src/components/Header";
import { tr } from "@/src/i18n";
import { MOCK_ORDERS, shopById, type CustomerOrder } from "@/src/mockCustomer";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

const STATUS_COLORS: Record<CustomerOrder["status"], { bg: string; fg: string; key: any }> = {
  placed:     { bg: "#FFF4DC", fg: "#B97700", key: "status_placed" },
  confirmed:  { bg: "#E3F2FD", fg: "#1565C0", key: "status_confirmed" },
  packed:     { bg: "#F3E5F5", fg: "#6A1B9A", key: "status_packed" },
  dispatched: { bg: "#FFE9D6", fg: "#C75100", key: "status_dispatched" },
  delivered:  { bg: "#E8F5E9", fg: "#2E7D32", key: "status_delivered" },
};

export default function OrdersScreen() {
  const { lang } = useStore();
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("cust_orders", lang)} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {MOCK_ORDERS.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 72 }}>📦</Text>
            <Text style={styles.emptyTitle}>अभी कोई ऑर्डर नहीं</Text>
          </View>
        ) : (
          MOCK_ORDERS.map((o) => {
            const shop = shopById(o.shop_id);
            const sc = STATUS_COLORS[o.status];
            return (
              <TouchableOpacity
                key={o.id}
                style={styles.card}
                onPress={() => router.push(`/tracking/${o.id}`)}
                activeOpacity={0.85}
                testID={`order-${o.id}`}
              >
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.shopName}>{shop?.emoji} {shop?.name}</Text>
                    <Text style={styles.orderId}>{o.short_id}</Text>
                  </View>
                  <View style={[styles.pill, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.pillText, { color: sc.fg }]}>{tr(sc.key, lang)}</Text>
                  </View>
                </View>

                <View style={styles.itemsLine}>
                  {o.items.slice(0, 3).map((it) => (
                    <View key={it.product_id} style={styles.itemMini}>
                      <Text style={{ fontSize: 22 }}>{it.emoji}</Text>
                      <Text style={styles.itemMiniText} numberOfLines={1}>{it.name}</Text>
                      <Text style={styles.itemMiniQty}>×{it.qty}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.totalLabel}>{tr("total", lang)}</Text>
                    <Text style={styles.totalValue}>₹{o.total + o.delivery_fee}</Text>
                  </View>
                  <View style={styles.trackBtn}>
                    <Text style={styles.trackText}>{tr("cust_track_order", lang)}</Text>
                    <Ionicons name="chevron-forward" size={18} color="#FF7A1F" />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  empty: { alignItems: "center", padding: SPACING.xl, gap: SPACING.md, marginTop: 60 },
  emptyTitle: { ...TYPE.h2, color: COLORS.secondary },
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, gap: SPACING.sm },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  shopName: { fontSize: 15, fontWeight: "800", color: COLORS.textPrimary },
  orderId: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  pill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill },
  pillText: { fontSize: 12, fontWeight: "800" },
  itemsLine: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  itemMini: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: COLORS.surfaceAlt, paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.md },
  itemMiniText: { fontSize: 12, color: COLORS.textPrimary, maxWidth: 110 },
  itemMiniQty: { fontSize: 12, color: COLORS.textSecondary, fontWeight: "700" },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.border },
  totalLabel: { fontSize: 11, color: COLORS.textSecondary },
  totalValue: { fontSize: 18, fontWeight: "800", color: COLORS.textPrimary },
  trackBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  trackText: { color: "#FF7A1F", fontWeight: "800", fontSize: 14 },
});
