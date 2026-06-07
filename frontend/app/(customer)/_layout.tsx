// Customer bottom tabs: Home / Categories / Cart / Orders / Account.
import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCart } from "@/src/cart";
import { tr } from "@/src/i18n";
import { useStore } from "@/src/store";
import { COLORS } from "@/src/theme";

export default function CustomerLayout() {
  const { ready, user, lang } = useStore();
  const insets = useSafeAreaInsets();
  const { count } = useCart();

  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#FF7A1F",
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
          title: tr("cust_home", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
          tabBarTestID: "ctab-home",
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: tr("cust_categories", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="grid" size={size} color={color} />,
          tabBarTestID: "ctab-categories",
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: tr("cust_cart", lang),
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="cart" size={size} color={color} />
              {count > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{count > 9 ? "9+" : count}</Text>
                </View>
              )}
            </View>
          ),
          tabBarTestID: "ctab-cart",
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: tr("cust_orders", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="receipt" size={size} color={color} />,
          tabBarTestID: "ctab-orders",
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: tr("cust_account", lang),
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" size={size} color={color} />,
          tabBarTestID: "ctab-account",
        }}
      />
      {/* Hidden routes — not shown in tab bar */}
      <Tabs.Screen name="search" options={{ href: null }} />
      <Tabs.Screen name="checkout" options={{ href: null }} />
      <Tabs.Screen name="order-success" options={{ href: null }} />
      <Tabs.Screen name="tracking/[id]" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute", top: -4, right: -8, minWidth: 18, height: 18, borderRadius: 9,
    backgroundColor: "#E53935", alignItems: "center", justifyContent: "center", paddingHorizontal: 4,
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
});
