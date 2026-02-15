module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "pumpdata" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("pumpdata", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "farmId",
              "towerId",
              "pumpName",
              "pumpType",
              "powerSource",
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

              pumpName: {
                bsonType: "string",
                maxLength: 50,
              },

              pumpType: {
                enum: ["SUBMERSIBLE", "OPEN_WELL", "BOREWELL", "SURFACE"],
              },

              powerSource: {
                enum: ["ELECTRIC", "SOLAR", "DIESEL"],
              },

              status: {
                enum: ["ON", "OFF"],
              },

              mode: {
                enum: ["MANUAL", "AUTO"],
              },

              lastOnAt: {
                bsonType: "date",
              },

              lastOffAt: {
                bsonType: "date",
              },

              runningDurationMinutes: {
                bsonType: "number",
                minimum: 0,
              },

              autoRulesEnabled: {
                bsonType: "bool",
              },

              moistureThreshold: {
                bsonType: "number",
                minimum: 0,
                maximum: 100,
              },

              maxRunTimeMinutes: {
                bsonType: "number",
                minimum: 1,
                maximum: 1440,
              },

              minRestTimeMinutes: {
                bsonType: "number",
                minimum: 0,
                maximum: 1440,
              },

              safetyLock: {
                bsonType: "bool",
              },

              faultReason: {
                enum: [
                  "NONE",
                  "DRY_RUN",
                  "OVERLOAD",
                  "POWER_FAILURE",
                  "COMMUNICATION_LOSS",
                ],
              },

              createdBy: {
                enum: ["USER", "SYSTEM"],
              },

              isActive: {
                bsonType: "bool",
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
    await db.collection("pumpdata").drop();
  },
};
