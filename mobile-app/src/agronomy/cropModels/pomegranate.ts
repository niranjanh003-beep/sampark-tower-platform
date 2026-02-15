export const pomegranateModel = {
  stages: {
    S3_FLOWERING: {
      problems: {
        BACTERIAL_BLIGHT: {
          sensors: {
            leafWetness: { gt: 6 },
            humidity: { gt: 80 },
          },
          prevent: [
            "Neem oil spray",
            "Bacillus based bio-fungicide",
          ],
          correct: [
            "Copper oxychloride spray",
          ],
        },
      },
    },

    S5_FRUIT_DEVELOPMENT: {
      problems: {
        SUNBURN: {
          sensors: {
            light: { gt: 80000 },
            temperature: { gt: 38 },
          },
          prevent: [
            "Kaolin spray (5%)",
          ],
          correct: [
            "Provide shade / light irrigation",
          ],
        },
      },
    },
  },
};
