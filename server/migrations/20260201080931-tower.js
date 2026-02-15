module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "towers" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("towers", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["serialNumber", "farmId", "status", "installedAt"],
            properties: {
              serialNumber: {
                bsonType: "string",
                description: "Unique serial number of tower",
              },

              farmId: {
                bsonType: "objectId",
                description: "Reference to Farm",
              },

              location: {
                bsonType: "object",
                properties: {
                  latitude: { bsonType: ["number", "null"] },
                  longitude: { bsonType: ["number", "null"] },
                },
              },

              status: {
                enum: ["ACTIVE", "INACTIVE", "MAINTENANCE"],
                description: "Tower status",
              },

              installedAt: {
                bsonType: "date",
                description: "Tower installation date",
              },

              // ✅ Health tracking
              lastSeenAt: {
                bsonType: ["date", "null"],
                description: "Last tower heartbeat timestamp",
              },

              isOnline: {
                bsonType: "bool",
                description: "Tower online/offline status",
              },

              // ✅ Subscription / expiry
              planExpiresAt: {
                bsonType: ["date", "null"],
                description: "Tower subscription expiry date",
              },

              // ✅ Admin access control
              isActive: {
                bsonType: "bool",
                description: "Admin can disable tower by setting false",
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
      // ✅ If collection exists, just ensure fields exist for old docs
      await db.collection("towers").updateMany(
        { planExpiresAt: { $exists: false } },
        { $set: { planExpiresAt: null } }
      );

      await db.collection("towers").updateMany(
        { isActive: { $exists: false } },
        { $set: { isActive: true } }
      );

      await db.collection("towers").updateMany(
        { isOnline: { $exists: false } },
        { $set: { isOnline: false } }
      );

      await db.collection("towers").updateMany(
        { lastSeenAt: { $exists: false } },
        { $set: { lastSeenAt: null } }
      );
    }
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    await db.collection("towers").drop();
  },
};
