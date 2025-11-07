import { Ionicons } from "@expo/vector-icons";
import * as NavigationBar from "expo-navigation-bar";
import { Tabs } from "expo-router";
import React, { useEffect } from "react";
import {
  Platform,
  SafeAreaView,
  StatusBar,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (Platform.OS === "android") {
      NavigationBar.setBackgroundColorAsync(isDark ? "#111" : "#fff");
      NavigationBar.setButtonStyleAsync(isDark ? "light" : "dark");

      // Opciones válidas: "visible" | "hidden" | "leanback"
      NavigationBar.setVisibilityAsync("visible");
    }
  }, [isDark]);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: isDark ? "#111" : "#fff",
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#111" : "#fff"}
      />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: "#89ac6f",
          tabBarInactiveTintColor: isDark ? "#bbb" : "#888",
          headerShown: false,
          tabBarStyle: {
            backgroundColor: isDark ? "#111" : "#fff",
            borderTopWidth: 0.3,
            borderTopColor: isDark ? "#444" : "#ccc",
            height: Platform.OS === "android" ? 60 : 80,
            paddingBottom: Platform.OS === "android" ? 8 : insets.bottom,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarLabelStyle: {
            fontSize: 13,
            fontWeight: "500",
          },
          tabBarIconStyle: {
            marginTop: Platform.OS === "android" ? 2 : 0,
          },
        }}
      >
        <Tabs.Screen
          name="orders"
          options={{
            title: "Ordenar",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "restaurant" : "restaurant-outline"}
                size={22}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="orders-list"
          options={{
            title: "Órdenes",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "list" : "list-outline"}
                size={22}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Perfil",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "person" : "person-outline"}
                size={22}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="notification"
          options={{
            title: "Noitificaciones",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "notifications" : "notifications-outline"}
                size={22}
                color={color}
              />
            ),
          }}
        />
      </Tabs>
    </SafeAreaView>
  );
}
