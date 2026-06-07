// Excel download button — downloads the xlsx and opens share sheet.
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, Text, TouchableOpacity } from "react-native";

import { loadToken, excelDownloadUrl } from "@/src/api";
import { useToast } from "@/src/components/Toast";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS, RADIUS, SPACING } from "@/src/theme";

export function ExcelButton({ compact = false }: { compact?: boolean }) {
  const { lang } = useStore();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const onPress = async () => {
    setBusy(true);
    try {
      const token = await loadToken();
      if (Platform.OS === "web") {
        // Web: trigger native download
        const res = await fetch(excelDownloadUrl(), {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("Download failed");
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `gaon-bazzar-${Date.now()}.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
        toast.show(tr("saved", lang), "success");
      } else {
        const filename = `gaon-bazzar-${Date.now()}.xlsx`;
        const dest = `${FileSystem.documentDirectory}${filename}`;
        const dl = await FileSystem.downloadAsync(excelDownloadUrl(), dest, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (dl.status !== 200) throw new Error("Download failed");
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(dl.uri, {
            mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            dialogTitle: "Gaon Bazzar Excel",
            UTI: "com.microsoft.excel.xlsx",
          });
        }
        toast.show(tr("saved", lang), "success");
      }
    } catch (e: any) {
      toast.show(e.message || "Error", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.btn, compact && styles.btnCompact]}
      onPress={onPress}
      disabled={busy}
      testID="excel-download-btn"
    >
      {busy ? (
        <ActivityIndicator color={COLORS.primaryFg} />
      ) : (
        <Ionicons name="download" size={compact ? 18 : 20} color={COLORS.primaryFg} />
      )}
      <Text style={[styles.text, compact && { fontSize: 13 }]}>{tr("download_excel", lang)}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: COLORS.success,
    paddingVertical: 14, paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.pill, minHeight: 52,
    shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
    elevation: 4,
    justifyContent: "center",
  },
  btnCompact: { paddingVertical: 10, paddingHorizontal: 14, minHeight: 40 },
  text: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
