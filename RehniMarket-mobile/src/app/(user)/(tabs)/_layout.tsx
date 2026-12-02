/** Barra de pestañas nativa del comprador: Inicio, Explorar, Favoritos, Carrito y Perfil. */
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCart } from "@/features/cart/hooks/useCart";
import { colors, fontSize, fontWeight } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { totalItems } = useCart();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.textPrimary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: fontSize.xs,
          fontWeight: fontWeight.medium,
        },
        tabBarStyle: {
          height: 56 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarIcon: tabIcon("home"),
        }}
      />

      <Tabs.Screen
        name="categories"
        options={{
          title: "Explorar",
          tabBarIcon: tabIcon("search"),
        }}
      />

      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favoritos",
          tabBarIcon: tabIcon("heart"),
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: "Carrito",
          tabBarBadge: totalItems > 0 ? (totalItems > 99 ? "99+" : totalItems) : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.textOnPrimary },
          tabBarIcon: tabIcon("cart"),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: tabIcon("person"),
        }}
      />
    </Tabs>
  );
}

type TabIconName = "home" | "search" | "heart" | "cart" | "person";

function tabIcon(name: TabIconName) {
  return function TabIcon({ focused }: { focused: boolean }) {
    const icon = (focused ? name : `${name}-outline`) as IconName;
    return (
      <Ionicons name={icon} size={24} color={focused ? colors.link : colors.textMuted} />
    );
  };
}
