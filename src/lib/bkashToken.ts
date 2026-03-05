import mongoose from "mongoose";

const bkashTokenSchema = new mongoose.Schema({
    idToken: { type: String, required: true },
    refreshToken: { type: String, required: true },
}, { timestamps: true }); 

const BkashToken = mongoose.models.BkashToken || mongoose.model("BkashToken", bkashTokenSchema);

export default BkashToken;