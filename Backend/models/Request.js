const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  shelterName: { type: String, required: true, trim: true },
  contactName: { type: String, trim: true, default: "" },
  location: { type: String, required: true, trim: true },
  item: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: "" },
  quantityNeeded: { type: Number, required: true, min: 1 },
  quantityRemaining: { type: Number, required: true, min: 0 },
  urgent: { type: Boolean, default: false },
  status: { type: String, enum: ["Open", "Partially fulfilled", "Fulfilled"], default: "Open" }
}, { timestamps: true });

requestSchema.index({ urgent: -1, createdAt: -1 });
module.exports = mongoose.model("Request", requestSchema);