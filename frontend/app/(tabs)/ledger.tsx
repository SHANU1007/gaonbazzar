// Ledger (Udhar Bahi Khata): customers with outstanding udhar + WhatsApp reminder + repayment.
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

type Customer = {
  id: string;
  name: string;
  phone?: string;
  village?: string;
  udhar_balance: number;
  udhar_limit: number;
  last_purchase?: string | null;
};

export default function LedgerScreen() {
  const { lang, user } = useStore();
  const toast = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<"udhar" | "all">("udhar");
  const [addOpen, setAddOpen] = useState(false);
  const [repayCust, setRepayCust] = useState<Customer | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await apiGet<{ items: Customer[]; total_udhar: number }>("/customers");
      setCustomers(r.items);
    } catch (e: any) { toast.show(e.message, "error"); }
  }, [toast]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const visible = tab === "udhar" ? customers.filter((c) => c.udhar_balance > 0) : customers;
  const totalUdhar = customers.reduce((s, c) => s + c.udhar_balance, 0);

  const remind = (c: Customer) => {
    const msg = `Namaste ${c.name} ji 🙏\n\n${user?.shop_name || "Gaon Bazaar"} se message hai. Aapka ₹${c.udhar_balance.toFixed(0)} udhar baki hai. Jab time mile, dukaan par aa jayein. 🙏\n\nDhanyavaad!`;
    const phone = (c.phone || "").replace(/\D/g, "");
    const url = phone
      ? `whatsapp://send?phone=${phone.length === 10 ? "91" + phone : phone}&text=${encodeURIComponent(msg)}`
      : `whatsapp://send?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url).catch(() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`));
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("ledger", lang)} subtitle={`कुल उधार: ₹${totalUdhar.toFixed(0)}`} />

      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, tab === "udhar" && styles.tabActive]}
          onPress={() => setTab("udhar")}
          testID="ledger-tab-udhar"
        >
          <Ionicons name="time" size={16} color={tab === "udhar" ? COLORS.primaryFg : COLORS.textSecondary} />
          <Text style={[styles.tabText, tab === "udhar" && styles.tabTextActive]}>उधार ({customers.filter(c => c.udhar_balance > 0).length})</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === "all" && styles.tabActive]}
          onPress={() => setTab("all")}
          testID="ledger-tab-all"
        >
          <Ionicons name="people" size={16} color={tab === "all" ? COLORS.primaryFg : COLORS.textSecondary} />
          <Text style={[styles.tabText, tab === "all" && styles.tabTextActive]}>सब ({customers.length})</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={visible}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 200, gap: SPACING.sm }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty} testID="ledger-empty">
            <Text style={styles.emptyEmoji}>{tab === "udhar" ? "✓" : "👥"}</Text>
            <Text style={styles.emptyText}>{tr("empty_customers", lang)}</Text>
          </View>
        }
        renderItem={({ item }) => {
          const over = item.udhar_balance > item.udhar_limit;
          return (
            <View style={[styles.custCard, over && styles.custCardOver]} testID={`cust-${item.id}`}>
              <View style={styles.custHead}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.custName}>{item.name}</Text>
                  {item.village ? <Text style={styles.custMeta}>🏘️ {item.village}</Text> : null}
                  {item.phone ? <Text style={styles.custMeta}>📞 {item.phone}</Text> : null}
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.udharLabel}>{tr("balance", lang)}</Text>
                  <Text style={[styles.udharAmt, item.udhar_balance > 0 ? { color: COLORS.danger } : { color: COLORS.success }]}>
                    ₹{item.udhar_balance.toFixed(0)}
                  </Text>
                </View>
              </View>
              {over && <Text style={styles.overLimit}>⚠️ उधार सीमा से ऊपर (₹{item.udhar_limit})</Text>}
              {item.udhar_balance > 0 && (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.remindBtn} onPress={() => remind(item)} testID={`cust-remind-${item.id}`}>
                    <Ionicons name="logo-whatsapp" size={16} color="#fff" />
                    <Text style={styles.remindText}>{tr("remind", lang)}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.repayBtn} onPress={() => setRepayCust(item)} testID={`cust-repay-${item.id}`}>
                    <Ionicons name="cash" size={16} color={COLORS.primaryFg} />
                    <Text style={styles.repayText}>{tr("add_repayment", lang)}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />

      <View style={styles.footerActions}>
        <ExcelButton compact />
        <TouchableOpacity style={styles.fab} onPress={() => setAddOpen(true)} testID="add-customer-fab">
          <Ionicons name="person-add" size={26} color={COLORS.primaryFg} />
        </TouchableOpacity>
      </View>

      <AddCustomerSheet visible={addOpen} onClose={() => setAddOpen(false)} onSaved={() => { setAddOpen(false); load(); toast.show(tr("saved", lang), "success"); }} />
      <RepaymentSheet
        customer={repayCust}
        onClose={() => setRepayCust(null)}
        onSaved={() => { setRepayCust(null); load(); toast.show("उधार चुकता हुआ ✓", "success"); }}
      />
    </View>
  );
}

function AddCustomerSheet({ visible, onClose, onSaved }: { visible: boolean; onClose: () => void; onSaved: () => void }) {
  const { lang } = useStore();
  const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [village, setVillage] = useState(""); const [limit, setLimit] = useState("5000");
  const save = async () => {
    if (!name.trim()) return;
    await apiPost("/customers", {
      name: name.trim(), phone: phone || null, village: village || null,
      udhar_limit: parseFloat(limit) || 5000,
    });
    setName(""); setPhone(""); setVillage(""); setLimit("5000");
    onSaved();
  };
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <Text style={styles.sheetTitle}>👤 {tr("add_customer", lang)}</Text>
            <Text style={styles.fieldLabel}>{tr("name_label", lang)}</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="राम लाल" placeholderTextColor={COLORS.textMuted} testID="cust-add-name" />
            <Text style={styles.fieldLabel}>📞 {tr("phone_label", lang)}</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="9876543210" keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} testID="cust-add-phone" />
            <Text style={styles.fieldLabel}>🏘️ {tr("village", lang)}</Text>
            <TextInput style={styles.input} value={village} onChangeText={setVillage} placeholder="रामपुर" placeholderTextColor={COLORS.textMuted} testID="cust-add-village" />
            <Text style={styles.fieldLabel}>उधार सीमा (₹)</Text>
            <TextInput style={styles.input} value={limit} onChangeText={setLimit} keyboardType="numeric" testID="cust-add-limit" />
            <View style={styles.sheetActions}>
              <TouchableOpacity style={styles.btnGhost} onPress={onClose} testID="cust-add-cancel"><Text style={styles.btnGhostText}>{tr("cancel", lang)}</Text></TouchableOpacity>
              <TouchableOpacity style={styles.btnSave} onPress={save} testID="cust-add-save"><Text style={styles.btnSaveText}>{tr("save", lang)}</Text></TouchableOpacity>
            </View>
            <SafeAreaView edges={["bottom"]} />
          </KeyboardAvoidingView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function RepaymentSheet({ customer, onClose, onSaved }: { customer: Customer | null; onClose: () => void; onSaved: () => void }) {
  const { lang } = useStore();
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState("cash");
  const save = async () => {
    if (!customer || !amount) return;
    await apiPost(`/customers/${customer.id}/repayment`, {
      amount: parseFloat(amount), payment_mode: mode,
    });
    setAmount("");
    onSaved();
  };
  return (
    <Modal visible={!!customer} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <Text style={styles.sheetTitle}>💰 {tr("add_repayment", lang)}</Text>
            <Text style={styles.fieldLabel}>{customer?.name}</Text>
            <Text style={styles.balanceShow}>बाकी उधार: ₹{customer?.udhar_balance.toFixed(2)}</Text>
            <Text style={styles.fieldLabel}>कितना दिया (₹)?</Text>
            <TextInput style={[styles.input, { fontSize: 24, textAlign: "center" }]} value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="0" placeholderTextColor={COLORS.textMuted} testID="repay-amount" />
            <Text style={styles.fieldLabel}>{tr("payment_mode", lang)}</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {["cash", "upi"].map((m) => (
                <TouchableOpacity key={m} style={[styles.payChip, mode === m && styles.payChipActive]} onPress={() => setMode(m)} testID={`repay-mode-${m}`}>
                  <Text style={[styles.payChipText, mode === m && { color: COLORS.primaryFg, fontWeight: "800" }]}>{tr(m as any, lang)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.sheetActions}>
              <TouchableOpacity style={styles.btnGhost} onPress={onClose} testID="repay-cancel"><Text style={styles.btnGhostText}>{tr("cancel", lang)}</Text></TouchableOpacity>
              <TouchableOpacity style={styles.btnSave} onPress={save} testID="repay-save"><Text style={styles.btnSaveText}>{tr("save", lang)}</Text></TouchableOpacity>
            </View>
            <SafeAreaView edges={["bottom"]} />
          </KeyboardAvoidingView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  tabRow: { flexDirection: "row", gap: 8, padding: SPACING.md, paddingBottom: 0 },
  tab: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    paddingVertical: 12, borderRadius: RADIUS.md, backgroundColor: COLORS.surface,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontWeight: "700", color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.primaryFg },
  empty: { alignItems: "center", padding: 40 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { ...TYPE.body, color: COLORS.textSecondary, textAlign: "center", marginTop: 12 },
  custCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border, gap: 8,
  },
  custCardOver: { borderColor: COLORS.danger, backgroundColor: "#FFF8F8" },
  custHead: { flexDirection: "row", gap: 12, alignItems: "center" },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.secondary,
    alignItems: "center", justifyContent: "center",
  },
  avatarText: { color: "#fff", fontWeight: "800", fontSize: 20 },
  custName: { fontSize: 17, fontWeight: "800", color: COLORS.textPrimary },
  custMeta: { ...TYPE.small, marginTop: 2 },
  udharLabel: { ...TYPE.small },
  udharAmt: { fontSize: 20, fontWeight: "800" },
  overLimit: { color: COLORS.danger, fontWeight: "700", fontSize: 13 },
  actionRow: { flexDirection: "row", gap: 8, marginTop: 4 },
  remindBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    backgroundColor: "#25D366", paddingVertical: 12, borderRadius: RADIUS.md,
  },
  remindText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  repayBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    backgroundColor: COLORS.primary, paddingVertical: 12, borderRadius: RADIUS.md,
  },
  repayText: { color: COLORS.primaryFg, fontWeight: "800", fontSize: 14 },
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
  sheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, maxHeight: "94%" },
  sheetTitle: { ...TYPE.h2, marginBottom: SPACING.sm },
  fieldLabel: { fontWeight: "700", color: COLORS.textPrimary, fontSize: 14, marginBottom: 6, marginTop: 8 },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 12, fontSize: 16, backgroundColor: COLORS.surfaceAlt, minHeight: 48, color: COLORS.textPrimary },
  balanceShow: { fontSize: 18, fontWeight: "700", color: COLORS.danger, textAlign: "center", marginVertical: 8 },
  payChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.pill, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  payChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  payChipText: { fontWeight: "600", color: COLORS.textPrimary },
  sheetActions: { flexDirection: "row", gap: SPACING.sm, marginTop: SPACING.lg },
  btnGhost: { flex: 1, padding: 14, borderRadius: RADIUS.md, alignItems: "center", borderWidth: 1.5, borderColor: COLORS.border },
  btnGhostText: { fontWeight: "700", color: COLORS.textSecondary, fontSize: 16 },
  btnSave: { flex: 2, padding: 14, borderRadius: RADIUS.md, alignItems: "center", backgroundColor: COLORS.primary },
  btnSaveText: { fontWeight: "800", color: COLORS.primaryFg, fontSize: 16 },
});
