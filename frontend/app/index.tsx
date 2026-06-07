// Entry — gate to (tabs) or login based on auth state.
import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useStore } from "@/src/store";
import { COLORS } from "@/src/theme";

export default function Index() {
  const { ready, user } = useStore();

  if (!ready) {
    return (
      <View style={styles.center} testID="splash-loading">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return <Redirect href={user ? "/(tabs)" : "/login"} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
});
