import axiosInstance from "@/config/axiosConfig";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme
} from "react-native";

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export default function ProfileScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axiosInstance.get("/auth/me");
        setUser(res.data);
      } catch (err) {
        console.log("Error al obtener el usuario", err);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/auth/logout");
      await AsyncStorage.removeItem("jwt");
      router.replace("/login");
    } catch (err) {
      Alert.alert("Error", "No se pudo cerrar sesión");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#111" : "#fff" }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.avatarContainer}>
            <Ionicons 
              name="person-circle-outline" 
              size={120} 
              color={isDark ? "#A0C383" : "#89ac6f"} 
            />
          </View>

          {user ? (
            <View style={styles.userInfo}>
              <Text style={[styles.name, { color: isDark ? "#fff" : "#333" }]}>
                {user.firstName} {user.lastName}
              </Text>
              <Text style={[styles.email, { color: isDark ? "#ccc" : "#777" }]}>
                {user.email}
              </Text>
            </View>
          ) : (
            <Text style={[styles.loading, { color: isDark ? "#aaa" : "#999" }]}>
              Cargando datos...
            </Text>
          )}

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons 
              name="log-out-outline" 
              size={22} 
              color="#fff" 
              style={{ marginRight: 8 }} 
            />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  avatarContainer: {
    marginBottom: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  userInfo: {
    alignItems: "center",
    marginBottom: 50,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
  },
  email: {
    fontSize: 16,
    marginTop: 5,
  },
  loading: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E57373",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    elevation: 3,
  },
  logoutText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});