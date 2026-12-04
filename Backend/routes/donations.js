const router = require("express").Router();
const mongoose = require("mongoose");
const Request = require("../models/Request");
const Donation = require("../models/Donation");

// Create a pledge. Reserve the quantity immediately so multiple donors cannot over-pledge.
router.post("/", async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { requestId, donorName, phone = "", quantity } = req.body;
    const amount = Number(quantity);
    if (!requestId || !donorName || !Number.isInteger(amount) || amount < 1) {
      return res.status(400).json({ message: "Request, donor name and a positive whole-number quantity are required." });
    }
    let donation;
    await session.withTransaction(async () => {
      const request = await Request.findById(requestId).session(session);
      if (!request) throw new Error("Request not found");
      if (request.status === "Fulfilled" || request.quantityRemaining < amount) {
        throw new Error(`Only ${request.quantityRemaining} item(s) remain needed.`);
      }
      request.quantityRemaining -= amount;
      request.status = request.quantityRemaining === 0 ? "Fulfilled" : "Partially fulfilled";
      await request.save({ session });
      [donation] = await Donation.create([{ request: requestId, donorName, phone, quantity: amount }], { session });
    });
    res.status(201).json(donation);
  } catch (err) {
    res.status(400).json({ message: err.message || "Could not create pledge" });
  } finally { await session.endSession(); }
});

// Mark a pledge as delivered. The quantity was already reserved at pledge time.
router.patch("/:id/deliver", async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: "Donation not found" });
    if (donation.status === "Delivered") return res.status(409).json({ message: "This donation is already delivered." });
    donation.status = "Delivered";
    donation.deliveredAt = new Date();
    await donation.save();
    res.json(donation);
  } catch (err) { res.status(400).json({ message: "Invalid donation ID" }); }
});

router.get("/", async (req, res) => {
  try {
    const donations = await Donation.find().populate("request", "shelterName item location").sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;