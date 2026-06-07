// Search screen — multi-shop results grouped per product. Accepts ?q= param.
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCart } from "@/src/cart";
import { useToast } from "@/src/components/Toast";
import { tr } from "@/src/i18n";
import { searchProducts, shopById, type Product } from "@/src/mockCustomer";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

const QUICK = ["aalu", "pyaaz", "tamatar", "chawal", "dudh", "chai"];

export default function SearchScreen() {
  const { lang } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { q: initialQ } = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState(initialQ || "");
  const { add } = useCart();
  const toast = useToast();

  const results = useMemo(() => searchProducts(q), [q]);

  const onAdd = (id: string) => {
    add(id);
    toast.show(tr("cust_added", lang), "success");
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color="#fff" />
        </TouchableOpacity>
        <View style={styles.searchInputWrap}>
          <Ionicons name="search" size={20} color={COLORS.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder={tr("cust_search_hint", lang)}
            placeholderTextColor={COLORS.textMuted}
            value={q}
            onChangeText={setQ}
            autoFocus
            testID="search-input"
          />
          {q.length > 0 && (
            <TouchableOpacity onPress={() => setQ("")} hitSlop={10}>
              <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {!q ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>🔍 चाहे क्या सामान?</Text>
          <Text style={styles.emptySub}>नीचे खास चीज़ें डालकर देखें:</Text>
          <View style={styles.chipRow}>
            {QUICK.map((c) => (
              <TouchableOpacity key={c} style={styles.chip} onPress={() => setQ(c)} testID={`quick-${c}`}>
                <Text style={styles.chipText}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 56 }}>😶</Text>
          <Text style={styles.emptyTitle}>कोई नतीजा नहीं</Text>
          <Text style={styles.emptySub}>दूसरा शब्द ट्राई करें</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 60 }}
          ListHeaderComponent={
            <Text style={styles.resultHeader}>
              {tr("cust_results_for", lang)} <Text style={{ color: "#FF7A1F" }}>“{q}”</Text>  ·  {results.length} {tr("cust_shops_count", lang)}
            </Text>
          }
          renderItem={({ item }) => <ResultRow product={item} onAdd={() => onAdd(item.id)} lang={lang} />}
          ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
        />
      )}
    </View>
  );
}

function ResultRow({ product, onAdd, lang }: { product: Product; onAdd: () => void; lang: any }) {
  const shop = shopById(product.shop_id);
  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  return (
    <View style={styles.row}>
      <View style={styles.rowEmoji}>
        <Text style={{ fontSize: 44 }}>{product.emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowName}>{product.name}</Text>
        <Text style={styles.rowShop} numberOfLines={1}>🏪 {shop?.name} · {shop?.distance_km} km</Text>
        <View style={styles.rowPriceLine}>
          <Text style={styles.rowPrice}>₹{product.price}</Text>
          <Text style={styles.rowMrp}>₹{product.mrp}</Text>
          <Text style={styles.rowUnit}>/ {product.unit}</Text>
          {off > 0 && <Text style={styles.rowOff}>{off}% OFF</Text>}
        </View>
      </View>
      <TouchableOpacity style={styles.rowAdd} onPress={onAdd} testID={`add-${product.id}`}>
        <Text style={styles.rowAddText}>+ {tr("cust_add", lang)}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row", alignItems: "center", gap: SPACING.sm, paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md, backgroundColor: "#FF7A1F", borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  searchInputWrap: {
    flex: 1, flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: "#fff", borderRadius: RADIUS.pill, paddingHorizontal: 14, height: 44,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.textPrimary },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACING.xl, gap: SPACING.md },
  emptyTitle: { ...TYPE.h3, marginTop: SPACING.md },
  emptySub: { ...TYPE.small, textAlign: "center" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: SPACING.md },
  chip: { backgroundColor: "#FFE9D6", borderColor: "#FF7A1F", borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.pill },
  chipText: { color: "#FF7A1F", fontWeight: "700" },
  resultHeader: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.md },
  row: {
    flexDirection: "row", alignItems: "center", gap: SPACING.md,
    backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border,
  },
  rowEmoji: { width: 70, height: 70, borderRadius: RADIUS.md, backgroundColor: "#FFE9D6", alignItems: "center", justifyContent: "center" },
  rowName: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary },
  rowShop: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  rowPriceLine: { flexDirection: "row", alignItems: "baseline", gap: 6, marginTop: 6, flexWrap: "wrap" },
  rowPrice: { fontSize: 17, fontWeight: "800", color: COLORS.textPrimary },
  rowMrp: { fontSize: 12, color: COLORS.textMuted, textDecorationLine: "line-through" },
  rowUnit: { fontSize: 12, color: COLORS.textSecondary },
  rowOff: { color: "#4CAF50", fontWeight: "800", fontSize: 12 },
  rowAdd: {
    backgroundColor: "#FFE9D6", borderColor: "#FF7A1F", borderWidth: 1.5,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.md,
  },
  rowAddText: { color: "#FF7A1F", fontWeight: "800" },
});
