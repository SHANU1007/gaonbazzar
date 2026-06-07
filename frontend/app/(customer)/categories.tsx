// Categories full grid — tap to drill into search results.
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Header } from "@/src/components/Header";
import { tr } from "@/src/i18n";
import { CATEGORIES } from "@/src/mockCustomer";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

export default function Categories() {
  const { lang } = useStore();
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("cust_categories", lang)} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.grid}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={styles.tile}
              onPress={() => router.push({ pathname: "/search", params: { q: lang === "hi" ? c.name_hi : c.name_en } })}
              testID={`cat-tile-${c.id}`}
              activeOpacity={0.8}
            >
              <View style={[styles.iconWrap, { backgroundColor: c.color + "22" }]}>
                <Text style={{ fontSize: 40 }}>{c.emoji}</Text>
              </View>
              <Text style={styles.label}>{lang === "hi" ? c.name_hi : c.name_en}</Text>
              <Text style={styles.sub}>{c.name_en}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, paddingBottom: 40 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.md },
  tile: {
    width: "31%", backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    alignItems: "center", gap: 6, borderWidth: 1, borderColor: COLORS.border, minHeight: 130, justifyContent: "center",
  },
  iconWrap: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
  label: { ...TYPE.small, fontWeight: "800", color: COLORS.textPrimary, textAlign: "center" },
  sub: { fontSize: 10, color: COLORS.textMuted },
});
