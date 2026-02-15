import { ScrollView, Text } from "react-native";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import SensorCard from "../components/SensorCard";

type SensorData = {
  soilMoisture: number;
  humidity: number;
  co2: number;
  npk: number;
  temperature: number;
  light: number;
};

export default function HomeScreen() {
  const [data, setData] = useState<SensorData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let interval: any;

    const fetchData = async () => {
      try {
        const token = await SecureStore.getItemAsync("token");

        const response = await fetch(
          "http://10.177.170.112:5000/api/sensors/latest",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const json: SensorData = await response.json();

        // ----- GENERATE ALERTS HERE (SAFE PLACE) -----
        const alerts: string[] = [];

        if (json.soilMoisture < 10)
          alerts.push("⚠ Soil Moisture LOW – Start irrigation");
        if (json.soilMoisture > 90)
          alerts.push("⚠ Soil Moisture HIGH – Risk of root damage");

        if (json.temperature > 40)
          alerts.push("⚠ Temperature HIGH – Crop stress risk");

        if (json.npk < 20)
          alerts.push("⚠ NPK LOW – Apply fertilizer");

        await SecureStore.setItemAsync("alerts", JSON.stringify(alerts));
        // --------------------------------------------

        setData(json);
        setLoading(false);
      } catch (error) {
        console.log("Fetch error:", error);
      }
    };

    fetchData(); // first load
    interval = setInterval(fetchData, 30000); // every 30 sec

    return () => clearInterval(interval);
  }, []);

  // ✅ SAFETY CHECK (fixes “data is possibly null”)
  if (loading || data === null) {
    return <Text style={{ padding: 20 }}>Loading sensor data...</Text>;
  }

  return (
    <ScrollView style={{ padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 12 }}>
        Device 001 / SM001
      </Text>

      <SensorCard title="Soil Moisture" value={data.soilMoisture} unit="%" min={10} pref={60} max={90} />
      <SensorCard title="Humidity" value={data.humidity} unit="%" min={20} pref={60} max={90} />
      <SensorCard title="CO₂ Level" value={data.co2} unit="ppm" min={300} pref={400} max={800} />
      <SensorCard title="NPK Level" value={data.npk} unit="%" min={20} pref={60} max={90} />
      <SensorCard title="Temperature" value={data.temperature} unit="°C" min={15} pref={30} max={40} />
      <SensorCard title="Light" value={data.light} unit="%" min={30} pref={60} max={90} />
    </ScrollView>
  );
}
