// Flipkart-style live order tracking — status stepper + animated rider map + partner card.
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Easing, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { tr } from "@/src/i18n";
import { MOCK_ORDERS, shopById, type CustomerOrder } from "@/src/mockCustomer";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

const STEPS: { key: any; status: CustomerOrder["status"]; icon: any }[] = [
  { key: "status_placed",     status: "placed",     icon: "checkmark-circle" },
  { key: "status_confirmed",  status: "confirmed",  icon: "storefront" },
  { key: "status_packed",     status: "packed",     icon: "cube" },
  { key: "status_dispatched", status: "dispatched", icon: "bicycle" },
  { key: "status_delivered",  status: "delivered",  icon: "home" },
];

const STATUS_ORDER: Record<CustomerOrder["status"], number> = {
  placed: 0, confirmed: 1, packed: 2, dispatched: 3, delivered: 4,
};

export default function TrackingScreen() {
  const { lang } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = MOCK_ORDERS.find((o) => o.id === id) || MOCK_ORDERS[0];
  const shop = shopById(order.shop_id);
  const currentIdx = STATUS_ORDER[order.status];

  // Animated rider position along a track (only when dispatched)
  const riderAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (order.status === "dispatched") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(riderAnim, { toValue: 1, duration: 5000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(riderAnim, { toValue: 0, duration: 5000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      ).start();
    }
  }, [order.status, riderAnim]);

  const callPartner = () => {
    if (order.partner_phone) Linking.openURL(`tel:${order.partner_phone}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Header */}
      <LinearGradient colors={["#FF7A1F", "#F5A623"]} style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{tr("cust_track_order", lang)}</Text>
          <Text style={styles.headerSub}>{order.short_id}</Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* ETA hero card */}
        {order.status !== "delivered" ? (
          <View style={styles.etaCard}>
            <View style={styles.etaTop}>
              <Text style={styles.etaLabel}>⏱️ अनुमानित समय</Text>
              <Text style={styles.etaTime}>{order.eta_min} min</Text>
            </View>
            <Text style={styles.etaSub}>{tr(`status_${order.status}` as any, lang)}</Text>
          </View>
        ) : (
          <View style={[styles.etaCard, { backgroundColor: "#E8F5E9", borderColor: "#4CAF50" }]}>
            <Text style={[styles.etaTime, { color: "#2E7D32" }]}>✅ {tr("status_delivered", lang)}</Text>
          </View>
        )}

        {/* "Map" — stylized track with animated rider */}
        {order.status === "dispatched" && (
          <View style={styles.mapCard}>
            <Text style={styles.mapTitle}>🗺️ डिलीवरी पार्टनर रस्ते में</Text>
            <View style={styles.mapStage}>
              {/* path */}
              <View style={styles.path} />
              {/* shop */}
              <View style={[styles.spot, { left: 6 }]}>
                <Text style={styles.spotEmoji}>{shop?.emoji}</Text>
                <Text style={styles.spotLabel}>दुकान</Text>
              </View>
              {/* home */}
              <View style={[styles.spot, { right: 6 }]}>
                <Text style={styles.spotEmoji}>🏠</Text>
                <Text style={styles.spotLabel}>घर</Text>
              </View>
              {/* rider */}
              <Animated.View
                style={[
                  styles.rider,
                  {
                    transform: [
                      {
                        translateX: riderAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [40, 220],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.riderEmoji}>🛵</Text>
              </Animated.View>
            </View>
          </View>
        )}

        {/* Status stepper */}
        <View style={styles.stepCard}>
          <Text style={styles.stepTitle}>📦 ऑर्डर स्टेटस</Text>
          {STEPS.map((s, i) => {
            const reached = i <= currentIdx;
            const isLast = i === STEPS.length - 1;
            return (
              <View key={s.status} style={styles.stepRow}>
                <View style={styles.stepLeftCol}>
                  <View style={[styles.stepDot, reached && styles.stepDotActive]}>
                    <Ionicons
                      name={s.icon}
                      size={16}
                      color={reached ? "#fff" : COLORS.textMuted}
                    />
                  </View>
                  {!isLast && <View style={[styles.stepLine, reached && styles.stepLineActive]} />}
                </View>
                <View style={{ flex: 1, paddingBottom: isLast ? 0 : SPACING.lg }}>
                  <Text style={[styles.stepLabel, reached && styles.stepLabelActive]}>{tr(s.key, lang)}</Text>
                  {reached && i === currentIdx && (
                    <Text style={styles.stepNote}>चल रहा है...</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Partner card */}
        {order.partner_name && order.status === "dispatched" && (
          <View style={styles.partnerCard}>
            <View style={styles.partnerAvatar}>
              <Text style={{ fontSize: 28 }}>🚴</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.partnerName}>{order.partner_name}</Text>
              <Text style={styles.partnerRole}>डिलीवरी पार्टनर ⭐ 4.8</Text>
            </View>
            <TouchableOpacity style={styles.callBtn} onPress={callPartner} testID="call-partner">
              <Ionicons name="call" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🛍️ सामान ({order.items.length})</Text>
          {order.items.map((it) => (
            <View key={it.product_id} style={styles.itemRow}>
              <Text style={{ fontSize: 28 }}>{it.emoji}</Text>
              <Text style={styles.itemName}>{it.name}</Text>
              <Text style={styles.itemQty}>×{it.qty}</Text>
              <Text style={styles.itemPrice}>₹{it.price * it.qty}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={{ ...TYPE.body, fontWeight: "800" }}>{tr("cust_grand_total", lang)}</Text>
            <Text style={{ ...TYPE.body, fontWeight: "800" }}>₹{order.total + order.delivery_fee}</Text>
          </View>
          <View style={styles.payTagRow}>
            <Ionicons name="card" size={14} color={COLORS.secondary} />
            <Text style={styles.payTagText}>
              {order.payment_mode === "COD" ? "कैश ऑन डिलीवरी" : order.payment_mode === "UPI" ? "UPI से चुकाया" : "कार्ड से चुकाया"}
            </Text>
          </View>
        </View>

        {/* Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 डिलीवरी पता</Text>
          <Text style={{ ...TYPE.body, marginTop: 4 }}>{order.address}</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: SPACING.sm, paddingHorizontal: SPACING.md, paddingBottom: SPACING.md, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#fff" },
  headerSub: { color: "rgba(255,255,255,0.85)", fontSize: 12, marginTop: 2 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  etaCard: { backgroundColor: "#FFF4DC", borderColor: COLORS.primary, borderWidth: 1.5, borderRadius: RADIUS.lg, padding: SPACING.lg, gap: 6 },
  etaTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  etaLabel: { color: COLORS.secondary, fontWeight: "700", fontSize: 13 },
  etaTime: { fontSize: 28, fontWeight: "800", color: "#FF7A1F" },
  etaSub: { color: COLORS.secondary, fontSize: 14 },
  mapCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, gap: SPACING.sm },
  mapTitle: { fontSize: 14, fontWeight: "800", color: COLORS.textPrimary },
  mapStage: { height: 120, backgroundColor: "#EAF6FF", borderRadius: RADIUS.md, position: "relative", overflow: "hidden", borderWidth: 1, borderColor: "#C8E4FA" },
  path: { position: "absolute", left: 40, right: 40, top: "58%", height: 4, backgroundColor: "#FFB870", borderRadius: 2 },
  spot: { position: "absolute", top: "30%", alignItems: "center", gap: 2 },
  spotEmoji: { fontSize: 30 },
  spotLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: "700" },
  rider: { position: "absolute", top: "38%" },
  riderEmoji: { fontSize: 34 },
  stepCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  stepTitle: { fontSize: 15, fontWeight: "800", color: COLORS.textPrimary, marginBottom: SPACING.md },
  stepRow: { flexDirection: "row", gap: SPACING.md },
  stepLeftCol: { alignItems: "center", width: 32 },
  stepDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.surfaceAlt, borderWidth: 1.5, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  stepDotActive: { backgroundColor: "#4CAF50", borderColor: "#4CAF50" },
  stepLine: { flex: 1, width: 2, backgroundColor: COLORS.border, marginVertical: 2 },
  stepLineActive: { backgroundColor: "#4CAF50" },
  stepLabel: { fontSize: 14, color: COLORS.textMuted, fontWeight: "700" },
  stepLabelActive: { color: COLORS.textPrimary },
  stepNote: { fontSize: 12, color: "#FF7A1F", marginTop: 2, fontWeight: "600" },
  partnerCard: { flexDirection: "row", alignItems: "center", gap: SPACING.md, backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border },
  partnerAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: "#FFE9D6", alignItems: "center", justifyContent: "center" },
  partnerName: { fontSize: 16, fontWeight: "800", color: COLORS.textPrimary },
  partnerRole: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  callBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#4CAF50", alignItems: "center", justifyContent: "center" },
  section: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, gap: 6 },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: COLORS.textPrimary },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  itemName: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  itemQty: { fontSize: 13, color: COLORS.textSecondary, fontWeight: "700" },
  itemPrice: { fontSize: 14, color: COLORS.textPrimary, fontWeight: "800", minWidth: 60, textAlign: "right" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 4 },
  payTagRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  payTagText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: "600" },
});
