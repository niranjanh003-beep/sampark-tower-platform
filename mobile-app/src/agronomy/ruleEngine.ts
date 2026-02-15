type SensorConditions = {
  [sensor: string]: {
    gt?: number;
    lt?: number;
    gte?: number;
    lte?: number;
  };
};

export function evaluateCropStage(
  cropModel: any,
  stageCode: string,
  sensorData: Record<string, number>
) {
  const stage = cropModel.stages[stageCode];

  const result = {
    preventActions: [] as string[],
    correctiveActions: [] as string[],
    severity: "LOW" as "LOW" | "MEDIUM" | "HIGH",
  };

  if (!stage) return result;

  for (const problemKey in stage.problems) {
    const problem = stage.problems[problemKey];
    const conditions: SensorConditions = problem.sensors;

    let matched = true;

    for (const sensor in conditions) {
      const rule = conditions[sensor];
      const value = sensorData[sensor];

      if (value === undefined) {
        matched = false;
        break;
      }

      if (rule.gt !== undefined && value <= rule.gt) matched = false;
      if (rule.lt !== undefined && value >= rule.lt) matched = false;
      if (rule.gte !== undefined && value < rule.gte) matched = false;
      if (rule.lte !== undefined && value > rule.lte) matched = false;
    }

    if (matched) {
      if (problem.prevent) {
        result.preventActions.push(...problem.prevent);
        result.severity = "MEDIUM";
      }

      if (problem.correct) {
        result.correctiveActions.push(...problem.correct);
        result.severity = "HIGH";
      }
    }
  }

  return result;
}
