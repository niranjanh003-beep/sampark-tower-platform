export function getActionsFromSensors(data: {
  soilMoisture: number;
  leafWetness: number;
  rainfall: number;
}) {
  const actions: string[] = [];

  // Soil Moisture POP
  if (data.soilMoisture < 25) {
    actions.push("Soil moisture low – start drip irrigation");
  } else if (data.soilMoisture > 45) {
    actions.push("Soil moisture high – stop irrigation & improve drainage");
  }

  // Leaf Wetness POP
  if (data.leafWetness > 6) {
    actions.push("High disease risk – apply copper fungicide");
  } else if (data.leafWetness > 4) {
    actions.push("Disease favourable – apply neem oil spray");
  }

  // Rainfall POP
  if (data.rainfall > 20) {
    actions.push("Heavy rain – stop irrigation & give protective spray");
  } else if (data.rainfall > 5) {
    actions.push("Rainfall detected – improve drainage");
  }

  return actions;
}
