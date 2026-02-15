module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "pumplogs" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("pumplogs", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "pumpId",
              "farmId",
              "towerId",
              "startedAt",
              "triggeredBy",
            ],
            properties: {
              pumpId: {
                bsonType: "objectId",
                description: "Reference to PumpController",
              },

              farmId: {
                bsonType: "objectId",
                description: "Reference to Farm",
              },

              towerId: {
                bsonType: "objectId",
                description: "Reference to Tower",
              },

              startedAt: {
                bsonType: "date",
                description: "Pump start time",
              },

              stoppedAt: {
                bsonType: "date",
                description: "Pump stop time",
              },

              durationMinutes: {
                bsonType: "number",
                minimum: 0,
                description: "Total run duration in minutes",
              },

              triggeredBy: {
                enum: ["MANUAL", "AUTO", "SYSTEM"],
                description: "How the pump was triggered",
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
    await db.collection("pumplogs").drop();
  },
};
