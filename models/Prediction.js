const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    input: {
      age: { type: Number, required: true },
      sex: { type: Number, required: true }, // 1 = male, 0 = female
      cp: { type: Number, required: true }, // chest pain type 0-3
      trestbps: { type: Number, required: true }, // resting blood pressure
      chol: { type: Number, required: true }, // serum cholesterol mg/dl
      fbs: { type: Number, required: true }, // fasting blood sugar > 120 mg/dl (1/0)
      restecg: { type: Number, required: true }, // resting ECG result 0-2
      thalach: { type: Number, required: true }, // max heart rate achieved
      exang: { type: Number, required: true }, // exercise induced angina (1/0)
      oldpeak: { type: Number, required: true }, // ST depression induced by exercise
      slope: { type: Number, required: true }, // slope of peak exercise ST segment 0-2
      ca: { type: Number, required: true }, // number of major vessels colored (0-4)
      thal: { type: Number, required: true }, // thalassemia 0-3
    },
    riskScore: {
      type: Number, // 0 to 1 probability
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ["low", "moderate", "high"],
      required: true,
    },
    topFactors: [
      {
        label: String,
        contribution: Number,
      },
    ],
  },
  { timestamps: true }
);

predictionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Prediction", predictionSchema);