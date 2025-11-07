import { Ionicons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  message: string;
  type?: "success" | "error" | "info";
  visible: boolean;
  onHide: () => void;
}

export default function CustomNotification({ message, type = "info", visible, onHide }: Props) {
  const slideAnim = new Animated.Value(-100);

  useEffect(() => {
    if (visible) {
      // Animación de entrada
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
      }).start();

      // Auto ocultar en 4 segundos
      const timer = setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 300,
          useNativeDriver: true,
        }).start(() => onHide());
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: typeColors[type] },
        { transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={styles.content}>
        <Ionicons
          name={iconNames[type]}
          size={22}
          color="#fff"
          style={{ marginRight: 8 }}
        />
        <Text style={styles.text}>{message}</Text>
        <TouchableOpacity onPress={onHide} style={styles.closeBtn}>
          <Ionicons name="close" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const typeColors = {
  success: "#4CAF50",
  error: "#E57373",
  info: "#2196F3",
};

const iconNames = {
  success: "checkmark-circle",
  error: "alert-circle",
  info: "information-circle",
} as const;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 40,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 10,
    elevation: 4,
    zIndex: 1000,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  text: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  closeBtn: {
    marginLeft: 10,
  },
});
