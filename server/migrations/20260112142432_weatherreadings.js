module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "weatherdata" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("weatherdata", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "farmId",
              "towerId",
              "airTemperature",
              "relativeHumidity",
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

              airTemperature: {
                bsonType: "number",
                minimum: -10,
                maximum: 60,
                description: "Air temperature in °C",
              },

              relativeHumidity: {
                bsonType: "number",
                minimum: 0,
                maximum: 100,
                description: "Relative humidity in %",
              },

              rainfall: {
                bsonType: "number",
                minimum: 0,
                description: "Rainfall in mm (tipping bucket)",
              },

              windSpeed: {
                bsonType: "number",
                minimum: 0,
                description: "Wind speed (m/s)",
              },

              windDirection: {
                bsonType: "number",
                minimum: 0,
                maximum: 360,
                description: "Wind direction in degrees",
              },

              barometricPressure: {
                bsonType: "number",
                minimum: 850,
                maximum: 1100,
                description: "Atmospheric pressure (hPa)",
              },

              sprayRisk: {
                enum: ["LOW", "MEDIUM", "HIGH"],
              },

              diseaseFavourable: {
                bsonType: "bool",
              },

              recordedAt: {
                bsonType: "date",
              },

              source: {
                enum: ["sensor", "manual", "forecast"],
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
    await db.collection("weatherdata").drop();
  },
};
