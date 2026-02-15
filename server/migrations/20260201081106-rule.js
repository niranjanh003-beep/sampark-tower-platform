module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "rules" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("rules", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "ownerId",
              "farmId",
              "towerId",
              "pumpId",
              "ruleName",
              "isEnabled",
              "moistureLow",
              "moistureHigh",
              "cooldownMinutes",
              "rainfallStopThreshold",
            ],
            properties: {
              ownerId: {
                bsonType: "objectId",
                description: "Reference to User who owns the rule",
              },

              farmId: {
                bsonType: "objectId",
                description: "Reference to Farm",
              },

              towerId: {
                bsonType: "objectId",
                description: "Reference to Tower",
              },

              pumpId: {
                bsonType: "objectId",
                description: "Reference to Pump/PumpController",
              },

              ruleName: {
                bsonType: "string",
                description: "Name of automation rule",
              },

              isEnabled: {
                bsonType: "bool",
                description: "Rule enabled/disabled",
              },

              moistureLow: {
                bsonType: "number",
                minimum: 0,
                maximum: 100,
                description: "If soil moisture goes below this, pump ON",
              },

              moistureHigh: {
                bsonType: "number",
                minimum: 0,
                maximum: 100,
                description: "If soil moisture goes above this, pump OFF",
              },

              cooldownMinutes: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 1440,
                description: "Cooldown minutes for safety",
              },

              rainfallStopThreshold: {
                bsonType: ["number", "null"],
                minimum: 0,
                maximum: 500,
                description: "Stop irrigation if rainfall exceeds threshold",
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
      // ✅ If collection exists, backfill defaults for old docs safely

      await db.collection("rules").updateMany(
        { ruleName: { $exists: false } },
        { $set: { ruleName: "Auto Irrigation Rule" } }
      );

      await db.collection("rules").updateMany(
        { isEnabled: { $exists: false } },
        { $set: { isEnabled: true } }
      );

      await db.collection("rules").updateMany(
        { moistureLow: { $exists: false } },
        { $set: { moistureLow: 20 } }
      );

      await db.collection("rules").updateMany(
        { moistureHigh: { $exists: false } },
        { $set: { moistureHigh: 30 } }
      );

      await db.collection("rules").updateMany(
        { cooldownMinutes: { $exists: false } },
        { $set: { cooldownMinutes: 10 } }
      );

      await db.collection("rules").updateMany(
        { rainfallStopThreshold: { $exists: false } },
        { $set: { rainfallStopThreshold: 0 } }
      );
    }
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    await db.collection("rules").drop();
  },
};
