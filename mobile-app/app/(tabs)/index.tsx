import { ScrollView } from "react-native";
import SensorCard from "../../src/components/SensorCard";
import { sensorData } from "../../src/utils/sensorData";

export default function HomeScreen() {
  return (
    <ScrollView style={{ padding: 16 }}>
      <SensorCard
        title="Soil Moisture"
        value={sensorData.soilMoisture}
        unit="%"
        min={10}
        pref={60}
        max={90}
      />

      <SensorCard
        title="Humidity"
        value={sensorData.humidity}
        unit="%"
        min={10}
        pref={60}
        max={90}
      />

      <SensorCard
        title="Temperature"
        value={sensorData.temperature}
        unit="°C"
        min={10}
        pref={30}
        max={45}
      />

      <SensorCard
        title="Light Intensity"
        value={sensorData.light}
        unit="lux"
        min={20000}
        pref={50000}
        max={80000}
      />
    </ScrollView>
  );
}
