module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "leafdata" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("leafdata", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "farmId",
              "towerId",
              "leafWetness",
              "canopyTemperature",
              "ambientTemperature",
              "relativeHumidity",
              "lightIntensity",
            ],
            properties: {
              farmId: {
                bsonType: "objectId",
                description: "Reference to Farm",
              },

              towerId: {
                bsonType: "objectId",
                description: "Reference to Tower",
              },

              leafWetness: {
                bsonType: "number",
                minimum: 0,
                maximum: 24,
                description: "Leaf wetness duration in hours",
              },

              canopyTemperature: {
                bsonType: "number",
                minimum: -5,
                maximum: 60,
                description: "Canopy temperature in °C",
              },

              ambientTemperature: {
                bsonType: "number",
                minimum: -10,
                maximum: 60,
                description: "Ambient temperature in °C",
              },

              relativeHumidity: {
                bsonType: "number",
                minimum: 0,
                maximum: 100,
                description: "Relative humidity in %",
              },

              lightIntensity: {
                bsonType: "number",
                minimum: 0,
                maximum: 200000,
                description: "Light intensity in lux",
              },

              co2: {
                bsonType: "number",
                minimum: 200,
                maximum: 2000,
                description: "CO₂ concentration in ppm",
              },

              diseaseRisk: {
                enum: ["LOW", "MEDIUM", "HIGH"],
              },

              stressType: {
                enum: ["NONE", "HEAT", "WATER", "DISEASE"],
              },

              recordedAt: {
                bsonType: "date",
              },

              source: {
                enum: ["sensor", "manual"],
              },

              createdAt: {
                bsonType: "date",
              },

              updatedAt: {
                bsonType: "date",
              },
            },
          },
        },
      });
    }
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    await db.collection("leafdata").drop();
  },
};
