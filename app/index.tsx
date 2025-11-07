import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

interface JwtPayload {
  exp: number;
  iat?: number;
  [key: string]: any;
}

export default function Index() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("jwt");
        if (token) {
          try {
            const decoded: JwtPayload = jwtDecode(token);
            const now = Date.now() / 1000;

            if (decoded.exp && decoded.exp > now) {
              router.replace("/tabs" as any);
            } else {
              await AsyncStorage.removeItem("jwt");
              router.replace("/login");
            }
          } catch (e) {
            console.error("Error decodificando token:", e);
            await AsyncStorage.removeItem("jwt");
            router.replace("/login");
          }
        } else {
          router.replace("/login");
        }
      } catch (error) {
        console.error("Error verificando token:", error);
        router.replace("/login");
      } finally {
        setChecking(false);
      }
    };

    verifyAuth();
  }, []);

  if (checking) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#89ac6f" />
      </View>
    );
  }

  return null;
}
