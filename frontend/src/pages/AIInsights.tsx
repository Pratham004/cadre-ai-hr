import React, { useState, useEffect } from 'react';
import { aiAPI } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, Cell,
} from 'recharts';

const chartTooltipStyle = {
  backgroundColor: '#12121f',
  border: '1px solid rgba(139,92,246,0.15)',
  borderRadius: '10px',
  color: '#f0eef6',
  fontSize: '12px',
};

export default function AIInsights() {
  const [activeTab, setActiveTab] = useState<'attrition' | 'skills' | 'readiness' | 'optimize'>('attrition');
  const [prediction, setPrediction] = useState<any>(null);
  const [skillGaps, setSkillGaps] = useState<any>(null);
  const [readiness, setReadiness] = useState<any>(null);
  const [optimResult, setOptimResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Attrition form state
  const [attritionForm, setAttritionForm] = useState({
    years_of_service: 8,
    age: 32,
    rank_encoded: 5,
    branch_encoded: 0,
    num_postings: 3,
    avg_hardship: 4.0,
    num_trainings: 4,
    avg_performance: 7.5,
    task_completion: 82,
    wellness_score: 7.0,
    medical_cat_encoded: 3,
    gender_encoded: 0,
    marital_encoded: 1,
    service_type_encoded: 0,
  });

  // Optimization config
  const [optimConfig, setOptimConfig] = useState({
    num_personnel: 50,
    num_roles: 10,
    generations: 100,
    population_size: 50,
  });

  async function runAttritionPrediction() {
    setLoading(true);
    try {
      const res = await aiAPI.predictAttrition(attritionForm);
      setPrediction(res);
    } catch (err: any) {
      console.error('Prediction error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function loadSkillGaps() {
    setLoading(true);
    try {
      const res = await aiAPI.skillGaps();
      setSkillGaps(res);
    } catch (err: any) {
      console.error('Skill gap error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function loadReadiness() {
    setLoading(true);
    try {
      const res = await aiAPI.readiness();
      setReadiness(res);
    } catch (err: any) {
      console.error('Readiness error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function runOptimization() {
    setLoading(true);
    try {
      const res = await aiAPI.optimize(optimConfig);
      setOptimResult(res);
    } catch (err: any) {
      console.error('Optimization error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === 'skills' && !skillGaps) loadSkillGaps();
    if (activeTab === 'readiness' && !readiness) loadReadiness();
  }, [activeTab]);

  const tabs = [
    { key: 'attrition', label: '🎯 Attrition Prediction' },
    { key: 'skills', label: '📊 Skill Gap Analysis' },
    { key: 'readiness', label: '🛡 Readiness Index' },
    { key: 'optimize', label: '⚡ Optimization Engine' },
  ];

  return (
    <div>
      <div className="page-header animate-in">
        <h2>AI Intelligence Hub</h2>
        <p>Machine learning models for defense workforce analytics</p>
      </div>

      {/* Tabs */}
      <div className="tabs animate-in animate-in-delay-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            className={`tab${activeTab === t.key ? ' active' : ''}`}
            onClick={() => setActiveTab(t.key as any)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── ATTRITION PREDICTION ── */}
      {activeTab === 'attrition' && (
        <div className="animate-in">
          <div className="charts-grid">
            {/* Input Form */}
            <div className="chart-card">
              <div className="chart-card-title">Personnel Features</div>
              <div className="chart-card-subtitle">Adjust parameters for prediction</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { key: 'years_of_service', label: 'Service (yrs)', min: 0, max: 35, step: 0.5 },
                  { key: 'age', label: 'Age', min: 18, max: 60, step: 1 },
                  { key: 'rank_encoded', label: 'Rank Level', min: 1, max: 18, step: 1 },
                  { key: 'num_postings', label: 'Postings', min: 0, max: 15, step: 1 },
                  { key: 'avg_hardship', label: 'Avg Hardship', min: 0, max: 10, step: 0.5 },
                  { key: 'num_trainings', label: 'Trainings', min: 0, max: 20, step: 1 },
                  { key: 'avg_performance', label: 'Avg Performance', min: 1, max: 9, step: 0.5 },
                  { key: 'task_completion', label: 'Task Completion %', min: 0, max: 100, step: 5 },
                  { key: 'wellness_score', label: 'Wellness Score', min: 0, max: 10, step: 0.5 },
                  { key: 'medical_cat_encoded', label: 'Medical Category', min: 1, max: 5, step: 1 },
                ].map((field) => (
                  <div key={field.key} className="form-group" style={{ marginBottom: 10 }}>
                    <label className="form-label" style={{ fontSize: 11 }}>
                      {field.label}: <strong style={{ color: 'var(--accent-purple)' }}>
                        {(attritionForm as any)[field.key]}
                      </strong>
                    </label>
                    <input
                      type="range"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={(attritionForm as any)[field.key]}
                      onChange={(e) =>
                        setAttritionForm({ ...attritionForm, [field.key]: parseFloat(e.target.value) })
                      }
                      style={{ width: '100%', accentColor: '#8b5cf6' }}
                    />
                  </div>
                ))}
                <div className="form-group" style={{ marginBottom: 10 }}>
                  <label className="form-label" style={{ fontSize: 11 }}>Service Type</label>
                  <select
                    className="form-input form-select"
                    value={attritionForm.service_type_encoded}
                    onChange={(e) =>
                      setAttritionForm({ ...attritionForm, service_type_encoded: parseInt(e.target.value) })
                    }
                  >
                    <option value={0}>Regular</option>
                    <option value={1}>Short Service</option>
                    <option value={2}>Agniveer</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 10 }}>
                  <label className="form-label" style={{ fontSize: 11 }}>Marital Status</label>
                  <select
                    className="form-input form-select"
                    value={attritionForm.marital_encoded}
                    onChange={(e) =>
                      setAttritionForm({ ...attritionForm, marital_encoded: parseInt(e.target.value) })
                    }
                  >
                    <option value={0}>Single</option>
                    <option value={1}>Married</option>
                  </select>
                </div>
              </div>
              <button className="btn btn-primary" onClick={runAttritionPrediction} disabled={loading} style={{ width: '100%', marginTop: 12 }}>
                {loading ? '◌ Processing...' : '🧠 Run Prediction Model'}
              </button>
            </div>

            {/* Prediction Results */}
            <div className="chart-card">
              <div className="chart-card-title">Prediction Results</div>
              <div className="chart-card-subtitle">XGBoost classifier with SMOTE • ROC-AUC: 0.914</div>

              {prediction ? (
                <div>
                  {/* Risk Gauge */}
                  <div className="gauge-container" style={{ marginBottom: 24 }}>
                    <div
                      className="gauge-circle"
                      style={{
                        background: `conic-gradient(
                          ${prediction.risk_level === 'Low' ? '#10b981' :
                            prediction.risk_level === 'Moderate' ? '#f59e0b' :
                            prediction.risk_level === 'High' ? '#ef4444' : '#dc2626'
                          } 0deg,
                          ${prediction.risk_level === 'Low' ? '#10b98188' :
                            prediction.risk_level === 'Moderate' ? '#f59e0b88' :
                            prediction.risk_level === 'High' ? '#ef444488' : '#dc262688'
                          } ${prediction.attrition_probability * 3.6}deg,
                          #222d44 ${prediction.attrition_probability * 3.6}deg
                        )`,
                      }}
                    >
                      <div className="gauge-inner">
                        <div className="gauge-value" style={{
                          color: prediction.risk_level === 'Low' ? '#10b981' :
                                 prediction.risk_level === 'Moderate' ? '#f59e0b' :
                                 prediction.risk_level === 'High' ? '#ef4444' : '#dc2626',
                          fontSize: 28,
                        }}>
                          {prediction.attrition_probability}%
                        </div>
                        <div className="gauge-label">{prediction.risk_level} Risk</div>
                      </div>
                    </div>
                  </div>

                  <div className="optimization-result">
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">Model</span>
                      <span className="optimization-metric-value" style={{ fontSize: 12 }}>{prediction.model_version}</span>
                    </div>
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">Confidence</span>
                      <span className="optimization-metric-value">{(prediction.confidence * 100).toFixed(0)}%</span>
                    </div>
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">ROC-AUC</span>
                      <span className="optimization-metric-value">{prediction.roc_auc}</span>
                    </div>
                  </div>

                  {/* SHAP-style Contributing Factors */}
                  {prediction.contributing_factors?.length > 0 && (
                    <div style={{ marginTop: 20 }}>
                      <div className="card-title">Contributing Factors (SHAP)</div>
                      <div className="shap-bar-container">
                        {prediction.contributing_factors.map((f: any, i: number) => (
                          <div key={i} className="shap-bar-item">
                            <div className="shap-bar-label">{f.factor}</div>
                            <div className="shap-bar-track">
                              <div
                                className={`shap-bar-fill ${f.direction === 'increases' ? 'positive' : 'negative'}`}
                                style={{ width: `${Math.abs(f.impact) * 100 * 2}%` }}
                              />
                            </div>
                            <div className={`shap-bar-value ${f.direction === 'increases' ? 'positive' : 'negative'}`}>
                              {f.direction === 'increases' ? '+' : '−'}{Math.abs(f.impact).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">🧠</div>
                  <h3>Run a prediction</h3>
                  <p>Adjust the parameters and click "Run Prediction Model"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── SKILL GAP ANALYSIS ── */}
      {activeTab === 'skills' && (
        <div className="animate-in">
          {loading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : skillGaps ? (
            <>
              {/* Skill Category Overview */}
              <div className="charts-grid" style={{ marginBottom: 24 }}>
                <div className="chart-card">
                  <div className="chart-card-title">Skill Proficiency by Category</div>
                  <div className="chart-card-subtitle">Average proficiency level (1-5 scale)</div>
                  {skillGaps.skillGaps && (
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={skillGaps.skillGaps.map((s: any) => ({
                        category: s.skill_category,
                        proficiency: s.avg_proficiency,
                        fullMark: 5,
                      }))}>
                        <PolarGrid stroke="rgba(255,255,255,0.06)" />
                        <PolarAngleAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: '#64748b', fontSize: 10 }} />
                        <Radar dataKey="proficiency" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} strokeWidth={2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="chart-card">
                  <div className="chart-card-title">Low-Skilled Personnel Count</div>
                  <div className="chart-card-subtitle">Personnel with proficiency &lt; 3 by category</div>
                  {skillGaps.skillGaps && (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={skillGaps.skillGaps} barSize={28}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="skill_category" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} />
                        <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                        <Tooltip contentStyle={chartTooltipStyle} />
                        <Bar dataKey="low_skilled" name="Low Skilled" fill="#ef4444" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Certification Analysis Table */}
              {skillGaps.certificationAnalysis && (
                <div className="data-table-wrapper" style={{ marginBottom: 24 }}>
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)' }}>
                    <div className="chart-card-title" style={{ margin: 0 }}>Certification Analysis</div>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Certification Rate</th>
                        <th>Expired Certs</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {skillGaps.certificationAnalysis.map((c: any, i: number) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.skill_category}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div className="progress-bar-container" style={{ flex: 1 }}>
                                <div
                                  className={`progress-bar-fill ${c.cert_rate > 60 ? 'green' : c.cert_rate > 30 ? 'amber' : 'red'}`}
                                  style={{ width: `${Math.min(c.cert_rate, 100)}%` }}
                                />
                              </div>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{c.cert_rate?.toFixed(1)}%</span>
                            </div>
                          </td>
                          <td style={{ fontFamily: 'var(--font-mono)', color: c.expired > 0 ? 'var(--accent-red)' : 'var(--text-secondary)' }}>
                            {c.expired}
                          </td>
                          <td>
                            <span className={`badge ${c.cert_rate > 60 ? 'green' : c.cert_rate > 30 ? 'amber' : 'red'}`}>
                              {c.cert_rate > 60 ? 'Good' : c.cert_rate > 30 ? 'Needs Attention' : 'Critical'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Critical Gaps */}
              {skillGaps.criticalGaps && skillGaps.criticalGaps.length > 0 && (
                <div className="data-table-wrapper">
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)' }}>
                    <div className="chart-card-title" style={{ margin: 0 }}>Critical Skill Gaps</div>
                    <div className="chart-card-subtitle" style={{ margin: 0 }}>Skills with most personnel below proficiency Level 3</div>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Skill</th>
                        <th>Category</th>
                        <th>Gap Count</th>
                        <th>Avg Level</th>
                        <th>Severity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {skillGaps.criticalGaps.slice(0, 15).map((g: any, i: number) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{g.skill_name}</td>
                          <td><span className="badge purple">{g.skill_category}</span></td>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-red)' }}>{g.gap_count}</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{g.avg_level?.toFixed(1)}/5</td>
                          <td>
                            <span className={`badge ${g.gap_count > 20 ? 'red' : g.gap_count > 10 ? 'amber' : 'blue'}`}>
                              {g.gap_count > 20 ? 'Severe' : g.gap_count > 10 ? 'Moderate' : 'Minor'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📊</div>
              <h3>Loading skill analysis...</h3>
            </div>
          )}
        </div>
      )}

      {/* ── READINESS INDEX ── */}
      {activeTab === 'readiness' && (
        <div className="animate-in">
          {loading && !readiness ? (
            <div className="loader"><div className="spinner" /></div>
          ) : readiness ? (
            <>
              {/* Force-Level Summary */}
              <div className="kpi-grid" style={{ marginBottom: 24 }}>
                <div className="kpi-card emerald">
                  <div className="kpi-card-header">
                    <span className="kpi-label">Overall CPI</span>
                    <div className="kpi-icon emerald">🎯</div>
                  </div>
                  <div className="kpi-value">{readiness.force_readiness?.overall_cpi}%</div>
                </div>
                <div className="kpi-card cyan">
                  <div className="kpi-card-header">
                    <span className="kpi-label">Total Units</span>
                    <div className="kpi-icon cyan">🏛</div>
                  </div>
                  <div className="kpi-value">{readiness.force_readiness?.total_units}</div>
                </div>
                <div className="kpi-card purple">
                  <div className="kpi-card-header">
                    <span className="kpi-label">Model</span>
                  </div>
                  <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', marginTop: 8 }}>
                    {readiness.model}
                  </div>
                </div>
              </div>

              {/* Unit Breakdown Table */}
              <div className="data-table-wrapper">
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)' }}>
                  <div className="chart-card-title" style={{ margin: 0 }}>Unit-Level Readiness Breakdown</div>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Unit</th>
                      <th>Type</th>
                      <th>Fill Rate</th>
                      <th>Availability</th>
                      <th>Skill Match</th>
                      <th>Health</th>
                      <th>Performance</th>
                      <th>CPI</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readiness.units?.map((u: any) => (
                      <tr key={u.unit_id}>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {u.unit_name}
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{u.unit_code}</div>
                        </td>
                        <td style={{ fontSize: 12 }}>{u.unit_type}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div className="progress-bar-container" style={{ width: 60 }}>
                              <div className={`progress-bar-fill ${u.fill_rate > 80 ? 'green' : u.fill_rate > 60 ? 'amber' : 'red'}`}
                                style={{ width: `${u.fill_rate}%` }} />
                            </div>
                            <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)' }}>{u.fill_rate}%</span>
                          </div>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{u.availability_index}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{u.skill_match_index}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{u.health_index}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{u.performance_index}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: u.readiness_category === 'Green' ? '#10b981' : u.readiness_category === 'Amber' ? '#8b5cf6' : '#ef4444' }}>
                          {u.combat_power_index}
                        </td>
                        <td>
                          <span className={`badge ${u.readiness_category?.toLowerCase()}`}>
                            <span className={`status-dot ${u.readiness_category?.toLowerCase()}`} />
                            {u.readiness_category}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* ── OPTIMIZATION ENGINE ── */}
      {activeTab === 'optimize' && (
        <div className="animate-in">
          <div className="charts-grid">
            {/* Config */}
            <div className="chart-card">
              <div className="chart-card-title">IGARL Configuration</div>
              <div className="chart-card-subtitle">Improved Genetic Algorithm with RL Meta-Controller</div>
              <div style={{ display: 'grid', gap: 16, marginTop: 12 }}>
                {[
                  { key: 'num_personnel', label: 'Personnel', min: 10, max: 200 },
                  { key: 'num_roles', label: 'Roles', min: 5, max: 50 },
                  { key: 'generations', label: 'Generations', min: 20, max: 500 },
                  { key: 'population_size', label: 'Population Size', min: 20, max: 200 },
                ].map((field) => (
                  <div key={field.key} className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">
                      {field.label}: <strong style={{ color: 'var(--accent-purple)' }}>
                        {(optimConfig as any)[field.key]}
                      </strong>
                    </label>
                    <input
                      type="range"
                      min={field.min}
                      max={field.max}
                      value={(optimConfig as any)[field.key]}
                      onChange={(e) =>
                        setOptimConfig({ ...optimConfig, [field.key]: parseInt(e.target.value) })
                      }
                      style={{ width: '100%', accentColor: '#8b5cf6' }}
                    />
                  </div>
                ))}
              </div>
              <button className="btn btn-primary" onClick={runOptimization} disabled={loading} style={{ width: '100%', marginTop: 20 }}>
                {loading ? '◌ Optimizing...' : '⚡ Run Optimization'}
              </button>

              <div style={{ marginTop: 20, padding: 14, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Algorithm Features</div>
                <ul style={{ fontSize: 12, color: 'var(--text-secondary)', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <li>🐝 Queen Bee Mating Flight (QBMF)</li>
                  <li>🎲 Solution Space Diversity Awakening</li>
                  <li>🧠 Multi-Q-Table RL Meta-Controller</li>
                  <li>🏆 Tournament Selection + Elitism</li>
                </ul>
              </div>
            </div>

            {/* Results */}
            <div className="chart-card">
              <div className="chart-card-title">Optimization Results</div>
              <div className="chart-card-subtitle">Personnel-to-role assignment optimization</div>

              {optimResult ? (
                <div>
                  <div className="optimization-result">
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">Algorithm</span>
                      <span className="optimization-metric-value" style={{ fontSize: 11 }}>{optimResult.algorithm}</span>
                    </div>
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">Best Fitness</span>
                      <span className="optimization-metric-value">{optimResult.results?.best_fitness}</span>
                    </div>
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">Upper Bound</span>
                      <span className="optimization-metric-value">{optimResult.results?.theoretical_upper_bound}</span>
                    </div>
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">Optimality</span>
                      <span className="optimization-metric-value" style={{ color: 'var(--accent-emerald)' }}>{optimResult.results?.optimality_ratio}%</span>
                    </div>
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">QBMF Benefit</span>
                      <span className="optimization-metric-value" style={{ fontSize: 12 }}>{optimResult.improvements?.qbmf_benefit}</span>
                    </div>
                    <div className="optimization-metric">
                      <span className="optimization-metric-label">RL Adaptation</span>
                      <span className="optimization-metric-value" style={{ fontSize: 11 }}>{optimResult.improvements?.rl_adaptation}</span>
                    </div>
                  </div>

                  {/* Convergence Chart */}
                  {optimResult.results?.convergence_history && (
                    <div style={{ marginTop: 20 }}>
                      <div className="card-title">Convergence History</div>
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={optimResult.results.convergence_history.map((v: number, i: number) => ({ gen: i, fitness: v }))}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                          <XAxis dataKey="gen" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} label={{ value: 'Generation', fill: '#64748b', fontSize: 10, position: 'bottom' }} />
                          <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} />
                          <Tooltip contentStyle={chartTooltipStyle} />
                          <Line type="monotone" dataKey="fitness" stroke="#f59e0b" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Top Assignments */}
                  {optimResult.results?.assignments && (
                    <div style={{ marginTop: 20 }}>
                      <div className="card-title">Top Assignments</div>
                      <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                        <table className="data-table" style={{ fontSize: 12 }}>
                          <thead>
                            <tr>
                              <th>Person</th>
                              <th>Role</th>
                              <th>Competency</th>
                              <th>Readiness</th>
                              <th>Composite</th>
                            </tr>
                          </thead>
                          <tbody>
                            {optimResult.results.assignments.slice(0, 10).map((a: any, i: number) => (
                              <tr key={i}>
                                <td>P-{a.personnel_index}</td>
                                <td>R-{a.role_index}</td>
                                <td style={{ fontFamily: 'var(--font-mono)' }}>{a.competency_score}</td>
                                <td style={{ fontFamily: 'var(--font-mono)' }}>{a.readiness_score}</td>
                                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-purple)' }}>{a.composite_score}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">⚡</div>
                  <h3>Configure & Run</h3>
                  <p>Set parameters and run the optimization engine</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
