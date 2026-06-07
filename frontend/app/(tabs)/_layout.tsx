// Bottom tab navigation: 5 tabs.
import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS } from "@/src/theme";

export default function TabsLayout() {
  const { ready, user, lang } = useStore();
  const insets = useSafeAreaInsets();

  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: tr("dashboard", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
          tabBarTestID: "tab-home",
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: tr("products", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="cube" size={size} color={color} />,
          tabBarTestID: "tab-products",
        }}
      />
      <Tabs.Screen
        name="billing"
        options={{
          title: tr("billing", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="receipt" size={size} color={color} />,
          tabBarTestID: "tab-billing",
        }}
      />
      <Tabs.Screen
        name="ledger"
        options={{
          title: tr("ledger", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
          tabBarTestID: "tab-ledger",
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: tr("transactions", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="swap-horizontal" size={size} color={color} />,
          tabBarTestID: "tab-transactions",
        }}
      />
    </Tabs>
  );
}
