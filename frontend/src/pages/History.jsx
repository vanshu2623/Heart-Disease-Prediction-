import React, { useEffect, useState } from "react";
import api from "../api/axios";

const levelLabel = { low: "Low", moderate: "Moderate", high: "High" };

const formatDate = (value) =>
  new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const History = () => {
  const [predictions, setPredictions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/predictions?page=${page}&limit=10`);
      setPredictions(data.predictions);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
  }, []);

  return (
    <div className="page">
      <p className="eyebrow">Your records</p>
      <h1>Past risk checks</h1>

      <div className="ledger-card">
        {loading ? (
          <p className="empty-state">Loading your history…</p>
        ) : predictions.length === 0 ? (
          <p className="empty-state">No checks yet. Run your first one from "New check".</p>
        ) : (
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Age</th>
                <th>Risk level</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((p) => (
                <tr key={p._id} className="ledger-row">
                  <td className="ledger-date">{formatDate(p.createdAt)}</td>
                  <td>{p.input.age}</td>
                  <td>
                    <span className={`risk-tag risk-tag-${p.riskLevel}`}>{levelLabel[p.riskLevel]}</span>
                  </td>
                  <td className="ledger-amount">{Math.round(p.riskScore * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn-ghost"
            disabled={pagination.page <= 1}
            onClick={() => load(pagination.page - 1)}
          >
            ← Previous
          </button>
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            className="btn-ghost"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => load(pagination.page + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default History;