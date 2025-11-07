import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import io from "socket.io-client";

const BACKEND = "https://a910afeb40d2.ngrok-free.app";

export default function TestNotificationScreen() {
  const [notification, setNotification] = useState<string | null>(null);
  const [socket, setSocket] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const token = await AsyncStorage.getItem("jwt");
      if (!token) {
        Alert.alert("Necesitas estar logueado");
        return;
      }

      const s = io(BACKEND, {
        transports: ["websocket"],
        auth: { token }, // token JWT que el backend valida
      });

      s.on("connect", () => {
        console.log("✅ Socket conectado:", s.id);
      });

      s.on("receiveNotification", (data: any) => {
        console.log("📢 Notificación recibida:", data);
        setNotification(data.message);
        Alert.alert("📢 Notificación", data.message);
      });

      s.on("disconnect", () => {
        console.log("❌ Socket desconectado");
      });

      setSocket(s);
    })();

    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  const sendNotification = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      await axios.get(`${BACKEND}/notifications/send`, {
        params: {
          toUserId: "1",
          message: "Notificación de prueba 🚀",
        },
        headers: { Authorization: `Bearer ${token}` },
      });

      Alert.alert("✅ Notificación enviada");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo enviar la notificación");
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={sendNotification}>
        <Text style={styles.buttonText}>Notificar al usuario 1</Text>
      </TouchableOpacity>

      {notification && (
        <View style={styles.notificationBox}>
          <Text style={styles.notificationText}>{notification}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  button: { backgroundColor: "#4CAF50", padding: 15, borderRadius: 10 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  notificationBox: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 4,
  },
  notificationText: { fontSize: 16, color: "#333" },
});
