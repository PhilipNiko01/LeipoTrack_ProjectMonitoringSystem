import mongoose from "mongoose";

const dbConnection = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 20000, // Set a higher timeout to prevent early failures
      connectTimeoutMS: 20000,         // Adjust connection timeout
    });

    console.log("Database Connected");
  } catch (error) {
    console.error("DB Error: ", error.message);
  }
};

export default dbConnection;
