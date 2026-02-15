import { ScrollView, Text, View } from "react-native";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";

export default function ActionScreen() {
  const [alerts, setAlerts] = useState<string[]>([]);

  useEffect(() => {
    const loadAlerts = async () => {
      const storedAlerts = await SecureStore.getItemAsync("alerts");
      if (storedAlerts) {
        setAlerts(JSON.parse(storedAlerts));
      } else {
        setAlerts([]);
      }
    };

    loadAlerts();
  }, []);

  return (
    <ScrollView style={{ padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 12 }}>
        Alerts
      </Text>

      {alerts.length === 0 && (
        <Text style={{ color: "#555" }}>No alerts 🎉</Text>
      )}

      {alerts.map((alert, index) => (
        <View
          key={index}
          style={{
            backgroundColor: "#FFF3E0",
            padding: 14,
            borderRadius: 10,
            marginBottom: 10,
          }}
        >
          <Text>{alert}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
