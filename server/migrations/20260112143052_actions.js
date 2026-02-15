module.exports = {
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "actions" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("actions", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "farmId",
              "towerId",
              "message",
              "category",
              "severity"
            ],
            properties: {
              farmId: {
                bsonType: "objectId",
              },

              towerId: {
                bsonType: "objectId",
              },

              message: {
                bsonType: "string",
              },

              category: {
                enum: ["IRRIGATION", "DISEASE", "NUTRIENT", "WEATHER"],
              },

              severity: {
                enum: ["LOW", "MEDIUM", "HIGH"],
              },

              isRead: {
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

  async down(db, client) {
    await db.collection("actions").drop();
  },
};
