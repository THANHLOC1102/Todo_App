import mongoose from "mongoose"
export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
    
        console.log("Kết nối thành công với db")
    } catch (error) {
        console.error("Lỗi kết nối với db:", error)
        process.exit(1); //exit with error
    }
}