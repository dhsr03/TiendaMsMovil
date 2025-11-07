import CustomNotification from "@/components/CustomNotification";
import axiosInstance from "@/config/axiosConfig";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import io, { Socket } from "socket.io-client";

interface Product {
  id: number;
  name: string;
  price: number;
}

interface OrderItem {
  id: number;
  quantity: number;
  product: Product;
}

export type OrderStatus = "pending" | "completed" | "paid" | "cancelled";

interface Order {
  id: number;
  table?: {
    id: number;
    number: string;
  };
  total: number;
  status: OrderStatus;
  items: OrderItem[];
}

export default function OrdersListScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [showFilter, setShowFilter] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Notificación personalizada
  const [showNotif, setShowNotif] = useState(false);
  const [notifMessage, setNotifMessage] = useState("");
  const [notifType, setNotifType] = useState<"success" | "error" | "info">("info");

  const socketRef = useRef<Socket | null>(null);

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

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get<Order[]>("/orders");
      setOrders(res.data);
    } catch (err: any) {
      triggerNotification("No se pudieron cargar las órdenes ❌", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const connectSocket = async () => {
      await fetchOrders();

      const storedUserId = await AsyncStorage.getItem("userId");
      if (storedUserId) setUserId(storedUserId);

      socketRef.current = io("https://ab4647ca8d0c.ngrok-free.app", {
        transports: ["websocket"],
        path: "/socket.io",
      });

      socketRef.current.on("connect", () => {
        console.log("✅ Conectado al socket:", socketRef.current?.id);

        if (storedUserId) {
          socketRef.current?.emit("joinRoom", { room: `user_${storedUserId}` });
          console.log(`📌 Emitiendo joinRoom -> user_${storedUserId}`);
        }
      });

      socketRef.current.on("connect_error", (err) => {
        console.error("❌ Error de conexión socket:", err.message);
      });

      socketRef.current.on("disconnect", (reason) => {
        console.warn("⚠️ Socket desconectado:", reason);
      });

      socketRef.current.on("ordersUpdated", () => {
        console.log("🔄 Evento recibido: ordersUpdated");
        fetchOrders();
      });

      socketRef.current.on("orderCompleted", (data: { message: string }) => {
        console.log("📩 Evento recibido: orderCompleted ->", data.message);
        triggerNotification(data.message, "success");
      });
    };

    connectSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        console.log("👋 Socket desconectado manualmente");
      }
    };
  }, []);

  const updateStatus = async (id: number, action: OrderStatus) => {
    try {
      let endpoint = "";
      let successMsg = "";

      if (action === "pending") {
        endpoint = `/orders/${id}/pending`;
        successMsg = "Orden marcada como pendiente";
      }
      if (action === "completed") {
        endpoint = `/orders/${id}/completed`;
        successMsg = "Orden completada";
      }
      if (action === "paid") {
        endpoint = `/orders/${id}/paid`;
        successMsg = "Orden pagada";
      }
      if (action === "cancelled") {
        endpoint = `/orders/${id}/cancelled`;
        successMsg = "Orden cancelada";
      }

      await axiosInstance.patch(endpoint);
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: action } : o))
      );

      triggerNotification(successMsg, action === "cancelled" ? "error" : "success");
    } catch (err: any) {
      triggerNotification("Error al actualizar la orden", "error");
    }
  };

  const filteredOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const filterOptions = [
    { label: "Todas", value: "all" },
    { label: "Pendientes", value: "pending" },
    { label: "Completadas", value: "completed" },
    { label: "Pagadas", value: "paid" },
    { label: "Canceladas", value: "cancelled" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#111" : "#fff" }]}>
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
            Lista de Órdenes
          </Text>

          {/* Botón filtro */}
          <TouchableOpacity
            style={[styles.filterButton, { backgroundColor: "#A0C383" }]}
            onPress={() => setShowFilter(true)}
          >
            <Text style={styles.filterText}>
              {filterOptions.find((f) => f.value === filter)?.label || "Filtrar"}
            </Text>
          </TouchableOpacity>

          {/* Modal filtro */}
          <Modal transparent visible={showFilter} animationType="slide">
            <View style={styles.bottomSheetOverlay}>
              <View
                style={[styles.bottomSheet, { backgroundColor: isDark ? "#222" : "#fff" }]}
              >
                <View style={styles.modalHeader}>
                  <Text
                    style={[styles.detailTitle, { color: isDark ? "#fff" : "#000" }]}
                  >
                    Filtrar Órdenes
                  </Text>
                  <TouchableOpacity onPress={() => setShowFilter(false)}>
                    <Ionicons name="close" size={28} color={isDark ? "#fff" : "#000"} />
                  </TouchableOpacity>
                </View>

                {filterOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.modalOption,
                      { borderBottomColor: isDark ? "#444" : "#eee" },
                    ]}
                    onPress={() => {
                      setFilter(option.value as OrderStatus | "all");
                      setShowFilter(false);
                    }}
                  >
                    <Text
                      style={[styles.optionText, { color: isDark ? "#fff" : "#000" }]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}

                <TouchableOpacity
                  style={[styles.modalOption, styles.cancelOption]}
                  onPress={() => setShowFilter(false)}
                >
                  <Text style={styles.cancelText}>Cerrar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Lista de órdenes */}
          {loading ? (
            <ActivityIndicator size="large" color="#89ac6f" />
          ) : (
            <FlatList
              data={filteredOrders}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => setSelectedOrder(item)}>
                  <View
                    style={[
                      styles.card,
                      { backgroundColor: isDark ? "#222" : "#f9f9f9" },
                    ]}
                  >
                    <Text
                      style={[styles.table, { color: isDark ? "#fff" : "#000" }]}
                    >
                      Orden N° {item.id} para la Mesa N° {item.table?.number || "N/A"}
                    </Text>
                    <Text
                      style={[styles.status, { color: isDark ? "#ccc" : "#666" }]}
                    >
                      {item.status === "pending"
                        ? "Pendiente"
                        : item.status === "completed"
                        ? "Completada"
                        : item.status === "paid"
                        ? "Pagada"
                        : "Cancelada"}
                    </Text>
                    <Text
                      style={[styles.total, { color: isDark ? "#ccc" : "#666" }]}
                    >
                      Total: {currencyFormatter.format(item.total)}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal detalle */}
      {selectedOrder && (
        <Modal transparent animationType="slide">
          <View style={styles.bottomSheetOverlay}>
            <View
              style={[styles.bottomSheet, { backgroundColor: isDark ? "#222" : "#fff" }]}
            >
              <View style={styles.modalHeader}>
                <Text
                  style={[styles.detailTitle, { color: isDark ? "#fff" : "#000" }]}
                >
                  Orden N° {selectedOrder.id}
                </Text>
                <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                  <Ionicons name="close" size={28} color={isDark ? "#fff" : "#000"} />
                </TouchableOpacity>
              </View>

              <ScrollView>
                <Text
                  style={[styles.detailText, { color: isDark ? "#ccc" : "#666" }]}
                >
                  Mesa: {selectedOrder.table?.number || "N/A"}
                </Text>
                <Text
                  style={[styles.detailText, { color: isDark ? "#ccc" : "#666" }]}
                >
                  Estado:{" "}
                  {selectedOrder.status === "pending"
                    ? "Pendiente"
                    : selectedOrder.status === "completed"
                    ? "Completada"
                    : selectedOrder.status === "paid"
                    ? "Pagada"
                    : "Cancelada"}
                </Text>

                <Text
                  style={[styles.sectionTitle, { color: isDark ? "#fff" : "#000" }]}
                >
                  Productos:
                </Text>
                {selectedOrder.items.map((it) => (
                  <Text
                    key={it.id}
                    style={[styles.itemText, { color: isDark ? "#aaa" : "#555" }]}
                  >
                    {it.product?.name} x {it.quantity} ={" "}
                    {currencyFormatter.format(it.quantity * it.product.price)}
                  </Text>
                ))}

                <Text
                  style={[
                    styles.total,
                    { color: isDark ? "#fff" : "#000", marginTop: 10 },
                  ]}
                >
                  Total: {currencyFormatter.format(selectedOrder.total)}
                </Text>
              </ScrollView>

              <View style={styles.actions}>
                {selectedOrder.status === "pending" && (
                  <>
                    <TouchableOpacity
                      style={styles.btn}
                      onPress={() => {
                        updateStatus(selectedOrder.id, "completed");
                        setSelectedOrder(null);
                      }}
                    >
                      <Text style={styles.btnText}>Marcar Completada</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.btn, styles.cancelBtn]}
                      onPress={() => {
                        updateStatus(selectedOrder.id, "cancelled");
                        setSelectedOrder(null);
                      }}
                    >
                      <Text style={styles.btnText}>Cancelar</Text>
                    </TouchableOpacity>
                  </>
                )}
                {selectedOrder.status === "completed" && (
                  <TouchableOpacity
                    style={styles.btn}
                    onPress={() => {
                      updateStatus(selectedOrder.id, "paid");
                      setSelectedOrder(null);
                    }}
                  >
                    <Text style={styles.btnText}>Marcar Pagada</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flexGrow: 1, padding: 20 },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  filterButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  filterText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  card: { padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  table: { fontSize: 18, fontWeight: "600" },
  total: { fontSize: 16, marginTop: 5 },
  status: { fontSize: 16, marginTop: 5, fontWeight: "500" },
  itemText: { fontSize: 14, marginVertical: 2 },
  actions: {
    flexDirection: "row",
    marginTop: 10,
    justifyContent: "space-between",
  },
  btn: {
    backgroundColor: "#A0C383",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 5,
  },
  cancelBtn: { backgroundColor: "#E57373" },
  btnText: { color: "#fff", fontWeight: "600" },
  bottomSheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  bottomSheet: {
    height: "65%",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  detailTitle: { fontSize: 22, fontWeight: "bold" },
  detailText: { fontSize: 16, marginBottom: 5 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 5,
  },
  modalOption: { paddingVertical: 12, borderBottomWidth: 1 },
  optionText: { fontSize: 16 },
  cancelOption: { marginTop: 15, backgroundColor: "#E57373", borderRadius: 8 },
  cancelText: { color: "#fff", fontWeight: "600", textAlign: "center" },
});
