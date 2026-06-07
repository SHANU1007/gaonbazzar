// Products screen: list + add/edit/delete via bottom sheet. Low-stock highlight.
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { apiDelete, apiGet, apiPost, apiPut } from "@/src/api";
import { ExcelButton } from "@/src/components/ExcelButton";
import { Header } from "@/src/components/Header";
import { useToast } from "@/src/components/Toast";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock_qty: number;
  unit: string;
  low_stock_threshold: number;
};

const CATEGORIES = ["सब", "अनाज", "दाल", "तेल", "मसाला", "पेय", "अन्य"];

export default function ProductsScreen() {
  const { lang } = useStore();
  const toast = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [cat, setCat] = useState("सब");
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await apiGet<{ items: Product[]; low_stock: Product[] }>("/products");
      setItems(r.items);
      setLowStock(r.low_stock);
    } catch (e: any) {
      toast.show(e.message, "error");
    }
  }, [toast]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const openAdd = () => { setEditing(null); setOpen(true); };
  const openEdit = (p: Product) => { setEditing(p); setOpen(true); };

  const onDelete = async (p: Product) => {
    try {
      await apiDelete(`/products/${p.id}`);
      toast.show(tr("saved", lang), "success");
      load();
    } catch (e: any) {
      toast.show(e.message, "error");
    }
  };

  const visible = cat === "सब" ? items : items.filter((p) => p.category === cat);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("products", lang)} />
      <View style={styles.chipRow} testID="category-chips-row">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, cat === c && styles.chipActive]}
              onPress={() => setCat(c)}
              testID={`cat-chip-${c}`}
            >
              <Text style={[styles.chipText, cat === c && styles.chipTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {lowStock.length > 0 && (
        <View style={styles.alertBanner} testID="low-stock-banner">
          <Ionicons name="warning" size={20} color={COLORS.danger} />
          <Text style={styles.alertText}>
            ⚠️ {lowStock.length} सामान कम स्टॉक में हैं
          </Text>
        </View>
      )}

      <FlatList
        data={visible}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 200, gap: SPACING.sm }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty} testID="products-empty">
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyText}>{tr("empty_products", lang)}</Text>
          </View>
        }
        renderItem={({ item }) => {
          const low = item.stock_qty <= item.low_stock_threshold;
          return (
            <View style={[styles.row, low && styles.rowLow]} testID={`product-row-${item.id}`}>
              <View style={[styles.rowIcon, { backgroundColor: low ? "#FFEBEE" : "#F5A62322" }]}>
                <Ionicons name={low ? "alert-circle" : "cube"} size={24} color={low ? COLORS.danger : COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowName}>{item.name}</Text>
                <Text style={styles.rowMeta}>
                  ₹{item.price} / {item.unit}  •  स्टॉक: {item.stock_qty} {item.unit}
                </Text>
              </View>
              <TouchableOpacity onPress={() => openEdit(item)} style={styles.miniBtn} testID={`product-edit-${item.id}`}>
                <Ionicons name="create" size={20} color={COLORS.secondary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onDelete(item)} style={styles.miniBtn} testID={`product-del-${item.id}`}>
                <Ionicons name="trash" size={20} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          );
        }}
      />

      <View style={styles.footerActions}>
        <ExcelButton compact />
        <TouchableOpacity style={styles.fab} onPress={openAdd} testID="add-product-fab">
          <Ionicons name="add" size={32} color={COLORS.primaryFg} />
        </TouchableOpacity>
      </View>

      <ProductSheet
        visible={open}
        product={editing}
        onClose={() => setOpen(false)}
        onSaved={() => { setOpen(false); load(); toast.show(tr("saved", lang), "success"); }}
      />
    </View>
  );
}

function ProductSheet({
  visible, product, onClose, onSaved,
}: {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { lang } = useStore();
  const [name, setName] = useState(product?.name || "");
  const [price, setPrice] = useState(product?.price?.toString() || "");
  const [stock, setStock] = useState(product?.stock_qty?.toString() || "");
  const [unit, setUnit] = useState(product?.unit || "kg");
  const [category, setCategory] = useState(product?.category || "अन्य");
  const [threshold, setThreshold] = useState(product?.low_stock_threshold?.toString() || "5");

  // Reset when product changes (or sheet opens fresh)
  useEffect(() => {
    if (!visible) return;
    if (product) {
      setName(product.name);
      setPrice(String(product.price));
      setStock(String(product.stock_qty));
      setUnit(product.unit);
      setCategory(product.category);
      setThreshold(String(product.low_stock_threshold));
    } else {
      setName(""); setPrice(""); setStock(""); setUnit("kg");
      setCategory("अन्य"); setThreshold("5");
    }
  }, [product, visible]);

  const save = async () => {
    if (!name.trim() || !price) return;
    const body = {
      name: name.trim(),
      category,
      price: parseFloat(price) || 0,
      stock_qty: parseFloat(stock) || 0,
      unit,
      low_stock_threshold: parseFloat(threshold) || 5,
    };
    if (product) {
      await apiPut(`/products/${product.id}`, body);
    } else {
      await apiPost(`/products`, body);
    }
    onSaved();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.sheetTitle}>
                {product ? "✏️ " + tr("edit", lang) : "➕ " + tr("add_product", lang)}
              </Text>
              <Field label={tr("product_name", lang)} value={name} onChange={setName} testID="prod-name" placeholder="अरहर दाल" />
              <View style={{ flexDirection: "row", gap: SPACING.sm }}>
                <View style={{ flex: 2 }}>
                  <Field label={tr("price", lang)} value={price} onChange={setPrice} keyboardType="numeric" testID="prod-price" />
                </View>
                <View style={{ flex: 2 }}>
                  <Field label={tr("qty", lang)} value={stock} onChange={setStock} keyboardType="numeric" testID="prod-stock" />
                </View>
                <View style={{ flex: 1.4 }}>
                  <Field label={tr("unit", lang)} value={unit} onChange={setUnit} testID="prod-unit" />
                </View>
              </View>
              <View style={{ marginTop: 8 }}>
                <Text style={styles.fieldLabel}>{tr("category", lang)}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {["अनाज", "दाल", "तेल", "मसाला", "पेय", "अन्य"].map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.catChip, category === c && styles.catChipActive]}
                      onPress={() => setCategory(c)}
                      testID={`prod-cat-${c}`}
                    >
                      <Text style={[styles.catChipText, category === c && styles.catChipTextActive]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <Field label="कम स्टॉक चेतावनी" value={threshold} onChange={setThreshold} keyboardType="numeric" testID="prod-threshold" />
              <View style={styles.sheetActions}>
                <TouchableOpacity style={styles.btnGhost} onPress={onClose} testID="prod-cancel">
                  <Text style={styles.btnGhostText}>{tr("cancel", lang)}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnSave} onPress={save} testID="prod-save">
                  <Text style={styles.btnSaveText}>{tr("save", lang)}</Text>
                </TouchableOpacity>
              </View>
              <SafeAreaView edges={["bottom"]} />
            </ScrollView>
          </KeyboardAvoidingView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function Field({
  label, value, onChange, placeholder, keyboardType, testID,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: any;
  testID?: string;
}) {
  return (
    <View style={{ marginTop: 8 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={keyboardType}
        testID={testID}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chipRow: { height: 56, backgroundColor: COLORS.background, justifyContent: "center" },
  chipScroll: { paddingHorizontal: SPACING.lg, gap: 8, alignItems: "center" },
  chip: {
    height: 36, flexShrink: 0, paddingHorizontal: 16, borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: "center", justifyContent: "center",
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontWeight: "600", color: COLORS.textSecondary, fontSize: 14 },
  chipTextActive: { color: COLORS.primaryFg, fontWeight: "800" },
  alertBanner: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: "#FFEBEE", padding: 12,
    marginHorizontal: SPACING.lg, marginBottom: SPACING.sm,
    borderRadius: RADIUS.md, borderLeftWidth: 4, borderLeftColor: COLORS.danger,
  },
  alertText: { color: COLORS.danger, fontWeight: "700", flex: 1 },
  row: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: COLORS.surface, padding: 14, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  rowLow: { borderColor: COLORS.danger, backgroundColor: "#FFF8F8" },
  rowIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  rowName: { ...TYPE.body, fontWeight: "700", color: COLORS.textPrimary },
  rowMeta: { ...TYPE.small, marginTop: 2 },
  miniBtn: { padding: 8, borderRadius: RADIUS.sm, backgroundColor: COLORS.surfaceAlt },
  empty: { alignItems: "center", padding: 40 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { ...TYPE.body, color: COLORS.textSecondary, textAlign: "center", marginTop: 12 },
  footerActions: {
    position: "absolute", bottom: 24, left: SPACING.lg, right: SPACING.lg,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  },
  fab: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.primary,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: COLORS.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: SPACING.lg, maxHeight: "92%",
  },
  sheetTitle: { ...TYPE.h2, marginBottom: SPACING.sm },
  fieldLabel: { fontWeight: "700", color: COLORS.textPrimary, fontSize: 14, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    padding: 12, fontSize: 16, backgroundColor: COLORS.surfaceAlt, minHeight: 48,
    color: COLORS.textPrimary,
  },
  catChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.pill,
    borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface,
  },
  catChipActive: { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  catChipText: { color: COLORS.textPrimary, fontWeight: "600", fontSize: 14 },
  catChipTextActive: { color: "#fff" },
  sheetActions: { flexDirection: "row", gap: SPACING.sm, marginTop: SPACING.lg },
  btnGhost: { flex: 1, padding: 14, borderRadius: RADIUS.md, alignItems: "center", borderWidth: 1.5, borderColor: COLORS.border },
  btnGhostText: { fontWeight: "700", color: COLORS.textSecondary, fontSize: 16 },
  btnSave: { flex: 2, padding: 14, borderRadius: RADIUS.md, alignItems: "center", backgroundColor: COLORS.primary },
  btnSaveText: { fontWeight: "800", color: COLORS.primaryFg, fontSize: 16 },
});
