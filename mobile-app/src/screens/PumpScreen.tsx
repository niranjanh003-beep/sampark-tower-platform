import { View, Text, TouchableOpacity } from "react-native";
import { useState } from "react";
import * as SecureStore from "expo-secure-store";

export default function PumpScreen() {
  const [status, setStatus] = useState<"ON" | "OFF">("OFF");
  const [loading, setLoading] = useState(false);

  const togglePump = async () => {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync("token");

      const endpoint =
        status === "OFF"
          ? "http://10.177.170.112:5000/api/pump/on"
          : "http://10.177.170.112:5000/api/pump/off";

      await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStatus(status === "OFF" ? "ON" : "OFF");
    } catch (err) {
      console.log("Pump error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 20 }}>
        Pump Control
      </Text>

      <Text style={{ marginBottom: 20 }}>
        Status: <Text style={{ fontWeight: "700" }}>{status}</Text>
      </Text>

      <TouchableOpacity
        onPress={togglePump}
        disabled={loading}
        style={{
          backgroundColor: status === "OFF" ? "#2E7D32" : "#C62828",
          padding: 16,
          borderRadius: 10,
        }}
      >
        <Text style={{ color: "#fff", textAlign: "center", fontWeight: "700" }}>
          {loading
            ? "Please wait..."
            : status === "OFF"
            ? "Turn Pump ON"
            : "Turn Pump OFF"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
