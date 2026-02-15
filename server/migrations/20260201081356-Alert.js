module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "alerts" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("alerts", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "ownerId",
              "farmId",
              "towerId",
              "parameter",
              "value",
              "severity",
              "message",
              "isRead",
              "isResolved",
            ],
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

              parameter: {
                bsonType: "string",
                description: "Which parameter triggered alert (e.g., soilMoisture)",
              },

              value: {
                bsonType: "number",
                description: "Value for the parameter",
              },

              severity: {
                enum: ["info", "warning", "critical"],
                description: "Alert severity",
              },

              message: {
                bsonType: "string",
                description: "Alert message",
              },

              isRead: {
                bsonType: "bool",
                description: "Alert read status",
              },

              isResolved: {
                bsonType: "bool",
                description: "Alert resolved status",
              },

              resolvedAt: {
                bsonType: ["date", "null"],
                description: "Resolved date/time (optional)",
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
      // ✅ Backfill defaults for old docs safely
      await db.collection("alerts").updateMany(
        { severity: { $exists: false } },
        { $set: { severity: "info" } }
      );

      await db.collection("alerts").updateMany(
        { isRead: { $exists: false } },
        { $set: { isRead: false } }
      );

      await db.collection("alerts").updateMany(
        { isResolved: { $exists: false } },
        { $set: { isResolved: false } }
      );
    }
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    await db.collection("alerts").drop();
  },
};

