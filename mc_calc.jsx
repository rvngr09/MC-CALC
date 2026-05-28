import { useState } from "react";

const DEGREE_SEMESTERS = { licence: 6, master: 4 };

function SemesterRow({ index, value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
      <label style={{ width: "90px", fontSize: "13px", color: "#94a3b8" }}>
        Semestre {index + 1}
      </label>
      <input
        type="number"
        min="0"
        max="20"
        step="0.01"
        placeholder="0.00 – 20"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={inputStyle}
      />
    </div>
  );
}

const inputStyle = {
  flex: 1,
  background: "#0f172a",
  border: "1px solid #1e293b",
  borderRadius: "6px",
  color: "#e2e8f0",
  padding: "8px 12px",
  fontSize: "14px",
  outline: "none",
  fontFamily: "inherit",
};

const labelStyle = {
  display: "block",
  fontSize: "12px",
  color: "#64748b",
  marginBottom: "6px",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

const fieldStyle = {
  background: "#0f172a",
  border: "1px solid #1e293b",
  borderRadius: "6px",
  color: "#e2e8f0",
  padding: "8px 12px",
  fontSize: "14px",
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

export default function App() {
  const [degree, setDegree] = useState("licence");
  const n = DEGREE_SEMESTERS[degree];
  const [grades, setGrades] = useState(Array(6).fill(""));
  const [r, setR] = useState("");
  const [d, setD] = useState("");
  const [s, setS] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleDegreeChange = (val) => {
    setDegree(val);
    setResult(null);
    setError("");
  };

  const updateGrade = (i, val) => {
    const updated = [...grades];
    updated[i] = val;
    setGrades(updated);
    setResult(null);
  };

  const calculate = () => {
    setError("");
    setResult(null);

    const semGrades = grades.slice(0, n).map((g) => parseFloat(g));
    if (semGrades.some((g) => isNaN(g) || g < 0 || g > 20)) {
      setError(`Please enter valid grades (0–20) for all ${n} semesters.`);
      return;
    }

    const rVal = parseFloat(r);
    const dVal = parseFloat(d);
    const sVal = parseFloat(s);

    if ([rVal, dVal, sVal].some(isNaN)) {
      setError("Please fill in r, d, and s values.");
      return;
    }

    const MSE = semGrades.reduce((a, b) => a + b, 0) / n;
    const a = 0.04;
    const penalty = a * (rVal + dVal / 2 + sVal / 4);
    const MC = MSE * (1 - penalty);

    setResult({ MSE: MSE.toFixed(4), penalty: penalty.toFixed(4), MC: MC.toFixed(4) });
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#020817",
      color: "#e2e8f0",
      fontFamily: "'DM Mono', 'Courier New', monospace",
      display: "flex",
      justifyContent: "center",
      alignItems: "flex-start",
      padding: "40px 16px",
    }}>
      <div style={{ width: "100%", maxWidth: "480px" }}>

        {/* Header */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{ fontSize: "11px", color: "#475569", letterSpacing: "0.15em", marginBottom: "6px" }}>
            ART. 3 — FORMULE OFFICIELLE
          </div>
          <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 600, color: "#f1f5f9" }}>
            Moyenne de Classement
          </h1>
          <div style={{
            marginTop: "10px",
            padding: "10px 14px",
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: "8px",
            fontSize: "13px",
            color: "#7dd3fc",
            letterSpacing: "0.04em",
          }}>
            MC = MSE × (1 − a(r + d/2 + s/4))
          </div>
          <div style={{ marginTop: "6px", fontSize: "11px", color: "#475569" }}>
            a = 0.04 (taux d'abattement fixe)
          </div>
        </div>

        {/* Degree selector */}
        <div style={{ marginBottom: "24px" }}>
          <div style={labelStyle}>Niveau d'études</div>
          <div style={{ display: "flex", gap: "8px" }}>
            {["licence", "master"].map((d) => (
              <button
                key={d}
                onClick={() => handleDegreeChange(d)}
                style={{
                  flex: 1,
                  padding: "9px",
                  borderRadius: "6px",
                  border: degree === d ? "1px solid #3b82f6" : "1px solid #1e293b",
                  background: degree === d ? "#1e3a5f" : "#0f172a",
                  color: degree === d ? "#93c5fd" : "#475569",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontFamily: "inherit",
                  textTransform: "capitalize",
                }}
              >
                {d} ({DEGREE_SEMESTERS[d]} sem.)
              </button>
            ))}
          </div>
        </div>

        {/* Semester grades */}
        <div style={{ marginBottom: "24px" }}>
          <div style={labelStyle}>Moyennes par semestre</div>
          {Array.from({ length: n }).map((_, i) => (
            <SemesterRow
              key={i}
              index={i}
              value={grades[i]}
              onChange={(v) => updateGrade(i, v)}
            />
          ))}
        </div>

        {/* Penalty inputs */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "12px",
          marginBottom: "28px",
        }}>
          {[
            { key: "r", label: "r — Redoublements", val: r, set: setR },
            { key: "d", label: "d — Admissions avec dettes", val: d, set: setD },
            { key: "s", label: "s — Rattrapages (semestre)", val: s, set: setS },
          ].map(({ key, label, val, set }) => (
            <div key={key}>
              <label style={labelStyle}>{label}</label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="0"
                value={val}
                onChange={(e) => { set(e.target.value); setResult(null); }}
                style={fieldStyle}
              />
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            marginBottom: "16px",
            padding: "10px 14px",
            background: "#2d1515",
            border: "1px solid #7f1d1d",
            borderRadius: "6px",
            fontSize: "13px",
            color: "#fca5a5",
          }}>
            {error}
          </div>
        )}

        {/* Calculate button */}
        <button
          onClick={calculate}
          style={{
            width: "100%",
            padding: "12px",
            background: "#1d4ed8",
            border: "none",
            borderRadius: "8px",
            color: "#fff",
            fontSize: "14px",
            fontFamily: "inherit",
            cursor: "pointer",
            letterSpacing: "0.05em",
          }}
        >
          Calculer →
        </button>

        {/* Result */}
        {result && (
          <div style={{
            marginTop: "24px",
            padding: "20px",
            background: "#0a1628",
            border: "1px solid #1e3a5f",
            borderRadius: "10px",
          }}>
            <div style={{ fontSize: "11px", color: "#475569", letterSpacing: "0.1em", marginBottom: "16px" }}>
              RÉSULTAT
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Row label="MSE (moy. des semestres)" value={result.MSE} />
              <Row label="Coefficient de pénalité" value={result.penalty} accent="#f97316" />
              <div style={{ borderTop: "1px solid #1e293b", paddingTop: "12px", marginTop: "4px" }}>
                <Row label="MC — Moyenne de classement" value={result.MC} accent="#34d399" big />
              </div>
            </div>
          </div>
        )}

        <div style={{ marginTop: "24px", fontSize: "11px", color: "#334155", textAlign: "center" }}>
          Conforme à l'Art. 3 du règlement des études
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, accent = "#7dd3fc", big = false }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontSize: big ? "14px" : "12px", color: "#64748b" }}>{label}</span>
      <span style={{ fontSize: big ? "22px" : "15px", color: accent, fontWeight: big ? 700 : 400 }}>
        {value}
      </span>
    </div>
  );
}