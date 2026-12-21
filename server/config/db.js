import mongoose from 'mongoose'

const LOCAL_URI = 'mongodb://127.0.0.1:27017/xblogapp'

export default async function connectDB() {
  let uri = process.env.MONGO_URI
  if (!uri) {
    // Lets the app run on a machine with local MongoDB and no .env.
    console.warn(`MONGO_URI is not set; trying local MongoDB at ${LOCAL_URI}`)
    uri = LOCAL_URI
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 })
  console.log(`MongoDB connected: ${mongoose.connection.host}`)
}
