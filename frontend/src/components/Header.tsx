// Header with app title + language switcher pill. Used on every screen.
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LANG_LABELS, LANG_LIST, tr, type Lang } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING, TYPE } from "@/src/theme";

type Props = {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
};

export function Header({ title, subtitle, showBack, onBack, right }: Props) {
  const insets = useSafeAreaInsets();
  const { lang, setLang } = useStore();
  const [open, setOpen] = useState(false);

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 8 }]} testID="app-header">
      <View style={styles.row}>
        <View style={styles.left}>
          {showBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={styles.backBtn}
              testID="header-back"
              hitSlop={10}
            >
              <Ionicons name="chevron-back" size={28} color={COLORS.primaryFg} />
            </TouchableOpacity>
          ) : (
            <View style={styles.brandIcon}>
              <Text style={styles.brandEmoji}>🌾</Text>
            </View>
          )}
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.title} numberOfLines={1}>
              {title || tr("app_name", lang)}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.right}>
          {right}
          <TouchableOpacity
            style={styles.langPill}
            onPress={() => setOpen(true)}
            testID="lang-toggle"
          >
            <Ionicons name="language" size={16} color={COLORS.primaryFg} />
            <Text style={styles.langText}>{LANG_LABELS[lang]}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.langSheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.sheetTitle}>भाषा चुनें / Choose Language</Text>
            {LANG_LIST.map((l: Lang) => (
              <TouchableOpacity
                key={l}
                style={[styles.langRow, lang === l && styles.langRowActive]}
                onPress={async () => {
                  await setLang(l);
                  setOpen(false);
                }}
                testID={`lang-option-${l}`}
              >
                <Text style={[styles.langRowText, lang === l && styles.langRowTextActive]}>
                  {LANG_LABELS[l]}
                </Text>
                {lang === l && <Ionicons name="checkmark" size={22} color={COLORS.success} />}
              </TouchableOpacity>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.primary,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: { flexDirection: "row", alignItems: "center", flex: 1, gap: 10 },
  right: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandIcon: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.4)",
    alignItems: "center", justifyContent: "center",
  },
  brandEmoji: { fontSize: 22 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  title: { ...TYPE.h3, color: COLORS.primaryFg },
  subtitle: { fontSize: 13, color: COLORS.primaryFg, opacity: 0.85, marginTop: 2 },
  langPill: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: "rgba(255,255,255,0.45)",
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill,
  },
  langText: { color: COLORS.primaryFg, fontWeight: "700", fontSize: 13 },
  backdrop: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", paddingHorizontal: SPACING.xl,
  },
  langSheet: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.sm,
  },
  sheetTitle: { ...TYPE.h3, marginBottom: SPACING.sm, textAlign: "center" },
  langRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingVertical: 14, paddingHorizontal: 16, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  langRowActive: { borderColor: COLORS.success, backgroundColor: "#EEF8EE" },
  langRowText: { fontSize: 18, fontWeight: "600", color: COLORS.textPrimary },
  langRowTextActive: { color: COLORS.success },
});
