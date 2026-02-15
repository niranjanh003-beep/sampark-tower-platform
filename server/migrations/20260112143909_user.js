module.exports = {
  async up(db, client) {
    const collections = await db
      .listCollections({ name: "users" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("users", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["name", "email", "password", "role"],
            properties: {
              name: {
                bsonType: "string",
                description: "User full name",
              },

              email: {
                bsonType: "string",
                description: "User email address",
              },

              password: {
                bsonType: "string",
                description: "Hashed password",
              },

              role: {
                enum: ["USER", "ADMIN"],
                description: "User role",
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
      // ✅ If already exists, update existing docs to satisfy validator
      await db.collection("users").updateMany(
        { role: { $exists: false } },
        { $set: { role: "USER" } }
      );
    }
  },

  async down(db, client) {
    await db.collection("users").drop();
  },
};
