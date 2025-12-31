import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGO_URL;

    if (!mongoURI) {
      throw new Error("MONGO_URL is not defined");
    }

    await mongoose.connect(mongoURI);

    if (process.env.NODE_ENV !== "test") {
      console.log("Database connected successfully");
    }
  } catch (err) {
    throw new Error("Failed To Connect MongoDB: " + err);
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  } catch (err) {
    console.error("Mongo disconnect error:", err);
  }
};
