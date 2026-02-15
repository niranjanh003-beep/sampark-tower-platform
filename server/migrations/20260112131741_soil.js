module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "soilreadings" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("soilreadings", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "farmId",
              "towerId",
              "soilMoisture",
              "soilTemperature",
              "soilPH",
              "soilEC",
              "nitrogen",
              "phosphorus",
              "potassium",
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

              soilMoisture: {
                bsonType: "number",
                minimum: 0,
                maximum: 100,
              },

              soilTemperature: {
                bsonType: "number",
                minimum: -10,
                maximum: 70,
              },

              soilPH: {
                bsonType: "number",
                minimum: 3.5,
                maximum: 9.5,
              },

              soilEC: {
                bsonType: "number",
                minimum: 0,
                maximum: 10,
              },

              nitrogen: {
                bsonType: "number",
                minimum: 0,
                maximum: 500,
              },

              phosphorus: {
                bsonType: "number",
                minimum: 0,
                maximum: 300,
              },

              potassium: {
                bsonType: "number",
                minimum: 0,
                maximum: 600,
              },

              organicCarbon: {
                bsonType: "number",
                minimum: 0,
                maximum: 5,
              },

              recordedAt: {
                bsonType: "date",
              },

              source: {
                enum: ["sensor", "manual", "lab"],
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
    await db.collection("soilreadings").drop();
  },
};
