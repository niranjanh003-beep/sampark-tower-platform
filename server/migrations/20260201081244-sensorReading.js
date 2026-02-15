module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "sensorreadings" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("sensorreadings", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["ownerId", "farmId", "towerId", "recordedAt", "source"],
            properties: {
              ownerId: {
                bsonType: "objectId",
                description: "Reference to User/Owner",
              },

              farmId: {
                bsonType: "objectId",
                description: "Reference to Farm",
              },

              towerId: {
                bsonType: "objectId",
                description: "Reference to Tower",
              },

              // 🌦 Weather
              airTemperature: {
                bsonType: ["number", "null"],
              },
              relativeHumidity: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 100,
              },
              rainfall: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 1000,
              },
              windSpeed: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 200,
              },
              windDirection: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 360,
              },
              barometricPressure: {
                bsonType: ["number", "null"],
                minimum: 800,
                maximum: 1200,
              },

              // 🌱 Soil
              soilMoisture: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 100,
              },
              soilTemperature: {
                bsonType: ["number", "null"],
                minimum: -10,
                maximum: 70,
              },
              ph: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 14,
              },
              ec: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 30,
              },
              nitrogen: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 2000,
              },
              phosphorus: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 2000,
              },
              potassium: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 2000,
              },
              soilOrganicCarbon: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 20,
                description: "Soil organic carbon (%)",
              },

              // 🌿 Plant
              leafWetness: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 24,
              },

              // 🌱 Environment / Gas
              co2: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 10000,
              },
              lightIntensity: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 300000,
              },
              voc: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 10000,
              },

              recordedAt: {
                bsonType: "date",
              },

              source: {
                enum: ["tower", "manual"],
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
    } else {
      // ✅ Backfill defaults for old docs
      await db.collection("sensorreadings").updateMany(
        { source: { $exists: false } },
        { $set: { source: "tower" } }
      );

      await db.collection("sensorreadings").updateMany(
        { recordedAt: { $exists: false } },
        { $set: { recordedAt: new Date() } }
      );
    }
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    await db.collection("sensorreadings").drop();
  },
};
