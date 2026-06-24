/**
 * Heart disease risk model.
 *
 * This is a simplified logistic-regression-style heuristic, not a model
 * trained on real patient data. The feature weights below were chosen to
 * reflect well-known, general risk associations (age, cholesterol, max
 * heart rate, number of vessels blocked, etc.) from public cardiology
 * literature and the structure of the classic UCI Heart Disease dataset.
 *
 * For a production-grade tool, replace `weights` below with coefficients
 * learned by actually training a model (e.g. scikit-learn LogisticRegression
 * or XGBoost) on a labeled dataset, then export the learned weights/scaler
 * here, or serve predictions from a small Python/Flask microservice.
 *
 * This output must never be presented as a medical diagnosis.
 */

// Approximate population mean/std used to standardize continuous features
// (values in the ballpark of the classic Cleveland heart-disease dataset).
const SCALER = {
  age: { mean: 54.4, std: 9.0 },
  trestbps: { mean: 131.6, std: 17.6 },
  chol: { mean: 246.7, std: 51.8 },
  thalach: { mean: 149.6, std: 22.9 },
  oldpeak: { mean: 1.04, std: 1.16 },
};

// Hand-set heuristic weights (positive = increases risk, negative = protective)
const WEIGHTS = {
  age: 0.45,
  sex: 0.6, // 1 = male
  cp: 0.35, // chest pain type, 0-3
  trestbps: 0.25,
  chol: 0.2,
  fbs: 0.15, // fasting blood sugar > 120 mg/dl
  restecg: 0.1,
  thalach: -0.55, // higher achieved heart rate ~ better exercise tolerance
  exang: 0.55, // exercise-induced angina
  oldpeak: 0.5,
  slope: 0.4,
  ca: 0.65, // number of major vessels showing blockage, strongest signal
  thal: 0.45,
};

const INTERCEPT = -0.35;

const standardize = (value, key) => {
  const { mean, std } = SCALER[key];
  return (value - mean) / std;
};

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

/**
 * @param {object} input - the 13 standard clinical features
 * @returns {{ riskScore: number, riskLevel: string, topFactors: Array }}
 */
function predictHeartDiseaseRisk(input) {
  const standardized = {
    age: standardize(input.age, "age"),
    trestbps: standardize(input.trestbps, "trestbps"),
    chol: standardize(input.chol, "chol"),
    thalach: standardize(input.thalach, "thalach"),
    oldpeak: standardize(input.oldpeak, "oldpeak"),
    sex: input.sex,
    cp: input.cp,
    fbs: input.fbs,
    restecg: input.restecg,
    exang: input.exang,
    slope: input.slope,
    ca: input.ca,
    thal: input.thal,
  };

  let z = INTERCEPT;
  const contributions = [];

  for (const key of Object.keys(WEIGHTS)) {
    const contribution = WEIGHTS[key] * standardized[key];
    z += contribution;
    contributions.push({ key, contribution });
  }

  const riskScore = sigmoid(z);

  let riskLevel = "low";
  if (riskScore >= 0.66) riskLevel = "high";
  else if (riskScore >= 0.33) riskLevel = "moderate";

  const labels = {
    age: "Age",
    sex: "Sex (male)",
    cp: "Chest pain type",
    trestbps: "Resting blood pressure",
    chol: "Cholesterol",
    fbs: "Fasting blood sugar",
    restecg: "Resting ECG result",
    thalach: "Max heart rate achieved",
    exang: "Exercise-induced angina",
    oldpeak: "ST depression (oldpeak)",
    slope: "ST segment slope",
    ca: "Major vessels blocked",
    thal: "Thalassemia result",
  };

  const topFactors = contributions
    .filter((c) => c.contribution > 0)
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 4)
    .map((c) => ({ label: labels[c.key], contribution: Number(c.contribution.toFixed(3)) }));

  return {
    riskScore: Number(riskScore.toFixed(4)),
    riskLevel,
    topFactors,
  };
}

module.exports = { predictHeartDiseaseRisk };