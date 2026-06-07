// Customer Home — Flipkart-style: search bar, banners, categories, trending, deals, nearby shops.
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useToast } from "@/src/components/Toast";
import { tr } from "@/src/i18n";
import { BANNERS, CATEGORIES, PRODUCTS, SHOPS, shopById } from "@/src/mockCustomer";
import { useCart } from "@/src/cart";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

export default function CustomerHome() {
  const { lang, user } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { add } = useCart();
  const toast = useToast();

  const trending = PRODUCTS.filter((p) => p.badge === "trending");
  const deals = PRODUCTS.filter((p) => p.badge === "deal");

  const onAdd = (id: string) => {
    add(id);
    toast.show(tr("cust_added", lang), "success");
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Custom orange header */}
      <LinearGradient
        colors={["#FF7A1F", "#F5A623"]}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.deliverLabel}>📍 {tr("cust_deliver_to", lang)}</Text>
            <Text style={styles.deliverAddr} numberOfLines={1}>
              {user?.name || "User"} · Rampur, UP ▾
            </Text>
          </View>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push("/account")}
            testID="home-profile"
          >
            <Ionicons name="person-circle" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
        {/* Search bar pinned */}
        <TouchableOpacity
          style={styles.searchBar}
          activeOpacity={0.85}
          onPress={() => router.push("/search")}
          testID="home-search-bar"
        >
          <Ionicons name="search" size={20} color={COLORS.secondary} />
          <Text style={styles.searchPlaceholder}>{tr("cust_search_hint", lang)}</Text>
          <Ionicons name="mic" size={20} color="#FF7A1F" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner carousel */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -SPACING.lg }}
          contentContainerStyle={{ paddingHorizontal: SPACING.lg, gap: SPACING.md }}
        >
          {BANNERS.map((b) => (
            <LinearGradient
              key={b.id}
              colors={[b.color, b.color + "B0"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.banner}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>{b.title}</Text>
                <Text style={styles.bannerSub}>{b.sub}</Text>
              </View>
              <Text style={styles.bannerEmoji}>{b.emoji}</Text>
            </LinearGradient>
          ))}
        </ScrollView>

        {/* Categories grid */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{tr("cust_top_categories", lang)}</Text>
          <TouchableOpacity onPress={() => router.push("/categories")}>
            <Text style={styles.viewAll}>{tr("cust_view_all", lang)}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.catGrid}>
          {CATEGORIES.slice(0, 8).map((c) => (
            <TouchableOpacity
              key={c.id}
              style={styles.catItem}
              onPress={() => router.push({ pathname: "/search", params: { q: lang === "hi" ? c.name_hi : c.name_en } })}
              testID={`cat-${c.id}`}
            >
              <View style={[styles.catCircle, { backgroundColor: c.color + "22" }]}>
                <Text style={{ fontSize: 28 }}>{c.emoji}</Text>
              </View>
              <Text style={styles.catLabel} numberOfLines={1}>
                {lang === "hi" ? c.name_hi : c.name_en}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Hot deals */}
        {deals.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{tr("cust_hot_deals", lang)}</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -SPACING.lg }}
              contentContainerStyle={{ paddingHorizontal: SPACING.lg, gap: SPACING.md }}
            >
              {deals.map((p) => {
                const shop = shopById(p.shop_id);
                const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);
                return (
                  <View key={p.id} style={styles.productCard}>
                    <View style={[styles.productEmoji, { backgroundColor: "#FFE9D6" }]}>
                      <Text style={{ fontSize: 44 }}>{p.emoji}</Text>
                      {off > 0 && (
                        <View style={styles.offBadge}>
                          <Text style={styles.offText}>{off}% OFF</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.productName} numberOfLines={1}>{p.name}</Text>
                    <View style={styles.priceRow}>
                      <Text style={styles.price}>₹{p.price}</Text>
                      <Text style={styles.mrp}>₹{p.mrp}</Text>
                    </View>
                    <Text style={styles.unit}>/{p.unit}</Text>
                    <Text style={styles.shopName} numberOfLines={1}>🏪 {shop?.name}</Text>
                    <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(p.id)}>
                      <Text style={styles.addBtnText}>+ {tr("cust_add", lang)}</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>
          </>
        )}

        {/* Nearby shops */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🏘️ {tr("cust_nearby_shops", lang)}</Text>
        </View>
        <View style={{ gap: SPACING.sm }}>
          {SHOPS.slice(0, 4).map((s) => (
            <View key={s.id} style={styles.shopRow}>
              <View style={[styles.shopIcon, { backgroundColor: s.color + "22" }]}>
                <Text style={{ fontSize: 28 }}>{s.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.shopRowName}>{s.name}</Text>
                <Text style={styles.shopRowSub}>
                  ⭐ {s.rating} · {s.distance_km} {tr("cust_km_away", lang)} · {s.delivery_min} {tr("cust_min_delivery", lang)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={COLORS.textMuted} />
            </View>
          ))}
        </View>

        {/* Trending */}
        {trending.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🔥 {tr("cust_trending", lang)}</Text>
            </View>
            <View style={styles.gridProducts}>
              {trending.map((p) => {
                const shop = shopById(p.shop_id);
                return (
                  <View key={p.id} style={styles.gridCard}>
                    <View style={[styles.gridEmoji, { backgroundColor: "#FFE9D6" }]}>
                      <Text style={{ fontSize: 40 }}>{p.emoji}</Text>
                    </View>
                    <Text style={styles.productName} numberOfLines={1}>{p.name}</Text>
                    <View style={styles.priceRow}>
                      <Text style={styles.price}>₹{p.price}</Text>
                      <Text style={styles.unit}>/{p.unit}</Text>
                    </View>
                    <Text style={styles.shopName} numberOfLines={1}>🏪 {shop?.name}</Text>
                    <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(p.id)}>
                      <Text style={styles.addBtnText}>+ {tr("cust_add", lang)}</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerTop: { flexDirection: "row", alignItems: "center", marginBottom: SPACING.md },
  deliverLabel: { color: "rgba(255,255,255,0.9)", fontSize: 11, fontWeight: "600" },
  deliverAddr: { color: "#fff", fontSize: 15, fontWeight: "800", marginTop: 2 },
  iconBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  searchBar: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#fff", borderRadius: RADIUS.pill, paddingHorizontal: 16, height: 48,
  },
  searchPlaceholder: { flex: 1, color: COLORS.textMuted, fontSize: 15 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 60 },
  banner: {
    width: 280, height: 110, borderRadius: RADIUS.lg, padding: SPACING.lg,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  bannerTitle: { fontSize: 19, fontWeight: "800", color: "#fff" },
  bannerSub: { fontSize: 13, color: "rgba(255,255,255,0.95)", marginTop: 4 },
  bannerEmoji: { fontSize: 56 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: SPACING.sm },
  sectionTitle: { ...TYPE.h3 },
  viewAll: { color: "#FF7A1F", fontWeight: "700", fontSize: 14 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm },
  catItem: { width: "22%", alignItems: "center", gap: 6 },
  catCircle: {
    width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center",
  },
  catLabel: { fontSize: 12, fontWeight: "600", color: COLORS.textPrimary, textAlign: "center" },
  productCard: {
    width: 160, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border, gap: 4,
  },
  productEmoji: {
    height: 100, borderRadius: RADIUS.md, alignItems: "center", justifyContent: "center", marginBottom: 6,
    position: "relative",
  },
  offBadge: {
    position: "absolute", top: 6, left: 6, backgroundColor: "#E53935",
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4,
  },
  offText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  productName: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 6 },
  price: { fontSize: 16, fontWeight: "800", color: COLORS.textPrimary },
  mrp: { fontSize: 12, color: COLORS.textMuted, textDecorationLine: "line-through" },
  unit: { fontSize: 11, color: COLORS.textSecondary },
  shopName: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  addBtn: {
    backgroundColor: "#FFE9D6", borderColor: "#FF7A1F", borderWidth: 1.5,
    paddingVertical: 8, borderRadius: RADIUS.md, alignItems: "center", marginTop: 6,
  },
  addBtnText: { color: "#FF7A1F", fontWeight: "800", fontSize: 13 },
  shopRow: {
    flexDirection: "row", alignItems: "center", gap: SPACING.md,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  shopIcon: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  shopRowName: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary },
  shopRowSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  gridProducts: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm },
  gridCard: {
    width: "48%", backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border, gap: 4,
  },
  gridEmoji: { height: 100, borderRadius: RADIUS.md, alignItems: "center", justifyContent: "center", marginBottom: 6 },
});
