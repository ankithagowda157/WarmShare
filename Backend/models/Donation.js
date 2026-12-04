const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: "Request", required: true },
  donorName: { type: String, required: true, trim: true },
  phone: { type: String, trim: true, default: "" },
  quantity: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ["Pledged", "Delivered"], default: "Pledged" },
  deliveredAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model("Donation", donationSchema);