import mongoose from 'mongoose';

export const connectMongoDB = async function (CONNECTION_URL) {
    const connection = await mongoose.connect(CONNECTION_URL);
    return connection;
}