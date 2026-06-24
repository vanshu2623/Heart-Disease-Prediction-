const { validationResult } = require("express-validator");
const Prediction = require("../models/Prediction");
const { predictHeartDiseaseRisk } = require("../utils/heartDiseaseModel");

// @route   POST /api/predictions
// @access  Private
const createPrediction = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const input = {
      age: Number(req.body.age),
      sex: Number(req.body.sex),
      cp: Number(req.body.cp),
      trestbps: Number(req.body.trestbps),
      chol: Number(req.body.chol),
      fbs: Number(req.body.fbs),
      restecg: Number(req.body.restecg),
      thalach: Number(req.body.thalach),
      exang: Number(req.body.exang),
      oldpeak: Number(req.body.oldpeak),
      slope: Number(req.body.slope),
      ca: Number(req.body.ca),
      thal: Number(req.body.thal),
    };

    const { riskScore, riskLevel, topFactors } = predictHeartDiseaseRisk(input);

    const prediction = await Prediction.create({
      user: req.user._id,
      input,
      riskScore,
      riskLevel,
      topFactors,
    });

    res.status(201).json({
      message: "Prediction generated",
      prediction,
      disclaimer:
        "This is an automated estimate based on a simplified model and is not a medical diagnosis. Please consult a qualified doctor for any health concerns.",
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/predictions?page=1&limit=10
// @access  Private
const getPredictions = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);

    const [predictions, total] = await Promise.all([
      Prediction.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Prediction.countDocuments({ user: req.user._id }),
    ]);

    res.json({
      predictions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/predictions/:id
// @access  Private
const getPredictionById = async (req, res, next) => {
  try {
    const prediction = await Prediction.findOne({ _id: req.params.id, user: req.user._id });
    if (!prediction) return res.status(404).json({ message: "Prediction not found" });
    res.json({ prediction });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPrediction, getPredictions, getPredictionById };