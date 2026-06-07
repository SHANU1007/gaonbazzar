// Entry router — directs user based on auth + role.
import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useStore } from "@/src/store";
import { useRole } from "@/src/role";
import { COLORS } from "@/src/theme";

export default function Index() {
  const { ready, user } = useStore();
  const { ready: roleReady, role } = useRole();

  if (!ready || !roleReady) {
    return (
      <View style={styles.center} testID="splash-loading">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!user) return <Redirect href="/login" />;
  if (!role) return <Redirect href="/role-select" />;
  if (role === "customer") return <Redirect href="/(customer)" />;
  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
});
