// Transactions ledger: in/out list with running balance + filters + add txn sheet + WhatsApp daily summary share.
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

type Txn = {
  id: string;
  type: "in" | "out";
  amount: number;
  party?: string;
  party_type?: string;
  payment_mode: string;
  notes?: string;
  category?: string;
  created_at: string;
  running_balance?: number;
};

type Summary = { cash_in: number; cash_out: number; closing_balance: number };

const FILTERS = [
  { key: "all", label: "सब", icon: "list" },
  { key: "in", label: "आया", icon: "arrow-down" },
  { key: "out", label: "गया", icon: "arrow-up" },
];

export default function TransactionsScreen() {
  const { lang, user } = useStore();
  const toast = useToast();
  const [items, setItems] = useState<Txn[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, s] = await Promise.all([
        apiGet<{ items: Txn[] }>("/transactions"),
        apiGet<Summary>("/transactions/daily-summary"),
      ]);
      setItems(t.items);
      setSummary(s);
    } catch (e: any) { toast.show(e.message, "error"); }
  }, [toast]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const visible = filter === "all" ? items : items.filter((t) => t.type === filter);

  const shareDailyWA = () => {
    if (!summary) return;
    const date = new Date().toLocaleDateString("en-IN");
    const msg = [
      `📊 *${user?.shop_name || "Gaon Bazaar"} - Aaj ka Hisaab*`,
      `Date: ${date}`,
      ``,
      `💰 Paisa Aaya: ₹${summary.cash_in.toFixed(0)}`,
      `💸 Paisa Gaya: ₹${summary.cash_out.toFixed(0)}`,
      `📈 Closing Balance: ₹${summary.closing_balance.toFixed(0)}`,
      ``,
      `🌾 Gaon Bazaar AI ke saath`,
    ].join("\n");
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(msg)}`).catch(() =>
      Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`),
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title={tr("transactions", lang)} />

      {/* Today's totals */}
      <View style={styles.summaryStrip} testID="txn-summary-strip">
        <View style={[styles.stripCell, { borderRightWidth: 1, borderColor: COLORS.border }]}>
          <Text style={[styles.stripLabel, { color: COLORS.transactionIn }]}>आज आया</Text>
          <Text style={[styles.stripValue, { color: COLORS.transactionIn }]}>₹{(summary?.cash_in ?? 0).toFixed(0)}</Text>
        </View>
        <View style={[styles.stripCell, { borderRightWidth: 1, borderColor: COLORS.border }]}>
          <Text style={[styles.stripLabel, { color: COLORS.transactionOut }]}>आज गया</Text>
          <Text style={[styles.stripValue, { color: COLORS.transactionOut }]}>₹{(summary?.cash_out ?? 0).toFixed(0)}</Text>
        </View>
        <View style={styles.stripCell}>
          <Text style={[styles.stripLabel, { color: COLORS.secondary }]}>शाम</Text>
          <Text style={[styles.stripValue, { color: COLORS.secondary }]}>₹{(summary?.closing_balance ?? 0).toFixed(0)}</Text>
        </View>
      </View>

      <View style={styles.chipRow} testID="txn-filter-row">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, filter === f.key && styles.chipActive]}
              onPress={() => setFilter(f.key as any)}
              testID={`txn-filter-${f.key}`}
            >
              <Ionicons name={f.icon as any} size={14} color={filter === f.key ? COLORS.primaryFg : COLORS.textSecondary} />
              <Text style={[styles.chipText, filter === f.key && styles.chipTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={[styles.chip, { backgroundColor: "#25D366", borderColor: "#25D366" }]} onPress={shareDailyWA} testID="share-daily-wa">
            <Ionicons name="logo-whatsapp" size={14} color="#fff" />
            <Text style={[styles.chipText, { color: "#fff", fontWeight: "800" }]}>आज का हिसाब WA</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        data={visible}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 200, gap: 6 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty} testID="txn-empty">
            <Text style={styles.emptyEmoji}>📒</Text>
            <Text style={styles.emptyText}>{tr("empty_txn", lang)}</Text>
          </View>
        }
        renderItem={({ item }) => {
          const isIn = item.type === "in";
          return (
            <View style={styles.txnRow} testID={`txn-${item.id}`}>
              <View style={[styles.txnIcon, { backgroundColor: isIn ? "#E8F5E9" : "#FFEBEE" }]}>
                <Ionicons name={isIn ? "arrow-down" : "arrow-up"} size={20} color={isIn ? COLORS.transactionIn : COLORS.transactionOut} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.txnTitle} numberOfLines={1}>
                  {item.party || (isIn ? "आय" : "खर्च")}
                </Text>
                <Text style={styles.txnMeta} numberOfLines={1}>
                  {item.notes || item.category} • {item.payment_mode.toUpperCase()} • {new Date(item.created_at).toLocaleDateString("en-IN")}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={[styles.txnAmt, { color: isIn ? COLORS.transactionIn : COLORS.transactionOut }]}>
                  {isIn ? "+" : "-"}₹{item.amount.toFixed(0)}
                </Text>
                {item.running_balance !== undefined && (
                  <Text style={styles.txnRb}>शेष: ₹{item.running_balance.toFixed(0)}</Text>
                )}
              </View>
            </View>
          );
        }}
      />

      <View style={styles.footerActions}>
        <ExcelButton compact />
        <TouchableOpacity style={styles.fab} onPress={() => setOpen(true)} testID="add-txn-fab">
          <Ionicons name="add" size={32} color={COLORS.primaryFg} />
        </TouchableOpacity>
      </View>

      <AddTxnSheet visible={open} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); load(); toast.show(tr("saved", lang), "success"); }} />
    </View>
  );
}

function AddTxnSheet({ visible, onClose, onSaved }: { visible: boolean; onClose: () => void; onSaved: () => void }) {
  const { lang } = useStore();
  const [type, setType] = useState<"in" | "out">("in");
  const [amount, setAmount] = useState("");
  const [party, setParty] = useState("");
  const [mode, setMode] = useState("cash");
  const [notes, setNotes] = useState("");
  const save = async () => {
    if (!amount) return;
    await apiPost("/transactions", {
      type, amount: parseFloat(amount), party: party || null,
      party_type: type === "in" ? "customer" : "supplier",
      payment_mode: mode, notes: notes || null,
      category: type === "in" ? "income" : "expense",
    });
    setAmount(""); setParty(""); setNotes("");
    onSaved();
  };
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <Text style={styles.sheetTitle}>📒 {tr("add_txn", lang)}</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                style={[styles.typeBtn, type === "in" && { backgroundColor: COLORS.transactionIn, borderColor: COLORS.transactionIn }]}
                onPress={() => setType("in")}
                testID="txn-type-in"
              >
                <Ionicons name="arrow-down" size={20} color={type === "in" ? "#fff" : COLORS.transactionIn} />
                <Text style={[styles.typeBtnText, type === "in" && { color: "#fff" }]}>{tr("paisa_aaya", lang)}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, type === "out" && { backgroundColor: COLORS.transactionOut, borderColor: COLORS.transactionOut }]}
                onPress={() => setType("out")}
                testID="txn-type-out"
              >
                <Ionicons name="arrow-up" size={20} color={type === "out" ? "#fff" : COLORS.transactionOut} />
                <Text style={[styles.typeBtnText, type === "out" && { color: "#fff" }]}>{tr("paisa_gaya", lang)}</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.fieldLabel}>राशि (₹)</Text>
            <TextInput style={[styles.input, { fontSize: 24, textAlign: "center" }]} value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="0" placeholderTextColor={COLORS.textMuted} testID="txn-amount" />
            <Text style={styles.fieldLabel}>{type === "in" ? "किससे आया" : "किसको गया"}</Text>
            <TextInput style={styles.input} value={party} onChangeText={setParty} placeholder={type === "in" ? "Customer ka naam" : "Supplier ka naam"} placeholderTextColor={COLORS.textMuted} testID="txn-party" />
            <Text style={styles.fieldLabel}>{tr("payment_mode", lang)}</Text>
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              {["cash", "upi", "udhar"].map((m) => (
                <TouchableOpacity key={m} style={[styles.modeChip, mode === m && styles.modeChipActive]} onPress={() => setMode(m)} testID={`txn-mode-${m}`}>
                  <Text style={[styles.modeChipText, mode === m && { color: COLORS.primaryFg, fontWeight: "800" }]}>{tr(m as any, lang)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.fieldLabel}>{tr("notes", lang)}</Text>
            <TextInput style={styles.input} value={notes} onChangeText={setNotes} placeholder="..." placeholderTextColor={COLORS.textMuted} testID="txn-notes" />
            <View style={styles.sheetActions}>
              <TouchableOpacity style={styles.btnGhost} onPress={onClose} testID="txn-cancel"><Text style={styles.btnGhostText}>{tr("cancel", lang)}</Text></TouchableOpacity>
              <TouchableOpacity style={styles.btnSave} onPress={save} testID="txn-save"><Text style={styles.btnSaveText}>{tr("save", lang)}</Text></TouchableOpacity>
            </View>
            <SafeAreaView edges={["bottom"]} />
          </KeyboardAvoidingView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  summaryStrip: {
    flexDirection: "row", backgroundColor: COLORS.surface, marginHorizontal: SPACING.lg,
    marginTop: SPACING.md, padding: 12, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
  },
  stripCell: { flex: 1, alignItems: "center" },
  stripLabel: { fontSize: 12, fontWeight: "700" },
  stripValue: { fontSize: 18, fontWeight: "800", marginTop: 2 },
  chipRow: { height: 56, justifyContent: "center" },
  chipScroll: { paddingHorizontal: SPACING.lg, gap: 8, alignItems: "center" },
  chip: {
    height: 36, flexShrink: 0, paddingHorizontal: 14, borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    flexDirection: "row", alignItems: "center", gap: 4, justifyContent: "center",
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontWeight: "700", color: COLORS.textSecondary, fontSize: 13 },
  chipTextActive: { color: COLORS.primaryFg },
  empty: { alignItems: "center", padding: 40 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { ...TYPE.body, color: COLORS.textSecondary, textAlign: "center", marginTop: 12 },
  txnRow: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: COLORS.surface, padding: 12, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  txnIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  txnTitle: { fontSize: 15, fontWeight: "800", color: COLORS.textPrimary },
  txnMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  txnAmt: { fontSize: 17, fontWeight: "800" },
  txnRb: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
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
  typeBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    paddingVertical: 14, borderRadius: RADIUS.md, borderWidth: 2,
    backgroundColor: COLORS.surface, borderColor: COLORS.border,
  },
  typeBtnText: { fontWeight: "800", fontSize: 15, color: COLORS.textPrimary },
  modeChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.pill, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  modeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  modeChipText: { fontWeight: "600", color: COLORS.textPrimary },
  sheetActions: { flexDirection: "row", gap: SPACING.sm, marginTop: SPACING.lg },
  btnGhost: { flex: 1, padding: 14, borderRadius: RADIUS.md, alignItems: "center", borderWidth: 1.5, borderColor: COLORS.border },
  btnGhostText: { fontWeight: "700", color: COLORS.textSecondary, fontSize: 16 },
  btnSave: { flex: 2, padding: 14, borderRadius: RADIUS.md, alignItems: "center", backgroundColor: COLORS.primary },
  btnSaveText: { fontWeight: "800", color: COLORS.primaryFg, fontSize: 16 },
});
