// Checkout — address + payment selection (Razorpay, UPI Intent, COD).
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCart } from "@/src/cart";
import { useToast } from "@/src/components/Toast";
import { Header } from "@/src/components/Header";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

type PayMode = "COD" | "UPI" | "CARD";

export default function CheckoutScreen() {
  const { lang, user } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { itemTotal, deliveryFee, grandTotal, clear, count } = useCart();
  const [pay, setPay] = useState<PayMode>("COD");
  const [placing, setPlacing] = useState(false);
  const toast = useToast();

  const place = async () => {
    setPlacing(true);
    setTimeout(() => {
      clear();
      router.replace("/order-success");
      toast.show(tr("cust_order_placed", lang), "success");
    }, 800);
  };

  if (count === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background }}>
        <Header title={tr("cust_proceed_checkout", lang)} showBack onBack={() => router.back()} />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text>Cart is empty.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("cust_proceed_checkout", lang)} showBack onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Address */}
        <Text style={styles.sectionTitle}>📍 {tr("cust_select_address", lang)}</Text>
        <View style={styles.addrCard}>
          <View style={styles.addrTop}>
            <View style={styles.homePill}>
              <Ionicons name="home" size={14} color="#fff" />
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>HOME</Text>
            </View>
            <Text style={styles.addrName}>{user?.name}</Text>
          </View>
          <Text style={styles.addrText}>घर नं. 12, राम मोहल्ला, रामपुर, UP 273015</Text>
          <Text style={styles.addrPhone}>📱 +91 {user?.phone}</Text>
        </View>

        {/* Payment */}
        <Text style={styles.sectionTitle}>💳 {tr("cust_select_payment", lang)}</Text>
        <PayOption
          mode="COD" selected={pay === "COD"} onSelect={() => setPay("COD")}
          icon="💵" title={tr("cust_pay_cod", lang)} sub={tr("cust_pay_cod_desc", lang)}
          tag="Recommended" tagColor="#4CAF50"
        />
        <PayOption
          mode="UPI" selected={pay === "UPI"} onSelect={() => setPay("UPI")}
          icon="📱" title={tr("cust_pay_upi", lang)} sub={tr("cust_pay_upi_desc", lang)}
        />
        <PayOption
          mode="CARD" selected={pay === "CARD"} onSelect={() => setPay("CARD")}
          icon="💳" title={tr("cust_pay_card", lang)} sub={tr("cust_pay_card_desc", lang)}
          tag="Razorpay" tagColor="#3399FF"
        />

        {/* Bill summary */}
        <View style={styles.billCard}>
          <Bill label={tr("cust_item_total", lang)} value={`₹${itemTotal}`} />
          <Bill label={tr("cust_delivery_fee", lang)} value={`₹${deliveryFee}`} />
          <View style={styles.div} />
          <Bill label={tr("cust_grand_total", lang)} value={`₹${grandTotal}`} bold />
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={[styles.stickyBar, { paddingBottom: insets.bottom + SPACING.md }]}>
        <View>
          <Text style={styles.stickyLabel}>{tr("total", lang)}</Text>
          <Text style={styles.stickyTotal}>₹{grandTotal}</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeBtn, placing && { opacity: 0.6 }]}
          onPress={place} disabled={placing}
          testID="place-order-btn"
        >
          <Text style={styles.placeText}>
            {placing ? "..." : tr("cust_place_order", lang)}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function PayOption({
  selected, onSelect, icon, title, sub, tag, tagColor,
}: { mode: PayMode; selected: boolean; onSelect: () => void; icon: string; title: string; sub: string; tag?: string; tagColor?: string }) {
  return (
    <TouchableOpacity style={[styles.payRow, selected && styles.payRowActive]} onPress={onSelect} activeOpacity={0.85}>
      <Text style={{ fontSize: 30 }}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={styles.payTitle}>{title}</Text>
          {tag && (
            <View style={[styles.tag, { backgroundColor: (tagColor || "#4CAF50") + "22" }]}>
              <Text style={[styles.tagText, { color: tagColor || "#4CAF50" }]}>{tag}</Text>
            </View>
          )}
        </View>
        <Text style={styles.paySub}>{sub}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioActive]}>
        {selected && <View style={styles.radioDot} />}
      </View>
    </TouchableOpacity>
  );
}

function Bill({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.billRow}>
      <Text style={[styles.billLabel, bold && { fontWeight: "800", color: COLORS.textPrimary, fontSize: 16 }]}>{label}</Text>
      <Text style={[styles.billVal, bold && { fontWeight: "800", fontSize: 17 }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: SPACING.sm },
  sectionTitle: { ...TYPE.h3, marginTop: SPACING.sm, marginBottom: 4 },
  addrCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, gap: 6 },
  addrTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  homePill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#4CAF50", paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.sm },
  addrName: { fontSize: 14, fontWeight: "800", color: COLORS.textPrimary },
  addrText: { fontSize: 14, color: COLORS.textPrimary },
  addrPhone: { fontSize: 13, color: COLORS.textSecondary },
  payRow: { flexDirection: "row", alignItems: "center", gap: SPACING.md, backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border },
  payRowActive: { borderColor: "#FF7A1F", backgroundColor: "#FFF8F0" },
  payTitle: { fontSize: 15, fontWeight: "800", color: COLORS.textPrimary },
  paySub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  tag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  tagText: { fontSize: 10, fontWeight: "800" },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  radioActive: { borderColor: "#FF7A1F" },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#FF7A1F" },
  billCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, gap: 4, marginTop: SPACING.md },
  billRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  billLabel: { fontSize: 14, color: COLORS.textSecondary },
  billVal: { fontSize: 14, color: COLORS.textPrimary, fontWeight: "700" },
  div: { height: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  stickyBar: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: COLORS.surface, padding: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.border },
  stickyLabel: { fontSize: 12, color: COLORS.textSecondary },
  stickyTotal: { fontSize: 22, fontWeight: "800" },
  placeBtn: { backgroundColor: "#FF7A1F", paddingHorizontal: 26, paddingVertical: 14, borderRadius: RADIUS.pill },
  placeText: { color: "#fff", fontWeight: "800", fontSize: 15 },
});
