import mongoose from "mongoose";

const tagSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  color: {
    type: String,
    default: "#9CA3AF", // gray mặc định
  },
});

const Tag = mongoose.model("Tag", tagSchema);
export default Tag;
