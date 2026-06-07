// Billing: create new bill with items, GST, payment mode, customer select, WhatsApp share.
// Also lists recent bills.
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Linking,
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

import { apiGet, apiPost } from "@/src/api";
import { ExcelButton } from "@/src/components/ExcelButton";
import { Header } from "@/src/components/Header";
import { useToast } from "@/src/components/Toast";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

type Product = { id: string; name: string; price: number; unit: string };
type Customer = { id: string; name: string; phone?: string };
type BillItem = { product_name: string; qty: number; unit_price: number; unit: string };
type Bill = {
  id: string; bill_no: string; customer_name: string; items: BillItem[];
  subtotal: number; gst_percent: number; gst_amount: number; total: number;
  payment_mode: string; amount_paid: number; udhar_amount: number;
  created_at: string; notes?: string;
};

const PAY_MODES = [
  { key: "cash", icon: "cash", color: "#4CAF50" },
  { key: "upi", icon: "phone-portrait", color: "#2196F3" },
  { key: "udhar", icon: "time", color: "#FF9800" },
  { key: "partial", icon: "pie-chart", color: "#9C27B0" },
  { key: "barter", icon: "swap-horizontal", color: "#795548" },
];

export default function BillingScreen() {
  const { lang, user } = useStore();
  const toast = useToast();
  const [bills, setBills] = useState<Bill[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const load = useCallback(async () => {
    try {
      const [b, p, c] = await Promise.all([
        apiGet<{ items: Bill[] }>("/bills"),
        apiGet<{ items: Product[] }>("/products"),
        apiGet<{ items: Customer[] }>("/customers"),
      ]);
      setBills(b.items);
      setProducts(p.items);
      setCustomers(c.items);
    } catch (e: any) { toast.show(e.message, "error"); }
  }, [toast]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const shareWhatsApp = (b: Bill) => {
    const lines = [
      `🧾 *${user?.shop_name || "Gaon Bazaar"}*`,
      `Raseed: ${b.bill_no}`,
      `Date: ${new Date(b.created_at).toLocaleDateString("en-IN")}`,
      `Grahak: ${b.customer_name}`,
      ``,
      ...b.items.map(i => `• ${i.product_name}  ${i.qty} ${i.unit} × ₹${i.unit_price} = ₹${(i.qty * i.unit_price).toFixed(0)}`),
      ``,
      `Sub-total: ₹${b.subtotal.toFixed(2)}`,
      b.gst_amount > 0 ? `GST (${b.gst_percent}%): ₹${b.gst_amount.toFixed(2)}` : "",
      `*Total: ₹${b.total.toFixed(2)}*`,
      `Bhugtaan: ${b.payment_mode.toUpperCase()}`,
      b.udhar_amount > 0 ? `Udhar baki: ₹${b.udhar_amount.toFixed(2)}` : "",
      ``,
      `🙏 Aapka dhanyavaad! 🌾`,
    ].filter(Boolean).join("\n");
    const url = `whatsapp://send?text=${encodeURIComponent(lines)}`;
    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://wa.me/?text=${encodeURIComponent(lines)}`);
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("billing", lang)} />
      <FlatList
        data={bills}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 200, gap: SPACING.sm }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty} testID="bills-empty">
            <Text style={styles.emptyEmoji}>🧾</Text>
            <Text style={styles.emptyText}>{tr("empty_bills", lang)}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.billCard} testID={`bill-${item.id}`}>
            <View style={styles.billHead}>
              <View style={{ flex: 1 }}>
                <Text style={styles.billNo}>{item.bill_no}</Text>
                <Text style={styles.billMeta}>
                  {item.customer_name} • {new Date(item.created_at).toLocaleDateString("en-IN")}
                </Text>
              </View>
              <View style={[styles.payBadge, { backgroundColor: item.udhar_amount > 0 ? "#FFF3E0" : "#E8F5E9" }]}>
                <Text style={[styles.payBadgeText, { color: item.udhar_amount > 0 ? "#E65100" : COLORS.success }]}>
                  {item.payment_mode.toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.billItems} numberOfLines={2}>
              {item.items.map((i) => `${i.product_name} x${i.qty}`).join(", ")}
            </Text>
            <View style={styles.billFoot}>
              <Text style={styles.billTotal}>₹{item.total.toFixed(2)}</Text>
              <TouchableOpacity
                onPress={() => shareWhatsApp(item)}
                style={styles.waBtn}
                testID={`bill-share-${item.id}`}
              >
                <Ionicons name="logo-whatsapp" size={18} color="#fff" />
                <Text style={styles.waBtnText}>WhatsApp</Text>
              </TouchableOpacity>
            </View>
            {item.udhar_amount > 0 && (
              <Text style={styles.udharNote}>⚠️ Udhar baki: ₹{item.udhar_amount.toFixed(2)}</Text>
            )}
          </View>
        )}
      />

      <View style={styles.footerActions}>
        <ExcelButton compact />
        <TouchableOpacity style={styles.fab} onPress={() => setOpen(true)} testID="new-bill-fab">
          <Ionicons name="add" size={32} color={COLORS.primaryFg} />
        </TouchableOpacity>
      </View>

      <NewBillSheet
        visible={open}
        onClose={() => setOpen(false)}
        products={products}
        customers={customers}
        onCreated={(b) => {
          setOpen(false);
          load();
          toast.show(`Raseed ${b.bill_no} ✓`, "success");
        }}
      />
    </View>
  );
}

function NewBillSheet({
  visible, onClose, products, customers, onCreated,
}: {
  visible: boolean;
  onClose: () => void;
  products: Product[];
  customers: Customer[];
  onCreated: (b: Bill) => void;
}) {
  const { lang } = useStore();
  const toast = useToast();
  const [items, setItems] = useState<BillItem[]>([]);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [payMode, setPayMode] = useState("cash");
  const [gst, setGst] = useState("0");
  const [amountPaid, setAmountPaid] = useState("");
  const [productPickerOpen, setProductPickerOpen] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.qty * i.unit_price, 0);
  const gstAmount = subtotal * (parseFloat(gst) || 0) / 100;
  const total = subtotal + gstAmount;

  const addProduct = (p: Product) => {
    setItems((cur) => [...cur, { product_name: p.name, qty: 1, unit_price: p.price, unit: p.unit }]);
    setProductPickerOpen(false);
  };

  const updateItem = (idx: number, patch: Partial<BillItem>) => {
    setItems((cur) => cur.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const removeItem = (idx: number) => setItems((cur) => cur.filter((_, i) => i !== idx));

  const reset = () => {
    setItems([]); setCustomer(null); setCustomerName("");
    setPayMode("cash"); setGst("0"); setAmountPaid("");
  };

  const create = async () => {
    if (items.length === 0) {
      toast.show("Pehle saman jodein", "error");
      return;
    }
    try {
      const body = {
        customer_id: customer?.id,
        customer_name: customer?.name || customerName || "Walk-in",
        items,
        payment_mode: payMode,
        amount_paid: payMode === "partial" ? parseFloat(amountPaid) || 0 : 0,
        gst_percent: parseFloat(gst) || 0,
      };
      const bill = await apiPost<Bill>("/bills", body);
      reset();
      onCreated(bill);
    } catch (e: any) {
      toast.show(e.message, "error");
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={styles.sheetTitle}>🧾 {tr("new_bill", lang)}</Text>

              {/* Customer */}
              <Text style={styles.fieldLabel}>👤 {tr("customer", lang)}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                <TouchableOpacity
                  style={[styles.custChip, !customer && styles.custChipActive]}
                  onPress={() => setCustomer(null)}
                  testID="cust-walkin"
                >
                  <Text style={[styles.custChipText, !customer && styles.custChipTextActive]}>{tr("walk_in", lang)}</Text>
                </TouchableOpacity>
                {customers.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.custChip, customer?.id === c.id && styles.custChipActive]}
                    onPress={() => setCustomer(c)}
                    testID={`cust-chip-${c.id}`}
                  >
                    <Text style={[styles.custChipText, customer?.id === c.id && styles.custChipTextActive]}>{c.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {!customer && (
                <TextInput
                  style={[styles.input, { marginTop: 8 }]}
                  placeholder="Naam (optional)"
                  placeholderTextColor={COLORS.textMuted}
                  value={customerName}
                  onChangeText={setCustomerName}
                  testID="cust-name-input"
                />
              )}

              {/* Items */}
              <View style={styles.itemsHeader}>
                <Text style={styles.fieldLabel}>📦 Saman</Text>
                <TouchableOpacity
                  onPress={() => setProductPickerOpen(true)}
                  style={styles.addItemBtn}
                  testID="add-bill-item"
                >
                  <Ionicons name="add-circle" size={20} color={COLORS.primaryFg} />
                  <Text style={styles.addItemText}>{tr("add_item", lang)}</Text>
                </TouchableOpacity>
              </View>

              {items.length === 0 ? (
                <Text style={styles.emptyItems}>Koi saman nahi joda. ☝️ Upar tap karke jodein.</Text>
              ) : (
                items.map((it, idx) => (
                  <View key={idx} style={styles.billItemRow} testID={`bill-item-${idx}`}>
                    <View style={{ flex: 2 }}>
                      <Text style={styles.itemName}>{it.product_name}</Text>
                      <Text style={styles.itemMeta}>₹{it.unit_price}/{it.unit}</Text>
                    </View>
                    <TextInput
                      style={styles.qtyInput}
                      keyboardType="numeric"
                      value={String(it.qty)}
                      onChangeText={(v) => updateItem(idx, { qty: parseFloat(v) || 0 })}
                      testID={`bill-item-qty-${idx}`}
                    />
                    <Text style={styles.itemTotal}>₹{(it.qty * it.unit_price).toFixed(0)}</Text>
                    <TouchableOpacity onPress={() => removeItem(idx)} testID={`bill-item-del-${idx}`}>
                      <Ionicons name="close-circle" size={22} color={COLORS.danger} />
                    </TouchableOpacity>
                  </View>
                ))
              )}

              {/* Payment Mode */}
              <Text style={[styles.fieldLabel, { marginTop: 16 }]}>💰 {tr("payment_mode", lang)}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {PAY_MODES.map((m) => (
                  <TouchableOpacity
                    key={m.key}
                    style={[styles.payChip, payMode === m.key && { borderColor: m.color, backgroundColor: m.color + "22" }]}
                    onPress={() => setPayMode(m.key)}
                    testID={`pay-mode-${m.key}`}
                  >
                    <Ionicons name={m.icon as any} size={18} color={m.color} />
                    <Text style={[styles.payChipText, payMode === m.key && { color: m.color, fontWeight: "800" }]}>
                      {tr(m.key as any, lang)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {payMode === "partial" && (
                <View style={{ marginTop: 8 }}>
                  <Text style={styles.fieldLabel}>{tr("amount_paid", lang)}</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={amountPaid}
                    onChangeText={setAmountPaid}
                    placeholder="₹"
                    testID="amount-paid"
                  />
                </View>
              )}

              <View style={{ flexDirection: "row", gap: SPACING.sm, marginTop: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>{tr("gst", lang)}</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={gst}
                    onChangeText={setGst}
                    testID="gst-input"
                  />
                </View>
              </View>

              {/* Totals */}
              <View style={styles.totalsBox}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>{tr("subtotal", lang)}</Text>
                  <Text style={styles.totalValue}>₹{subtotal.toFixed(2)}</Text>
                </View>
                {gstAmount > 0 && (
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>GST</Text>
                    <Text style={styles.totalValue}>₹{gstAmount.toFixed(2)}</Text>
                  </View>
                )}
                <View style={[styles.totalRow, styles.grandRow]}>
                  <Text style={styles.grandLabel}>{tr("total", lang)}</Text>
                  <Text style={styles.grandValue}>₹{total.toFixed(2)}</Text>
                </View>
              </View>

              <View style={styles.sheetActions}>
                <TouchableOpacity style={styles.btnGhost} onPress={onClose} testID="bill-cancel">
                  <Text style={styles.btnGhostText}>{tr("cancel", lang)}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnSave} onPress={create} testID="bill-create">
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.primaryFg} />
                  <Text style={styles.btnSaveText}>{tr("create_bill", lang)}</Text>
                </TouchableOpacity>
              </View>
              <SafeAreaView edges={["bottom"]} />
            </ScrollView>
          </KeyboardAvoidingView>

          {/* Product Picker */}
          <Modal visible={productPickerOpen} animationType="slide" transparent onRequestClose={() => setProductPickerOpen(false)}>
            <Pressable style={styles.backdrop} onPress={() => setProductPickerOpen(false)}>
              <Pressable style={[styles.sheet, { maxHeight: "70%" }]} onPress={(e) => e.stopPropagation()}>
                <Text style={styles.sheetTitle}>📦 Saman chunein</Text>
                {products.length === 0 ? (
                  <Text style={styles.emptyText}>Pehle Saman tab mein product jodein</Text>
                ) : (
                  <ScrollView>
                    {products.map((p) => (
                      <TouchableOpacity
                        key={p.id}
                        style={styles.productPickRow}
                        onPress={() => addProduct(p)}
                        testID={`pick-prod-${p.id}`}
                      >
                        <View>
                          <Text style={styles.itemName}>{p.name}</Text>
                          <Text style={styles.itemMeta}>₹{p.price}/{p.unit}</Text>
                        </View>
                        <Ionicons name="add-circle" size={28} color={COLORS.primary} />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </Pressable>
            </Pressable>
          </Modal>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: "center", padding: 40 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { ...TYPE.body, color: COLORS.textSecondary, textAlign: "center", marginTop: 12 },
  billCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border, gap: 8,
  },
  billHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  billNo: { fontSize: 16, fontWeight: "800", color: COLORS.textPrimary },
  billMeta: { ...TYPE.small, marginTop: 2 },
  payBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  payBadgeText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  billItems: { fontSize: 14, color: COLORS.textSecondary },
  billFoot: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
  billTotal: { fontSize: 20, fontWeight: "800", color: COLORS.primary },
  waBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: "#25D366", paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.pill,
  },
  waBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  udharNote: { color: COLORS.danger, fontWeight: "600", fontSize: 13, marginTop: 4 },
  footerActions: {
    position: "absolute", bottom: 24, left: SPACING.lg, right: SPACING.lg,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  },
  fab: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.primary,
    alignItems: "center", justifyContent: "center", elevation: 6,
    shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
  },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: COLORS.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: SPACING.lg, maxHeight: "94%",
  },
  sheetTitle: { ...TYPE.h2, marginBottom: SPACING.sm },
  fieldLabel: { fontWeight: "700", color: COLORS.textPrimary, fontSize: 14, marginBottom: 6, marginTop: 8 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    padding: 12, fontSize: 16, backgroundColor: COLORS.surfaceAlt, minHeight: 48,
    color: COLORS.textPrimary,
  },
  custChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.pill,
    borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface, flexShrink: 0,
  },
  custChipActive: { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  custChipText: { fontWeight: "600", fontSize: 14, color: COLORS.textPrimary },
  custChipTextActive: { color: "#fff" },
  itemsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  addItemBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: COLORS.primary, paddingVertical: 8, paddingHorizontal: 12, borderRadius: RADIUS.pill,
  },
  addItemText: { color: COLORS.primaryFg, fontWeight: "800", fontSize: 13 },
  emptyItems: { color: COLORS.textMuted, fontStyle: "italic", padding: 12, textAlign: "center" },
  billItemRow: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  itemName: { fontWeight: "700", color: COLORS.textPrimary, fontSize: 15 },
  itemMeta: { ...TYPE.small, marginTop: 2 },
  qtyInput: {
    width: 60, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.sm,
    padding: 8, textAlign: "center", fontWeight: "700", backgroundColor: COLORS.surfaceAlt,
  },
  itemTotal: { fontWeight: "800", color: COLORS.primary, minWidth: 70, textAlign: "right" },
  payChip: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: RADIUS.pill,
    borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface, flexShrink: 0,
  },
  payChipText: { fontWeight: "600", color: COLORS.textPrimary, fontSize: 13 },
  totalsBox: {
    backgroundColor: COLORS.surfaceAlt, padding: SPACING.md, borderRadius: RADIUS.md,
    marginTop: 16, gap: 6,
  },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  totalLabel: { color: COLORS.textSecondary, fontSize: 15 },
  totalValue: { fontWeight: "700", fontSize: 15, color: COLORS.textPrimary },
  grandRow: { paddingTop: 6, borderTopWidth: 1.5, borderTopColor: COLORS.border, marginTop: 4 },
  grandLabel: { fontWeight: "800", fontSize: 18, color: COLORS.secondary },
  grandValue: { fontWeight: "800", fontSize: 22, color: COLORS.primary },
  sheetActions: { flexDirection: "row", gap: SPACING.sm, marginTop: SPACING.lg },
  btnGhost: { flex: 1, padding: 14, borderRadius: RADIUS.md, alignItems: "center", borderWidth: 1.5, borderColor: COLORS.border },
  btnGhostText: { fontWeight: "700", color: COLORS.textSecondary, fontSize: 16 },
  btnSave: { flex: 2, padding: 14, borderRadius: RADIUS.md, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6, backgroundColor: COLORS.primary },
  btnSaveText: { fontWeight: "800", color: COLORS.primaryFg, fontSize: 16 },
  productPickRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
});
