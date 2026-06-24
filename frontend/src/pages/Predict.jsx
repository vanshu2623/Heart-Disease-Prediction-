import React, { useState } from "react";
import api from "../api/axios";
import RiskGauge from "../components/RiskGauge";

const initialForm = {
  age: "",
  sex: "1",
  cp: "0",
  trestbps: "",
  chol: "",
  fbs: "0",
  restecg: "0",
  thalach: "",
  exang: "0",
  oldpeak: "",
  slope: "0",
  ca: "0",
  thal: "1",
};

const fieldGroups = [
  {
    title: "Personal",
    fields: [
      { name: "age", label: "Age (years)", type: "number", min: 1, max: 120 },
      {
        name: "sex",
        label: "Sex",
        type: "select",
        options: [
          { value: "1", label: "Male" },
          { value: "0", label: "Female" },
        ],
      },
    ],
  },
  {
    title: "Vitals & labs",
    fields: [
      { name: "trestbps", label: "Resting blood pressure (mm Hg)", type: "number", min: 60, max: 260 },
      { name: "chol", label: "Serum cholesterol (mg/dl)", type: "number", min: 80, max: 700 },
      {
        name: "fbs",
        label: "Fasting blood sugar > 120 mg/dl?",
        type: "select",
        options: [
          { value: "0", label: "No" },
          { value: "1", label: "Yes" },
        ],
      },
      {
        name: "restecg",
        label: "Resting ECG result",
        type: "select",
        options: [
          { value: "0", label: "Normal" },
          { value: "1", label: "ST-T wave abnormality" },
          { value: "2", label: "Probable/definite left ventricular hypertrophy" },
        ],
      },
    ],
  },
  {
    title: "Exercise test",
    fields: [
      {
        name: "cp",
        label: "Chest pain type",
        type: "select",
        options: [
          { value: "0", label: "Typical angina" },
          { value: "1", label: "Atypical angina" },
          { value: "2", label: "Non-anginal pain" },
          { value: "3", label: "Asymptomatic" },
        ],
      },
      { name: "thalach", label: "Max heart rate achieved", type: "number", min: 60, max: 250 },
      {
        name: "exang",
        label: "Exercise-induced angina?",
        type: "select",
        options: [
          { value: "0", label: "No" },
          { value: "1", label: "Yes" },
        ],
      },
      { name: "oldpeak", label: "ST depression (oldpeak)", type: "number", min: 0, max: 10, step: 0.1 },
      {
        name: "slope",
        label: "Slope of peak exercise ST segment",
        type: "select",
        options: [
          { value: "0", label: "Upsloping" },
          { value: "1", label: "Flat" },
          { value: "2", label: "Downsloping" },
        ],
      },
    ],
  },
  {
    title: "Imaging",
    fields: [
      {
        name: "ca",
        label: "Major vessels colored by fluoroscopy",
        type: "select",
        options: ["0", "1", "2", "3", "4"].map((v) => ({ value: v, label: v })),
      },
      {
        name: "thal",
        label: "Thalassemia test result",
        type: "select",
        options: [
          { value: "0", label: "Not tested" },
          { value: "1", label: "Normal" },
          { value: "2", label: "Fixed defect" },
          { value: "3", label: "Reversible defect" },
        ],
      },
    ],
  },
];

const Predict = () => {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (name, value) => setForm({ ...form, [name]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    setResult(null);
    try {
      const { data } = await api.post("/predictions", form);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't run the check. Please review your entries.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <p className="eyebrow">Risk estimator</p>
      <h1>Run a new heart disease risk check</h1>
      <p className="auth-subtitle">
        Enter the clinical values below. This tool gives an estimate, not a diagnosis — see the
        note at the bottom of your result.
      </p>

      <div className="predict-layout">
        <form onSubmit={handleSubmit} className="clinical-form">
          {fieldGroups.map((group) => (
            <fieldset key={group.title}>
              <legend>{group.title}</legend>
              <div className="field-grid">
                {group.fields.map((field) => (
                  <label key={field.name}>
                    {field.label}
                    {field.type === "select" ? (
                      <select
                        value={form[field.name]}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                      >
                        {field.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="number"
                        min={field.min}
                        max={field.max}
                        step={field.step || 1}
                        value={form[field.name]}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        required
                      />
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Analyzing…" : "Estimate my risk"}
          </button>
        </form>

        <aside className="result-panel">
          {!result ? (
            <div className="result-placeholder">
              <p>Your result will appear here once you submit the form.</p>
            </div>
          ) : (
            <div className="result-card">
              <RiskGauge score={result.prediction.riskScore} level={result.prediction.riskLevel} />
              <p className={`risk-tag risk-tag-${result.prediction.riskLevel}`}>
                {result.prediction.riskLevel} risk
              </p>

              {result.prediction.topFactors?.length > 0 && (
                <div className="factor-list">
                  <p className="factor-list-title">Top contributing factors</p>
                  <ul>
                    {result.prediction.topFactors.map((f) => (
                      <li key={f.label}>{f.label}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="disclaimer">{result.disclaimer}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default Predict;