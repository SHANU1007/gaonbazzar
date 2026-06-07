// Dashboard: greeting, daily cash summary, quick action tiles, mandi peek, assistant link.
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { apiGet } from "@/src/api";
import { ExcelButton } from "@/src/components/ExcelButton";
import { Header } from "@/src/components/Header";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { useRole } from "@/src/role";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

type Summary = {
  cash_in: number;
  cash_out: number;
  closing_balance: number;
  bills_today: number;
  week_sales: number;
  top_product: string | null;
  low_stock_items: number;
  total_customers: number;
  total_udhar: number;
};

export default function Dashboard() {
  const { lang, user, logout } = useStore();
  const { setRole } = useRole();
  const router = useRouter();
  const [s, setS] = useState<Summary | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await apiGet<Summary>("/transactions/daily-summary");
      setS(r);
    } catch {}
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const greet = (() => {
    const h = new Date().getHours();
    if (h < 12) return tr("greet_morning", lang);
    if (h < 17) return tr("greet_afternoon", lang);
    return tr("greet_evening", lang);
  })();

  const tiles: Array<{ key: string; icon: any; color: string; label: string; route: any }> = [
    { key: "products", icon: "cube", color: "#F5A623", label: tr("products", lang), route: "/products" },
    { key: "billing", icon: "receipt", color: "#4CAF50", label: tr("new_bill", lang), route: "/billing" },
    { key: "ledger", icon: "people", color: "#8B5E3C", label: tr("ledger", lang), route: "/ledger" },
    { key: "txn", icon: "swap-horizontal", color: "#E53935", label: tr("transactions", lang), route: "/transactions" },
    { key: "mandi", icon: "trending-up", color: "#87CEEB", label: tr("mandi_bhav", lang), route: "/mandi" },
    { key: "ai", icon: "chatbubbles", color: "#9C27B0", label: tr("assistant", lang), route: "/assistant" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header
        title={`${greet}, ${user?.name || ""}`}
        subtitle={user?.shop_name}
        right={
          <View style={{ flexDirection: "row", gap: 6 }}>
            <TouchableOpacity
              onPress={async () => { await setRole(null); router.replace("/role-select"); }}
              style={styles.iconBtn} testID="switch-role-btn" hitSlop={10}
            >
              <Ionicons name="swap-horizontal" size={20} color={COLORS.primaryFg} />
            </TouchableOpacity>
            <TouchableOpacity onPress={logout} style={styles.iconBtn} testID="logout-btn" hitSlop={10}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.primaryFg} />
            </TouchableOpacity>
          </View>
        }
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        testID="dashboard-scroll"
      >
        {/* Daily Summary */}
        <View style={styles.summaryCard} testID="daily-summary-card">
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>📊 {tr("daily_summary", lang)}</Text>
            <Text style={styles.dateText}>{new Date().toLocaleDateString("en-IN")}</Text>
          </View>
          <View style={styles.summaryRow}>
            <View style={[styles.stat, { backgroundColor: "#E8F5E9" }]}>
              <Ionicons name="arrow-down-circle" size={22} color={COLORS.transactionIn} />
              <Text style={[styles.statLabel, { color: COLORS.transactionIn }]}>{tr("cash_in", lang)}</Text>
              <Text style={[styles.statValue, { color: COLORS.transactionIn }]}>₹{(s?.cash_in ?? 0).toFixed(0)}</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: "#FFEBEE" }]}>
              <Ionicons name="arrow-up-circle" size={22} color={COLORS.transactionOut} />
              <Text style={[styles.statLabel, { color: COLORS.transactionOut }]}>{tr("cash_out", lang)}</Text>
              <Text style={[styles.statValue, { color: COLORS.transactionOut }]}>₹{(s?.cash_out ?? 0).toFixed(0)}</Text>
            </View>
          </View>
          <View style={styles.closingRow}>
            <Text style={styles.closingLabel}>💰 {tr("closing_balance", lang)}</Text>
            <Text style={styles.closingValue}>₹{(s?.closing_balance ?? 0).toFixed(0)}</Text>
          </View>
          <View style={styles.miniRow}>
            <MiniStat icon="receipt" label={tr("bills_today", lang)} value={String(s?.bills_today ?? 0)} />
            <MiniStat icon="warning" label={tr("low_stock", lang)} value={String(s?.low_stock_items ?? 0)} color={COLORS.danger} />
            <MiniStat icon="cash" label={tr("total_udhar", lang)} value={`₹${(s?.total_udhar ?? 0).toFixed(0)}`} />
          </View>
        </View>

        {/* Quick action tiles */}
        <Text style={styles.sectionTitle}>⚡ Jaldi Karein</Text>
        <View style={styles.grid}>
          {tiles.map((t) => (
            <TouchableOpacity
              key={t.key}
              style={styles.tile}
              onPress={() => router.push(t.route)}
              testID={`tile-${t.key}`}
              activeOpacity={0.7}
            >
              <View style={[styles.tileIcon, { backgroundColor: t.color + "22" }]}>
                <Ionicons name={t.icon} size={28} color={t.color} />
              </View>
              <Text style={styles.tileLabel} numberOfLines={2}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Excel download */}
        <View style={{ alignItems: "center", marginTop: SPACING.lg }}>
          <ExcelButton />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

function MiniStat({ icon, label, value, color }: { icon: any; label: string; value: string; color?: string }) {
  return (
    <View style={styles.miniStat}>
      <Ionicons name={icon} size={18} color={color || COLORS.secondary} />
      <View style={{ flex: 1 }}>
        <Text style={styles.miniLabel} numberOfLines={1}>{label}</Text>
        <Text style={[styles.miniValue, color ? { color } : null]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 40 },
  iconBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.4)",
    alignItems: "center", justifyContent: "center",
  },
  summaryCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.lg,
    borderWidth: 1, borderColor: COLORS.border, gap: SPACING.md,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { ...TYPE.h3 },
  dateText: { color: COLORS.textSecondary, fontWeight: "600" },
  summaryRow: { flexDirection: "row", gap: SPACING.sm },
  stat: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: "center", gap: 4 },
  statLabel: { fontSize: 13, fontWeight: "700" },
  statValue: { fontSize: 22, fontWeight: "800" },
  closingRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: COLORS.primary + "22", padding: SPACING.md, borderRadius: RADIUS.md,
  },
  closingLabel: { fontSize: 15, fontWeight: "700", color: COLORS.secondary },
  closingValue: { fontSize: 22, fontWeight: "800", color: COLORS.secondary },
  miniRow: { flexDirection: "row", gap: SPACING.sm, flexWrap: "wrap" },
  miniStat: {
    flex: 1, minWidth: "30%", flexDirection: "row", alignItems: "center", gap: 6,
    padding: 8, backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.sm,
  },
  miniLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: "600" },
  miniValue: { fontSize: 14, color: COLORS.textPrimary, fontWeight: "800" },
  sectionTitle: { ...TYPE.h3, marginTop: SPACING.md, marginBottom: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.md },
  tile: {
    width: "47%",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 110,
    justifyContent: "center",
  },
  tileIcon: {
    width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center",
  },
  tileLabel: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary, textAlign: "center" },
});
