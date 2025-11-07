import CustomNotification from "@/components/CustomNotification";
import axiosInstance from "@/config/axiosConfig";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import io from "socket.io-client";

export default function OrdersScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [tables, setTables] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [cart, setCart] = useState<
    { productId: number; name: string; quantity: number; price: number }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Estado para notificaciones
  const [showNotif, setShowNotif] = useState(false);
  const [notifMessage, setNotifMessage] = useState("");
  const [notifType, setNotifType] = useState<"success" | "error" | "info">("info");

  const triggerNotification = (msg: string, type: "success" | "error" | "info") => {
    setNotifMessage(msg);
    setNotifType(type);
    setShowNotif(true);
  };

  const currencyFormatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 2,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tablesRes, productsRes, userRes] = await Promise.all([
          axiosInstance.get("/tables"),
          axiosInstance.get("/products"),
          axiosInstance.get("/auth/me"), // obtenemos el usuario logueado
        ]);
        setTables(tablesRes.data);
        setProducts(productsRes.data);
        setUser(userRes.data);
      } catch (err) {
        triggerNotification("No se pudieron cargar los datos.", "error");
      }
    };

    fetchData();

    const socket = io(axiosInstance.defaults.baseURL!, {
      transports: ["websocket"],
    });

    socket.on("tablesUpdated", async () => {
      try {
        const tablesRes = await axiosInstance.get("/tables");
        setTables(tablesRes.data);
      } catch (error) {
        console.error("Error al actualizar mesas:", error);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const addToCart = (product: any) => {
    const exists = cart.find((item) => item.productId === product.id);
    if (exists) {
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
      triggerNotification(`Cantidad de ${product.name} actualizada`, "info");
    } else {
      setCart([
        ...cart,
        { productId: product.id, name: product.name, quantity: 1, price: product.price },
      ]);
      triggerNotification(`${product.name} agregado al carrito`, "success");
    }
  };

  const changeQuantity = (productId: number, action: "increase" | "decrease") => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: action === "increase" ? item.quantity + 1 : Math.max(1, item.quantity - 1),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: number) => {
    const removed = cart.find((i) => i.productId === productId);
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    if (removed) triggerNotification(`${removed.name} eliminado del carrito`, "error");
  };

  const total = cart.reduce((acc, item) => acc + item.quantity * item.price, 0);

  const handleSubmit = async () => {
    if (!selectedTable) return triggerNotification("Selecciona una mesa", "error");
    if (cart.length === 0) return triggerNotification("Agrega productos al carrito", "error");
    if (!user) return triggerNotification("Usuario no encontrado", "error");

    setLoading(true);
    try {
      await axiosInstance.post("/orders", {
        tableId: selectedTable,
        userId: user.id, // ✅ enviamos el id del usuario logueado
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });
      triggerNotification("Orden creada correctamente", "success");
      setCart([]);
      setSelectedTable(null);
    } catch (err: any) {
      triggerNotification(
        err.response?.data?.message || "No se pudo crear la orden",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#111" : "#fff" }]}>
      {/* Notificación personalizada */}
      <CustomNotification
        message={notifMessage}
        type={notifType}
        visible={showNotif}
        onHide={() => setShowNotif(false)}
      />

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
          <Text style={[styles.title, { color: isDark ? "#fff" : "#000" }]}>
            Crear Orden
          </Text>

          <Text style={[styles.label, { color: isDark ? "#ccc" : "#333" }]}>
            Selecciona una mesa:
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tableContainer}
            contentContainerStyle={{ alignItems: "center" }}
          >
            {tables.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[
                  styles.tableBtn,
                  selectedTable === t.id && styles.tableBtnSelected,
                  !t.isAvailable && { backgroundColor: isDark ? "#444" : "#ccc" },
                ]}
                onPress={() => t.isAvailable && setSelectedTable(t.id)}
                disabled={!t.isAvailable}
              >
                <Text style={styles.tableText}>Mesa {t.number}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[styles.label, { color: isDark ? "#ccc" : "#333", marginTop: 0 }]}>
            Productos:
          </Text>
          <FlatList
            data={products}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.productCard,
                  { backgroundColor: isDark ? "#222" : "#f9f9f9" }
                ]}
                onPress={() => addToCart(item)}
              >
                <Text style={[styles.productName, { color: isDark ? "#fff" : "#000" }]}>
                  {item.name}
                </Text>
                <Text style={styles.productPrice}>{currencyFormatter.format(item.price)}</Text>
              </TouchableOpacity>
            )}
          />

          {cart.length > 0 && (
            <View style={[styles.cartSection, { backgroundColor: isDark ? "#222" : "#f1f1f1" }]}>
              <Text style={[styles.label, { color: isDark ? "#ccc" : "#333" }]}>
                Carrito:
              </Text>
              {cart.map((item) => (
                <View key={item.productId} style={styles.cartItem}>
                  <Text style={[styles.cartName, { color: isDark ? "#fff" : "#000" }]}>
                    {item.name}
                  </Text>
                  <View style={styles.qtyControls}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => changeQuantity(item.productId, "decrease")}
                    >
                      <Text style={styles.qtyText}>-</Text>
                    </TouchableOpacity>
                    <Text style={[styles.qtyNumber, { color: isDark ? "#fff" : "#000" }]}>
                      {item.quantity}
                    </Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => changeQuantity(item.productId, "increase")}
                    >
                      <Text style={styles.qtyText}>+</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.cartTotal, { color: isDark ? "#fff" : "#000" }]}>
                    {currencyFormatter.format(item.quantity * item.price)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => removeFromCart(item.productId)}
                    style={styles.removeBtn}
                  >
                    <Ionicons name="trash" size={20} color="#E57373" />
                  </TouchableOpacity>
                </View>
              ))}
              <Text style={[styles.total, { color: isDark ? "#fff" : "#000" }]}>
                Total: {currencyFormatter.format(total)}
              </Text>
              <TouchableOpacity
                style={[styles.submitBtn, loading && { opacity: 0.7 }]}
                onPress={handleSubmit}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Confirmar Orden</Text>}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flexGrow: 1, padding: 20 },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  label: { fontSize: 18, fontWeight: "600", marginVertical: 8 },
  tableContainer: { marginBottom: 5, maxHeight: 70 },
  tableBtn: {
    width: 100,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#A0C383",
    marginRight: 10,
    borderRadius: 8,
    elevation: 3,
  },
  tableBtnSelected: { backgroundColor: "#1b3903ff" },
  tableText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  productCard: {
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
  },
  productName: { fontSize: 16, fontWeight: "500" },
  productPrice: { fontSize: 16, fontWeight: "bold", color: "#89ac6f" },
  cartSection: { marginTop: 20, borderRadius: 12, padding: 15, elevation: 3 },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 8,
  },
  cartName: { fontSize: 16, flex: 1 },
  qtyControls: { flexDirection: "row", alignItems: "center" },
  qtyBtn: { backgroundColor: "#A0C383", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6 },
  qtyText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
  qtyNumber: { marginHorizontal: 12, fontSize: 16, fontWeight: "600" },
  cartTotal: { fontSize: 16, fontWeight: "600", marginHorizontal: 10 },
  removeBtn: { marginLeft: 10 },
  total: { fontSize: 20, fontWeight: "bold", marginVertical: 15, textAlign: "right" },
  submitBtn: { backgroundColor: "#89ac6f", padding: 15, borderRadius: 10, alignItems: "center", marginTop: 10 },
  submitText: { color: "#fff", fontSize: 18, fontWeight: "600" },
});
