import mongoose from "mongoose";

const bkashTokenSchema = new mongoose.Schema({
    token: String,
    expiresAt: Date,
}); 

const BkashToken = mongoose.models.BkashToken || mongoose.model("BkashToken", bkashTokenSchema);

export default BkashToken;