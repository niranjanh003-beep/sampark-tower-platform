module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "farms" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("farms", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "ownerId",
              "farmName",
              "location",
              "crop",
              "area",
              "soilType",
              "irrigationType",
            ],
            properties: {
              ownerId: {
                bsonType: "objectId",
                description: "Reference to User",
              },

              farmName: {
                bsonType: "string",
                minLength: 2,
                maxLength: 100,
              },

              location: {
                bsonType: "object",
                required: ["village", "district", "state"],
                properties: {
                  village: { bsonType: "string" },
                  taluk: { bsonType: "string" },
                  district: { bsonType: "string" },
                  state: { bsonType: "string" },
                  latitude: {
                    bsonType: "number",
                    minimum: -90,
                    maximum: 90,
                  },
                  longitude: {
                    bsonType: "number",
                    minimum: -180,
                    maximum: 180,
                  },
                },
              },

              crop: {
                enum: [
                  "POMEGRANATE",
                  "MANGO",
                  "BANANA",
                  "GRAPES",
                  "COTTON",
                  "SUGARCANE",
                  "OTHER",
                ],
              },

              variety: {
                bsonType: "string",
                maxLength: 50,
              },

              plantingYear: {
                bsonType: "int",
                minimum: 1990,
                maximum: new Date().getFullYear(),
              },

              area: {
                bsonType: "object",
                required: ["value"],
                properties: {
                  value: {
                    bsonType: "number",
                    minimum: 0.1,
                  },
                  unit: {
                    enum: ["ACRE", "HECTARE"],
                  },
                },
              },

              soilType: {
                enum: [
                  "RED_SANDY",
                  "BLACK_COTTON",
                  "ALLUVIAL",
                  "LATERITE",
                  "LOAMY",
                  "OTHER",
                ],
              },

              irrigationType: {
                enum: ["DRIP", "SPRINKLER", "FLOOD", "RAINFED"],
              },

              organicPractice: {
                bsonType: "bool",
              },

              certification: {
                enum: ["NONE", "ORGANIC", "GLOBAL_GAP", "OTHER"],
              },

              towerId: {
                bsonType: "objectId",
              },

              isActive: {
                bsonType: "bool",
              },

              createdBy: {
                enum: ["USER", "ADMIN", "SYSTEM"],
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
    await db.collection("farms").drop();
  },
};
