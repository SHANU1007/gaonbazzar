// Cart screen — grouped by shop (multi-vendor).
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useCart } from "@/src/cart";
import { Header } from "@/src/components/Header";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

export default function CartScreen() {
  const { lang } = useStore();
  const router = useRouter();
  const { byShop, itemTotal, deliveryFee, grandTotal, count, inc, dec } = useCart();

  if (count === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background }}>
        <Header title={tr("cust_cart", lang)} />
        <View style={styles.empty}>
          <Text style={{ fontSize: 72 }}>🛒</Text>
          <Text style={styles.emptyTitle}>{tr("cust_empty_cart", lang)}</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.replace("/(customer)")} testID="shop-now-btn">
            <Text style={styles.shopBtnText}>{tr("cust_shop_now", lang)}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("cust_cart", lang)} subtitle={`${count} items`} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {byShop.map((g) => (
          <View key={g.shop.id} style={styles.shopBlock}>
            <View style={styles.shopHeader}>
              <Text style={{ fontSize: 22 }}>{g.shop.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.shopName}>{g.shop.name}</Text>
                <Text style={styles.shopSub}>{g.shop.distance_km} km · {g.shop.delivery_min} {tr("cust_min_delivery", lang)}</Text>
              </View>
            </View>
            {g.items.map((it) => (
              <View key={it.product_id} style={styles.itemRow}>
                <View style={styles.itemEmoji}><Text style={{ fontSize: 30 }}>{it.product.emoji}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{it.product.name}</Text>
                  <Text style={styles.itemPrice}>₹{it.product.price} / {it.product.unit}</Text>
                </View>
                <View style={styles.qtyBox}>
                  <TouchableOpacity onPress={() => dec(it.product_id)} style={styles.qtyBtn} testID={`dec-${it.product_id}`} hitSlop={6}>
                    <Ionicons name="remove" size={18} color="#FF7A1F" />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{it.qty}</Text>
                  <TouchableOpacity onPress={() => inc(it.product_id)} style={styles.qtyBtn} testID={`inc-${it.product_id}`} hitSlop={6}>
                    <Ionicons name="add" size={18} color="#FF7A1F" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ))}

        {/* Bill details */}
        <View style={styles.billCard}>
          <Text style={styles.billTitle}>🧾 Bill Details</Text>
          <BillRow label={tr("cust_item_total", lang)} value={`₹${itemTotal}`} />
          <BillRow label={tr("cust_delivery_fee", lang)} value={`₹${deliveryFee}`} />
          <View style={styles.divider} />
          <BillRow label={tr("cust_grand_total", lang)} value={`₹${grandTotal}`} bold />
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Sticky checkout bar */}
      <View style={styles.stickyBar}>
        <View>
          <Text style={styles.stickyLabel}>{tr("cust_grand_total", lang)}</Text>
          <Text style={styles.stickyTotal}>₹{grandTotal}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={() => router.push("/checkout")} testID="go-checkout">
          <Text style={styles.checkoutText}>{tr("cust_proceed_checkout", lang)} →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function BillRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.billRow}>
      <Text style={[styles.billLabel, bold && { fontWeight: "800", fontSize: 16, color: COLORS.textPrimary }]}>{label}</Text>
      <Text style={[styles.billValue, bold && { fontWeight: "800", fontSize: 17 }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 40 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACING.xl, gap: SPACING.md },
  emptyTitle: { ...TYPE.h2, color: COLORS.secondary },
  shopBtn: { backgroundColor: "#FF7A1F", paddingHorizontal: 32, paddingVertical: 14, borderRadius: RADIUS.pill, marginTop: SPACING.md },
  shopBtnText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  shopBlock: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, gap: SPACING.sm },
  shopHeader: { flexDirection: "row", alignItems: "center", gap: 10, paddingBottom: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  shopName: { fontSize: 15, fontWeight: "800", color: COLORS.textPrimary },
  shopSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  itemRow: { flexDirection: "row", alignItems: "center", gap: SPACING.sm, paddingVertical: 6 },
  itemEmoji: { width: 50, height: 50, borderRadius: RADIUS.md, backgroundColor: "#FFE9D6", alignItems: "center", justifyContent: "center" },
  itemName: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
  itemPrice: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  qtyBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FFE9D6", borderRadius: RADIUS.pill, paddingHorizontal: 4, paddingVertical: 3, borderWidth: 1.5, borderColor: "#FF7A1F" },
  qtyBtn: { width: 26, height: 26, alignItems: "center", justifyContent: "center" },
  qtyText: { fontWeight: "800", color: "#FF7A1F", minWidth: 16, textAlign: "center" },
  billCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, gap: 6 },
  billTitle: { ...TYPE.h3, marginBottom: 4 },
  billRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  billLabel: { fontSize: 14, color: COLORS.textSecondary },
  billValue: { fontSize: 14, color: COLORS.textPrimary, fontWeight: "700" },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  stickyBar: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: COLORS.surface, padding: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.border,
    paddingBottom: SPACING.lg,
  },
  stickyLabel: { fontSize: 12, color: COLORS.textSecondary },
  stickyTotal: { fontSize: 22, fontWeight: "800", color: COLORS.textPrimary },
  checkoutBtn: { backgroundColor: "#FF7A1F", paddingHorizontal: 22, paddingVertical: 14, borderRadius: RADIUS.pill },
  checkoutText: { color: "#fff", fontWeight: "800", fontSize: 15 },
});
