const express = require("express");
const { body } = require("express-validator");
const {
  createPrediction,
  getPredictions,
  getPredictionById,
} = require("../controllers/predictionController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

const predictionValidators = [
  body("age").isFloat({ min: 1, max: 120 }).withMessage("Age must be between 1 and 120"),
  body("sex").isIn(["0", "1"]).withMessage("Sex must be 0 (female) or 1 (male)"),
  body("cp").isIn(["0", "1", "2", "3"]).withMessage("Chest pain type must be 0-3"),
  body("trestbps").isFloat({ min: 60, max: 260 }).withMessage("Resting BP must be between 60 and 260"),
  body("chol").isFloat({ min: 80, max: 700 }).withMessage("Cholesterol must be between 80 and 700"),
  body("fbs").isIn(["0", "1"]).withMessage("Fasting blood sugar flag must be 0 or 1"),
  body("restecg").isIn(["0", "1", "2"]).withMessage("Resting ECG result must be 0-2"),
  body("thalach").isFloat({ min: 60, max: 250 }).withMessage("Max heart rate must be between 60 and 250"),
  body("exang").isIn(["0", "1"]).withMessage("Exercise-induced angina flag must be 0 or 1"),
  body("oldpeak").isFloat({ min: 0, max: 10 }).withMessage("Oldpeak must be between 0 and 10"),
  body("slope").isIn(["0", "1", "2"]).withMessage("ST slope must be 0-2"),
  body("ca").isIn(["0", "1", "2", "3", "4"]).withMessage("Number of major vessels must be 0-4"),
  body("thal").isIn(["0", "1", "2", "3"]).withMessage("Thalassemia result must be 0-3"),
];

router.post("/", predictionValidators, createPrediction);
router.get("/", getPredictions);
router.get("/:id", getPredictionById);

module.exports = router;