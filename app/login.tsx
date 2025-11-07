import CustomNotification from "@/components/CustomNotification";
import axiosInstance from "@/config/axiosConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Eye, EyeOff, Fingerprint, ScanFace } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

export default function LoginScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [biometricSupported, setBiometricSupported] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<"face" | "fingerprint">("fingerprint");

  const [notifVisible, setNotifVisible] = useState(false);
  const [notifMessage, setNotifMessage] = useState("");
  const [notifType, setNotifType] = useState<"success" | "error" | "info">("info");

  const [showBiometricModal, setShowBiometricModal] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const checkBiometric = async () => {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();

      if (!compatible || !enrolled) return;

      setBiometricSupported(true);

      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        setBiometricType("face");
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        setBiometricType("fingerprint");
      }

      const savedEmail = await SecureStore.getItemAsync("email");
      const savedPassword = await SecureStore.getItemAsync("password");

      if (savedEmail && savedPassword) {
        setBiometricAvailable(true);
        startPulseAnimation();
      }
    };
    checkBiometric();
  }, []);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotifMessage(message);
    setNotifType(type);
    setNotifVisible(true);
  };

  // 🔑 Login tradicional
  const handleLogin = async () => {
    if (!email || !password) {
      showNotification("Por favor ingrese correo y contraseña", "error");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axiosInstance.post("/auth/login", {
        email,
        password,
      });

      if (data?.token) {
        await AsyncStorage.setItem("jwt", data.token);

        // Mensaje de bienvenida
        showNotification("¡Bienvenido de vuelta!", "success");

        // Mostrar modal para activar biometría
        setTimeout(() => {
          setShowBiometricModal(true);
        }, 1200);
      } else {
        showNotification("No se recibió un token válido", "error");
      }
    } catch (error: any) {
      showNotification(error.response?.data?.message || "Error en el login", "error");
    } finally {
      setLoading(false);
    }
  };

  // 🔒 Login con biometría
  const handleBiometricLogin = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Confirma tu identidad",
        fallbackLabel: "Usar contraseña",
        cancelLabel: "Cancelar",
      });

      if (result.success) {
        const savedEmail = await SecureStore.getItemAsync("email");
        const savedPassword = await SecureStore.getItemAsync("password");

        if (savedEmail && savedPassword) {
          const { data } = await axiosInstance.post("/auth/login", {
            email: savedEmail,
            password: savedPassword,
          });
          await AsyncStorage.setItem("jwt", data.token);
          showNotification("¡Bienvenido de vuelta!", "success");
          setTimeout(() => router.replace("/tabs/orders"), 2000);
        } else {
          showNotification("No hay credenciales guardadas, usa tu contraseña", "error");
        }
      } else {
        showNotification("Autenticación cancelada o fallida", "error");
      }
    } catch (error) {
      console.error(error);
      showNotification("Error al autenticar con biometría", "error");
    }
  };

  // 🔘 Limpiar credenciales guardadas
  const clearStorage = async () => {
    await AsyncStorage.clear();
    await SecureStore.deleteItemAsync("email");
    await SecureStore.deleteItemAsync("password");
    setBiometricAvailable(false);
    showNotification("Storage limpiado con éxito", "info");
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
          <View style={styles.inner}>
            {/* Logo */}
            <Image
              source={require("@/assets/images/icono.png")}
              style={styles.logo}
            />

            <Text style={[styles.title, { color: isDark ? "#fff" : "#000" }]}>
              Iniciar Sesión
            </Text>

            {/* Input correo */}
            <Text style={[styles.label, { color: isDark ? "#ccc" : "#7C838A" }]}>
              Correo electrónico
            </Text>
            <TextInput
              placeholder="Ingresa tu correo"
              placeholderTextColor={isDark ? "#888" : "#7C838A"}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#222" : "#fff",
                  color: isDark ? "#fff" : "#000",
                  borderColor: isDark ? "#555" : "#89ac6f",
                },
              ]}
            />

            {/* Input contraseña */}
            <Text style={[styles.label, { color: isDark ? "#ccc" : "#7C838A" }]}>
              Contraseña
            </Text>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Ingresa tu contraseña"
                placeholderTextColor={isDark ? "#888" : "#7C838A"}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                style={[
                  styles.input,
                  {
                    flex: 1,
                    marginBottom: 0,
                    backgroundColor: isDark ? "#222" : "#fff",
                    color: isDark ? "#fff" : "#000",
                    borderColor: isDark ? "#555" : "#89ac6f",
                  },
                ]}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.iconButton}
              >
                {showPassword ? (
                  <EyeOff size={20} color={isDark ? "#aaa" : "#666"} />
                ) : (
                  <Eye size={20} color={isDark ? "#aaa" : "#666"} />
                )}
              </TouchableOpacity>
            </View>

            {/* Botón login normal */}
            <TouchableOpacity
              style={[styles.button, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Ingresar</Text>
              )}
            </TouchableOpacity>

            {/* Botón login biométrico */}
            {biometricSupported && (
              <TouchableOpacity
                onPress={biometricAvailable ? handleBiometricLogin : undefined}
                style={[
                  styles.biometricButton,
                  !biometricAvailable && { borderColor: "#ccc" },
                ]}
                disabled={!biometricAvailable}
              >
                <Animated.View style={{ transform: [{ scale: biometricAvailable ? pulseAnim : 1 }] }}>
                  {biometricType === "face" ? (
                    <ScanFace size={48} color={biometricAvailable ? "#A0C383" : "#ccc"} />
                  ) : (
                    <Fingerprint size={48} color={biometricAvailable ? "#A0C383" : "#ccc"} />
                  )}
                </Animated.View>
                <Text style={[styles.biometricText, !biometricAvailable && { color: "#aaa" }]}>
                  {biometricAvailable
                    ? biometricType === "face"
                      ? "Ingresar con Face ID"
                      : "Ingresar con Huella"
                    : "Activa biometría iniciando primero con tu contraseña"}
                </Text>
              </TouchableOpacity>
            )}

            {/* Link de recuperar */}
            <TouchableOpacity onPress={() => router.push("/recover")}>
              <Text style={[styles.recover, { color: isDark ? "#bbb" : "#7C838A" }]}>
                ¿Olvidaste tu contraseña?
              </Text>
            </TouchableOpacity>

            {/* Botón limpiar storage */}
            <TouchableOpacity onPress={clearStorage} style={styles.clearBtn}>
              <Text style={styles.clearText}>Limpiar credenciales guardadas</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal de activación biométrica */}
      <Modal transparent visible={showBiometricModal} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Activar inicio con biometría</Text>
            <Text style={styles.modalText}>
              ¿Deseas habilitar el inicio de sesión con {biometricType === "face" ? "Face ID" : "Huella"}?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#ccc" }]}
                onPress={() => {
                  setShowBiometricModal(false);
                  router.replace("/tabs/orders");
                }}
              >
                <Text style={styles.modalBtnText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#A0C383" }]}
                onPress={async () => {
                  await SecureStore.setItemAsync("email", email);
                  await SecureStore.setItemAsync("password", password);
                  setBiometricAvailable(true);
                  startPulseAnimation();
                  setShowBiometricModal(false);
                  showNotification("Autenticación biométrica activada", "success");
                  router.replace("/tabs/orders");
                }}
              >
                <Text style={styles.modalBtnText}>Sí</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Notificación personalizada */}
      <CustomNotification
        message={notifMessage}
        type={notifType}
        visible={notifVisible}
        onHide={() => setNotifVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flexGrow: 1, justifyContent: "center", padding: 24 },
  inner: { alignItems: "center" },
  logo: { width: 160, height: 160, marginBottom: 20, borderRadius: 12 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 30 },
  label: { fontSize: 16, alignSelf: "flex-start", marginBottom: 6 },
  input: {
    width: "100%",
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    width: "100%",
  },
  iconButton: { position: "absolute", right: 16 },
  button: {
    width: "100%",
    backgroundColor: "#A0C383",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#fff", fontSize: 20, fontWeight: "600" },
  biometricButton: {
    marginTop: 20,
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#A0C383",
  },
  biometricText: {
    color: "#A0C383",
    fontSize: 16,
    marginTop: 8,
    fontWeight: "600",
    textAlign: "center",
  },
  recover: { marginTop: 20, fontSize: 16, textDecorationLine: "underline" },
  clearBtn: { marginTop: 20 },
  clearText: { color: "#E57373", textDecorationLine: "underline" },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 10, textAlign: "center" },
  modalText: { fontSize: 16, textAlign: "center", marginBottom: 20 },
  modalActions: { flexDirection: "row", gap: 12 },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  modalBtnText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
