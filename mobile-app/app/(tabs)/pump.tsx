import { View, Text, StyleSheet, Switch } from "react-native";
import { useState } from "react";

export default function PumpScreen() {
  const [pumpOn, setPumpOn] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Pump Control</Text>

      {/* Pump Status Card */}
      <View style={styles.card}>
        <Text style={styles.label}>Pump Status</Text>
        <Text style={[styles.status, pumpOn ? styles.on : styles.off]}>
          {pumpOn ? "ON" : "OFF"}
        </Text>
      </View>

      {/* Manual Control */}
      <View style={styles.card}>
        <Text style={styles.label}>Manual Control</Text>
        <Switch
          value={pumpOn}
          onValueChange={setPumpOn}
          thumbColor={pumpOn ? "#2E7D32" : "#ccc"}
        />
      </View>

      {/* Advisory Section */}
      <View style={styles.advisory}>
        <Text style={styles.advisoryTitle}>System Advisory</Text>
        <Text style={styles.advisoryText}>
          {pumpOn
            ? "Pump is running manually. Ensure uniform irrigation."
            : "Pump is OFF. Irrigation will be advised based on crop conditions."}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  heading: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontWeight: "600",
  },
  status: {
    fontWeight: "700",
    fontSize: 16,
  },
  on: {
    color: "#2E7D32",
  },
  off: {
    color: "#D32F2F",
  },
  advisory: {
    backgroundColor: "#E3F2FD",
    padding: 16,
    borderRadius: 12,
  },
  advisoryTitle: {
    fontWeight: "700",
    marginBottom: 6,
  },
  advisoryText: {
    color: "#333",
  },
});
