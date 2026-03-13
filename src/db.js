import mongoose from "mongoose";

const DB_NAME = "brainlyNode";

const dbConnect = async () => {
  try {
    const connectInstance = await mongoose.connect(
      `${process.env.MONGODB_URL}/${DB_NAME}`
    );
    console.log(
      "MongoDB connected || DB Host : ",
      connectInstance.connection.host
    );
  } catch (error) {
    console.log("MongoDB Connection failed : ", error);
  }
};

export default dbConnect;
