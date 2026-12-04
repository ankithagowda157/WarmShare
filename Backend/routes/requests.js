const router = require("express").Router();
const Request = require("../models/Request");
const Donation = require("../models/Donation");

// Urgent requests appear first.
router.get("/", async (req, res) => {
  try {
    const requests = await Request.find().sort({ urgent: -1, createdAt: -1 });
    res.json(requests);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post("/", async (req, res) => {
  try {
    const { shelterName, location, item, quantityNeeded } = req.body;
    if (!shelterName || !location || !item || !Number.isInteger(Number(quantityNeeded)) || Number(quantityNeeded) < 1) {
      return res.status(400).json({ message: "Shelter, location, item and a quantity greater than zero are required." });
    }
    const request = await Request.create({
      ...req.body,
      quantityNeeded: Number(quantityNeeded),
      quantityRemaining: Number(quantityNeeded)
    });
    res.status(201).json(request);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.get("/:id", async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    const donations = await Donation.find({ request: request._id }).sort({ createdAt: -1 });
    res.json({ request, donations });
  } catch (err) { res.status(400).json({ message: "Invalid request ID" }); }
});

module.exports = router;