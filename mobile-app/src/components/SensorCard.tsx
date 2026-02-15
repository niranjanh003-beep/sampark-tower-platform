import { View, Text, StyleSheet } from "react-native";

type Props = {
  title: string;
  value: number;
  unit: string;
  min: number;
  pref: number;
  max: number;
};

export default function SensorCard({
  title,
  value,
  unit,
  min,
  pref,
  max,
}: Props) {
  const status =
    value < min ? "LOW" : value > max ? "HIGH" : "OK";

  return (
    <View style={[styles.card, styles[status]]}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.rangeRow}>
        <Text style={styles.range}>Min: {min}{unit}</Text>
        <Text style={styles.range}>Pref: {pref}{unit}</Text>
        <Text style={styles.range}>Max: {max}{unit}</Text>
      </View>

      <Text style={styles.value}>
        {value} {unit}
      </Text>

      <Text style={styles.status}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 14,
    marginVertical: 8,
    elevation: 2,
  },

  // STATUS COLORS (VERY IMPORTANT)
  LOW: {
    backgroundColor: "#FDECEA", // light red
    borderLeftWidth: 6,
    borderLeftColor: "#D32F2F",
  },
  HIGH: {
    backgroundColor: "#FDECEA",
    borderLeftWidth: 6,
    borderLeftColor: "#D32F2F",
  },
  OK: {
    backgroundColor: "#E8F5E9", // light green
    borderLeftWidth: 6,
    borderLeftColor: "#2E7D32",
  },

  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  rangeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  range: {
    fontSize: 11,
    color: "#555",
  },
  value: {
    marginTop: 8,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "right",
  },
  status: {
    marginTop: 6,
    fontWeight: "600",
    textAlign: "right",
  },
});
