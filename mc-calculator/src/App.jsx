import { useState } from "react";

const CONFIGS = {
  licence: [
    { title: "L1 — Première année", sems: [{ label: "Semestre 1" }, { label: "Semestre 2" }] },
    { title: "L2 — Deuxième année", sems: [{ label: "Semestre 3" }, { label: "Semestre 4" }] },
    { title: "L3 — Troisième année", sems: [{ label: "Semestre 5", note: "× 0.5" }, { label: "Semestre 6", note: "× 0.5" }] },
  ],
  master: [
    { title: "M1 — Première année", sems: [{ label: "Semestre 1" }, { label: "Semestre 2" }] },
    { title: "M2 — Deuxième année", sems: [{ label: "Semestre 3" }, { label: "Semestre 4" }] },
  ],
};

function SemesterRow({ label, value, onChange, note }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
      <label style={{ width: "100px", fontSize: "13px", color: "#94a3b8" }}>{label}</label>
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
      {note && <span style={{ fontSize: "11px", color: "#f97316", whiteSpace: "nowrap" }}>{note}</span>}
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
  const cfg = CONFIGS[degree];

  // grades[yearIndex][semIndex]
  const [grades, setGrades] = useState({ licence: [["", ""], ["", ""], ["", ""]], master: [["", ""], ["", ""]] });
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

  const updateGrade = (yi, si, val) => {
    setGrades((prev) => {
      const next = { ...prev, [degree]: prev[degree].map((yr) => [...yr]) };
      next[degree][yi][si] = val;
      return next;
    });
    setResult(null);
  };

  const calculate = () => {
    setError("");
    setResult(null);

    const yearAvgs = [];
    const breakdown = [];
    let valid = true;

    cfg.forEach((yr, yi) => {
      const gs = yr.sems.map((_, si) => parseFloat(grades[degree][yi][si]));
      if (gs.some((g) => isNaN(g) || g < 0 || g > 20)) {
        valid = false;
        return;
      }

      let avg;
      if (degree === "licence" && yi === 2) {
        // L3: weighted 0.5 / 0.5
        avg = gs[0] * 0.5 + gs[1] * 0.5;
        breakdown.push(`moy_L3 = ${gs[0].toFixed(2)}×0.5 + ${gs[1].toFixed(2)}×0.5 = ${avg.toFixed(4)}`);
      } else {
        // All other years: simple average of 2 semesters
        avg = (gs[0] + gs[1]) / 2;
        const lbl = degree === "licence" ? `moy_L${yi + 1}` : `moy_M${yi + 1}`;
        breakdown.push(`${lbl} = (${gs[0].toFixed(2)} + ${gs[1].toFixed(2)}) / 2 = ${avg.toFixed(4)}`);
      }
      yearAvgs.push(avg);
    });

    if (!valid || yearAvgs.length !== cfg.length) {
      setError(`Veuillez saisir des notes valides (0–20) pour tous les semestres.`);
      return;
    }

    const rVal = parseFloat(r) || 0;
    const dVal = parseFloat(d) || 0;
    const sVal = parseFloat(s) || 0;

    // MSE = sum of year averages / number of years
    const MSE = yearAvgs.reduce((a, b) => a + b, 0) / yearAvgs.length;
    const penalty = 0.04 * (rVal + dVal / 2 + sVal / 4);
    const MC = MSE * (1 - penalty);

    const sumStr = yearAvgs.map((a) => a.toFixed(4)).join(" + ");
    breakdown.push(`MSE = (${sumStr}) / ${yearAvgs.length} = ${MSE.toFixed(4)}`);

    setResult({ yearAvgs, MSE: MSE.toFixed(4), penalty: penalty.toFixed(4), MC: MC.toFixed(4), breakdown });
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
            a = 0.04 — MSE = (moy_L1 + moy_L2 + moy_L3) / 3
          </div>
        </div>

        {/* Degree selector */}
        <div style={{ marginBottom: "24px" }}>
          <div style={labelStyle}>Niveau d'études</div>
          <div style={{ display: "flex", gap: "8px" }}>
            {["licence", "master"].map((deg) => (
              <button
                key={deg}
                onClick={() => handleDegreeChange(deg)}
                style={{
                  flex: 1,
                  padding: "9px",
                  borderRadius: "6px",
                  border: degree === deg ? "1px solid #3b82f6" : "1px solid #1e293b",
                  background: degree === deg ? "#1e3a5f" : "#0f172a",
                  color: degree === deg ? "#93c5fd" : "#475569",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontFamily: "inherit",
                  textTransform: "capitalize",
                }}
              >
                {deg} ({CONFIGS[deg].length * 2} sem.)
              </button>
            ))}
          </div>
        </div>

        {/* Semester grades by year */}
        <div style={{ marginBottom: "24px" }}>
          <div style={labelStyle}>Moyennes par semestre</div>
          {cfg.map((yr, yi) => (
            <div key={yi} style={{ marginBottom: "16px" }}>
              <div style={{
                fontSize: "11px",
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                marginBottom: "8px",
                paddingBottom: "4px",
                borderBottom: "1px solid #1e293b",
              }}>
                {yr.title}
              </div>
              {yr.sems.map((sem, si) => (
                <SemesterRow
                  key={si}
                  label={sem.label}
                  value={grades[degree][yi][si]}
                  onChange={(v) => updateGrade(yi, si, v)}
                  note={sem.note || null}
                />
              ))}
            </div>
          ))}
          {degree === "licence" && (
            <div style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}>
              S5 et S6 sont pondérés dans L3 (0.7 / 0.3)
            </div>
          )}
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
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {result.yearAvgs.map((avg, i) => (
                <Row
                  key={i}
                  label={degree === "licence" ? `Moyenne L${i + 1}` : `Moyenne M${i + 1}`}
                  value={avg.toFixed(4)}
                />
              ))}
              <div style={{ borderTop: "1px solid #1e293b", paddingTop: "10px", marginTop: "2px" }}>
                <Row label="MSE (moy. des années)" value={result.MSE} />
              </div>
              <Row label="Coefficient de pénalité" value={result.penalty} accent="#f97316" />
              <div style={{ borderTop: "1px solid #1e293b", paddingTop: "10px", marginTop: "2px" }}>
                <Row label="MC — Moyenne de classement" value={result.MC} accent="#34d399" big />
              </div>
            </div>

            {/* Step-by-step breakdown */}
            <div style={{
              marginTop: "16px",
              padding: "10px 12px",
              background: "#0f172a",
              borderRadius: "6px",
              fontSize: "11px",
              color: "#475569",
              lineHeight: "1.8",
            }}>
              {result.breakdown.map((line, i) => <div key={i}>{line}</div>)}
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