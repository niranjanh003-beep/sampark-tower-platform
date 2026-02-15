import { Text, View, StyleSheet } from "react-native";
import { sensorData } from "../../src/utils/sensorData";
import { pomegranateModel } from "../../src/agronomy/cropModels/pomegranate";
import { evaluateCropStage } from "../../src/agronomy/ruleEngine";

export default function ActionsScreen() {
  const stage = "S3_FLOWERING"; // FIXED for now

  const evaluation = evaluateCropStage(
    pomegranateModel,
    stage,
    sensorData
  );

  return (
    <View style={{ padding: 16 }}>
      <Text style={styles.heading}>Virtual Agronomist Advice</Text>

      {evaluation.severity !== "LOW" && (
        <Text style={styles.severity}>
          Severity: {evaluation.severity}
        </Text>
      )}

      {evaluation.preventActions.map((item, i) => (
        <View key={i} style={styles.card}>
          <Text>✅ {item}</Text>
        </View>
      ))}

      {evaluation.correctiveActions.map((item, i) => (
        <View key={i} style={styles.cardHigh}>
          <Text>🚨 {item}</Text>
        </View>
      ))}

      {evaluation.preventActions.length === 0 &&
        evaluation.correctiveActions.length === 0 && (
          <Text style={{ marginTop: 30 }}>
            Crop conditions are normal 👍
          </Text>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontWeight: "700",
    fontSize: 18,
    marginBottom: 10,
  },
  severity: {
    fontWeight: "700",
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#E8F5E9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  cardHigh: {
    backgroundColor: "#FDECEA",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
});
