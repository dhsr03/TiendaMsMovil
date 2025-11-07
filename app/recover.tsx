import axiosInstance from "@/config/axiosConfig";
import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import { useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    useColorScheme,
} from "react-native";

export default function RecoverPasswordScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const inputsRef = useRef<(TextInput | null)[]>([]);
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email) return Alert.alert("Error", "Ingresa un correo válido");
    setLoading(true);
    try {
      await axiosInstance.post("/auth/send-recovery-code", { email });
      Alert.alert("Éxito", "Código enviado a tu correo");
      setStep(2);
    } catch (error: any) {
      Alert.alert("Error", error.response?.data?.message || "No se pudo enviar el código");
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return;
    const updatedCode = [...code];
    updatedCode[index] = value;
    setCode(updatedCode);
    if (value && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleResetPassword = async () => {
    const fullCode = code.join("");
    if (newPassword !== repeatPassword) {
      return Alert.alert("Error", "Las contraseñas no coinciden");
    }
    if (fullCode.length !== 6) {
      return Alert.alert("Error", "Ingresa el código completo de 6 dígitos");
    }

    setLoading(true);
    try {
      await axiosInstance.post("/auth/reset-password", {
        email,
        code: fullCode,
        newPassword,
      });
      Alert.alert("Éxito", "Contraseña actualizada correctamente");
      router.replace("/login");
    } catch (error: any) {
      Alert.alert("Error", error.response?.data?.message || "No se pudo actualizar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: isDark ? "#111" : "#fff" }]}
        keyboardShouldPersistTaps="handled"
      >
        <Image
            source={require("@/assets/images/icono.png")}
            style={styles.logo}
        />
        <Text style={[styles.title, { color: isDark ? "#fff" : "#000" }]}>Recuperar Contraseña</Text>

        {step === 1 && (
          <View style={styles.form}>
            <Text style={[styles.label, { color: isDark ? "#ccc" : "#7C838A" }]}>Correo electrónico</Text>
            <TextInput
              placeholder="Ingresa tu correo"
              placeholderTextColor={isDark ? "#888" : "#7C838A"}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#222" : "#fff",
                  color: isDark ? "#fff" : "#000",
                  borderColor: isDark ? "#555" : "#89ac6f",
                },
              ]}
              value={email}
              onChangeText={setEmail}
            />

            <TouchableOpacity style={styles.button} onPress={handleSendCode} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Enviar Código</Text>}
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View style={styles.form}>
            <Text style={[styles.label, { color: isDark ? "#ccc" : "#7C838A" }]}>Código de verificación</Text>
            <View style={styles.codeContainer}>
              {code.map((digit, i) => (
                <TextInput
                  key={i}
                  ref={(el) => { inputsRef.current[i] = el; }}
                  style={[
                    styles.codeInput,
                    {
                      backgroundColor: isDark ? "#222" : "#fff",
                      color: isDark ? "#fff" : "#000",
                      borderColor: isDark ? "#555" : "#89ac6f",
                    },
                  ]}
                  keyboardType="numeric"
                  maxLength={1}
                  value={digit}
                  onChangeText={(val) => handleCodeChange(val, i)}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: isDark ? "#ccc" : "#7C838A" }]}>Nueva contraseña</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Nueva contraseña"
                placeholderTextColor={isDark ? "#888" : "#7C838A"}
                secureTextEntry={!showNewPassword}
                value={newPassword}
                onChangeText={setNewPassword}
                style={[
                  styles.input,
                  {
                    flex: 1,
                    backgroundColor: isDark ? "#222" : "#fff",
                    color: isDark ? "#fff" : "#000",
                    borderColor: isDark ? "#555" : "#89ac6f",
                  },
                ]}
              />
              <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)} style={styles.iconButton}>
                {showNewPassword ? <EyeOff size={20} color={isDark ? "#aaa" : "#666"} /> : <Eye size={20} color={isDark ? "#aaa" : "#666"} />}
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { color: isDark ? "#ccc" : "#7C838A" }]}>Repetir contraseña</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Repite tu contraseña"
                placeholderTextColor={isDark ? "#888" : "#7C838A"}
                secureTextEntry={!showRepeatPassword}
                value={repeatPassword}
                onChangeText={setRepeatPassword}
                style={[
                  styles.input,
                  {
                    flex: 1,
                    backgroundColor: isDark ? "#222" : "#fff",
                    color: isDark ? "#fff" : "#000",
                    borderColor: isDark ? "#555" : "#89ac6f",
                  },
                ]}
              />
              <TouchableOpacity onPress={() => setShowRepeatPassword(!showRepeatPassword)} style={styles.iconButton}>
                {showRepeatPassword ? <EyeOff size={20} color={isDark ? "#aaa" : "#666"} /> : <Eye size={20} color={isDark ? "#aaa" : "#666"} />}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Restaurar Contraseña</Text>}
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: isDark ? "#bbb" : "#7C838A", textDecorationLine: "underline" }}>Volver</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  logo: {
    width: 160,
    height: 160,
    marginBottom: 20,
    borderRadius: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
  },
  form: {
    width: "100%",
  },
  label: {
    fontSize: 16,
    marginBottom: 6,
  },
  input: {
    width: "100%",
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    width: "100%",
    backgroundColor: "#A0C383",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  codeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  codeInput: {
    width: 48,
    height: 56,
    borderWidth: 2,
    borderRadius: 8,
    textAlign: "center",
    fontSize: 22,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    width: "100%",
  },
  iconButton: {
    position: "absolute",
    right: 16,
  },
});
