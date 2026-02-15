module.exports = {
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "pumpschedules" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("pumpschedules", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "pumpId",
              "dayOfWeek",
              "startTime",
              "endTime"
            ],
            properties: {
              pumpId: {
                bsonType: "objectId",
              },

              dayOfWeek: {
                enum: [
                  "MONDAY",
                  "TUESDAY",
                  "WEDNESDAY",
                  "THURSDAY",
                  "FRIDAY",
                  "SATURDAY",
                  "SUNDAY"
                ],
              },

              startTime: {
                bsonType: "string",
                description: "HH:mm format",
              },

              endTime: {
                bsonType: "string",
                description: "HH:mm format",
              },

              enabled: {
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
    await db.collection("pumpschedules").drop();
  },
};
