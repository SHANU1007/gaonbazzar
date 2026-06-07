// Mandi Bhav: today's market prices with trend indicators.
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { apiGet } from "@/src/api";
import { Header } from "@/src/components/Header";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

type Item = { crop: string; unit: string; price: number; trend: "up" | "down" | "stable"; market: string; date: string };

export default function MandiScreen() {
  const { lang } = useStore();
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [date, setDate] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const r = await apiGet<{ items: Item[]; date: string }>("/mandi");
      setItems(r.items);
      setDate(r.date);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("mandi_bhav", lang)} subtitle={`आज: ${date}`} showBack onBack={() => router.back()} />
      <FlatList
        data={items}
        keyExtractor={(i) => i.crop}
        contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.sm, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
        renderItem={({ item }) => {
          const color = item.trend === "up" ? COLORS.success : item.trend === "down" ? COLORS.danger : COLORS.secondary;
          const icon = item.trend === "up" ? "trending-up" : item.trend === "down" ? "trending-down" : "remove";
          const tip = item.trend === "up" ? tr("trend_up", lang) : item.trend === "down" ? tr("trend_down", lang) : tr("trend_stable", lang);
          return (
            <View style={styles.card} testID={`mandi-${item.crop}`}>
              <View style={[styles.icon, { backgroundColor: color + "22" }]}>
                <Ionicons name={icon} size={28} color={color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.crop}>{item.crop}</Text>
                <Text style={styles.meta}>📍 {item.market}</Text>
                <Text style={[styles.tip, { color }]}>{tip}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={[styles.price, { color }]}>₹{item.price}</Text>
                <Text style={styles.unit}>/{item.unit}</Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border,
  },
  icon: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  crop: { ...TYPE.h3, fontSize: 17 },
  meta: { ...TYPE.small, marginTop: 2 },
  tip: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  price: { fontSize: 22, fontWeight: "800" },
  unit: { ...TYPE.small },
});
