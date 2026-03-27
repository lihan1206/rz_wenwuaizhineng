import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    nickName: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

export const AdminUser = mongoose.model("AdminUser", adminSchema);
