import React, { useEffect, useState } from 'react';
import { reportsAPI, dashboardAPI } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#8b5cf6', '#10b981', '#06b6d4', '#ec4899', '#f59e0b', '#6366f1', '#a855f7', '#14b8a6'];

const chartTooltipStyle = {
  backgroundColor: '#12121f',
  border: '1px solid rgba(139,92,246,0.15)',
  borderRadius: '10px',
  color: '#f0eef6',
  fontSize: '12px',
};

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'overview' | 'attrition' | 'performance' | 'training'>('overview');
  const [stats, setStats] = useState<any>(null);
  const [attritionReport, setAttritionReport] = useState<any>(null);
  const [performanceReport, setPerformanceReport] = useState<any>(null);
  const [trainingReport, setTrainingReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const s = await dashboardAPI.stats();
        setStats(s);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (activeTab === 'attrition' && !attritionReport) {
      setLoading(true);
      reportsAPI.attrition().then(setAttritionReport).catch(console.error).finally(() => setLoading(false));
    }
    if (activeTab === 'performance' && !performanceReport) {
      setLoading(true);
      reportsAPI.performance().then(setPerformanceReport).catch(console.error).finally(() => setLoading(false));
    }
    if (activeTab === 'training' && !trainingReport) {
      setLoading(true);
      reportsAPI.training().then(setTrainingReport).catch(console.error).finally(() => setLoading(false));
    }
  }, [activeTab]);

  const tabs = [
    { key: 'overview', label: '📋 Overview' },
    { key: 'attrition', label: '📉 Attrition Report' },
    { key: 'performance', label: '⭐ Performance' },
    { key: 'training', label: '🎓 Training' },
  ];

  const overview = stats?.overview || {};
  const branchDist = stats?.distributions?.branch || [];
  const rankDist = stats?.distributions?.rank || [];
  const genderDist = stats?.distributions?.gender || [];
  const serviceTypeDist = stats?.distributions?.serviceType || [];

  return (
    <div>
      <div className="page-header animate-in">
        <div className="page-header-row">
          <div>
            <h2>Reports & Analytics</h2>
            <p>Comprehensive workforce analytics and exportable reports</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              🖨 Print Report
            </button>
          </div>
        </div>
      </div>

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

      {/* ── OVERVIEW ── */}
      {activeTab === 'overview' && (
        <div className="animate-in">
          {loading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : (
            <>
              {/* Summary KPIs */}
              <div className="kpi-grid" style={{ marginBottom: 24 }}>
                <div className="kpi-card purple">
                  <div className="kpi-card-header">
                    <span className="kpi-label">Total Strength</span>
                    <div className="kpi-icon purple">👥</div>
                  </div>
                  <div className="kpi-value">{(overview.totalPersonnel ?? 0).toLocaleString()}</div>
                </div>
                <div className="kpi-card emerald">
                  <div className="kpi-card-header">
                    <span className="kpi-label">Active</span>
                    <div className="kpi-icon emerald">✓</div>
                  </div>
                  <div className="kpi-value">{(overview.activePersonnel ?? 0).toLocaleString()}</div>
                </div>
                <div className="kpi-card cyan">
                  <div className="kpi-card-header">
                    <span className="kpi-label">Units</span>
                    <div className="kpi-icon cyan">🏛</div>
                  </div>
                  <div className="kpi-value">{overview.totalUnits || '—'}</div>
                </div>
                <div className="kpi-card purple">
                  <div className="kpi-card-header">
                    <span className="kpi-label">Avg Performance</span>
                    <div className="kpi-icon purple">⭐</div>
                  </div>
                  <div className="kpi-value">{overview.avgPerformance || '—'}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/9</span></div>
                </div>
              </div>

              {/* Charts */}
              <div className="charts-grid" style={{ marginBottom: 24 }}>
                <div className="chart-card">
                  <div className="chart-card-title">Branch Distribution</div>
                  <div className="chart-card-subtitle">Personnel across operational branches</div>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={branchDist.map((b: any) => ({ name: b.branch, value: b.count }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={110}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                        label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                      >
                        {branchDist.map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={chartTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-card">
                  <div className="chart-card-title">Rank Distribution</div>
                  <div className="chart-card-subtitle">Personnel count by rank</div>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={rankDist.slice(0, 12).map((r: any) => ({ name: r.rank, count: r.count }))} barSize={20}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 9 }} axisLine={false} angle={-35} textAnchor="end" height={60} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gender & Service Type */}
              <div className="charts-grid">
                {genderDist.length > 0 && (
                  <div className="chart-card">
                    <div className="chart-card-title">Gender Distribution</div>
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={genderDist.map((g: any) => ({ name: g.gender, value: g.count }))}
                          cx="50%" cy="50%" outerRadius={80} dataKey="value" stroke="none"
                          label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                        >
                          {genderDist.map((_: any, i: number) => (
                            <Cell key={i} fill={i === 0 ? '#3b82f6' : '#ec4899'} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={chartTooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {serviceTypeDist.length > 0 && (
                  <div className="chart-card">
                    <div className="chart-card-title">Service Type Distribution</div>
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={serviceTypeDist.map((s: any) => ({ name: s.service_type, value: s.count }))}
                          cx="50%" cy="50%" outerRadius={80} dataKey="value" stroke="none"
                          label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                        >
                          {serviceTypeDist.map((_: any, i: number) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={chartTooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ── ATTRITION REPORT ── */}
      {activeTab === 'attrition' && (
        <div className="animate-in">
          {loading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : attritionReport ? (
            <>
              {/* Risk Distribution */}
              {attritionReport.riskDistribution && (
                <div className="charts-grid" style={{ marginBottom: 24 }}>
                  <div className="chart-card">
                    <div className="chart-card-title">Risk Level Distribution</div>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={attritionReport.riskDistribution}
                          cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                          paddingAngle={3} dataKey="count" nameKey="risk_level" stroke="none"
                          label={({ risk_level, count }) => `${risk_level}: ${count}`}
                        >
                          {attritionReport.riskDistribution.map((_: any, i: number) => (
                            <Cell key={i} fill={['#10b981', '#06b6d4', '#f59e0b', '#ef4444', '#dc2626'][i] || COLORS[i]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={chartTooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="chart-card">
                    <div className="chart-card-title">Attrition Risk by Branch</div>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={attritionReport.byBranch} barSize={32}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="branch" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                        <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                        <Tooltip contentStyle={chartTooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                        <Bar dataKey="avg_risk" name="Avg Risk %" fill="#ef4444" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Risk by Years of Service */}
              {attritionReport.byYearsOfService && (
                <div className="chart-card" style={{ marginBottom: 24 }}>
                  <div className="chart-card-title">Risk by Years of Service</div>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={attritionReport.byYearsOfService} barSize={36}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="years_group" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Bar dataKey="avg_risk" name="Avg Risk %" fill="#f59e0b" radius={[6, 6, 0, 0]}>
                        {attritionReport.byYearsOfService.map((e: any, i: number) => (
                          <Cell key={i} fill={e.avg_risk > 20 ? '#ef4444' : e.avg_risk > 10 ? '#f59e0b' : '#10b981'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Top Risk Personnel Table */}
              {attritionReport.topRisk && (
                <div className="data-table-wrapper">
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)' }}>
                    <div className="chart-card-title" style={{ margin: 0 }}>Highest Risk Personnel</div>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Service ID</th>
                        <th>Name</th>
                        <th>Rank</th>
                        <th>Branch</th>
                        <th>Unit</th>
                        <th>Service (yrs)</th>
                        <th>Risk Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attritionReport.topRisk.map((p: any, i: number) => (
                        <tr key={i}>
                          <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-cyan)' }}>{p.service_id}</td>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.first_name} {p.last_name}</td>
                          <td>{p.rank}</td>
                          <td>{p.branch}</td>
                          <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.unit_name || '—'}</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{Number(p.years_of_service || 0).toFixed(1)}</td>
                          <td>
                            <span className={`badge ${p.attrition_risk >= 0.5 ? 'red' : p.attrition_risk >= 0.3 ? 'amber' : 'blue'}`}>
                              {(p.attrition_risk * 100).toFixed(1)}%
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
              <div className="empty-state-icon">📉</div>
              <h3>No attrition data available</h3>
            </div>
          )}
        </div>
      )}

      {/* ── PERFORMANCE REPORT ── */}
      {activeTab === 'performance' && (
        <div className="animate-in">
          {loading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : performanceReport ? (
            <>
              {/* Performance by Branch */}
              {performanceReport.byBranch && (
                <div className="chart-card" style={{ marginBottom: 24 }}>
                  <div className="chart-card-title">Performance by Branch (2025)</div>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={performanceReport.byBranch} barSize={28}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="branch" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                      <Bar dataKey="avg_acr" name="Avg ACR" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="avg_tcr" name="Task Completion %" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Top Performers Table */}
              {performanceReport.topPerformers && (
                <div className="data-table-wrapper">
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)' }}>
                    <div className="chart-card-title" style={{ margin: 0 }}>Top Performers (2025)</div>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Service ID</th>
                        <th>Name</th>
                        <th>Rank</th>
                        <th>Branch</th>
                        <th>Unit</th>
                        <th>ACR Rating</th>
                        <th>Task %</th>
                        <th>Leadership</th>
                      </tr>
                    </thead>
                    <tbody>
                      {performanceReport.topPerformers.map((p: any, i: number) => (
                        <tr key={i}>
                          <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-cyan)' }}>{p.service_id}</td>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.first_name} {p.last_name}</td>
                          <td>{p.rank}</td>
                          <td>{p.branch}</td>
                          <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.unit_name || '—'}</td>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', fontWeight: 700 }}>{p.acr_rating}/9</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{p.task_completion_rate}%</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{p.leadership_score}/10</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">⭐</div>
              <h3>No performance data available</h3>
            </div>
          )}
        </div>
      )}

      {/* ── TRAINING REPORT ── */}
      {activeTab === 'training' && (
        <div className="animate-in">
          {loading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : trainingReport ? (
            <>
              {/* Completion Rate by Course Type */}
              {trainingReport.completionRate && (
                <div className="charts-grid" style={{ marginBottom: 24 }}>
                  <div className="chart-card">
                    <div className="chart-card-title">Completion Rate by Course Type</div>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={trainingReport.completionRate} barSize={28}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="course_type" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} />
                        <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                        <Tooltip contentStyle={chartTooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                        <Bar dataKey="total" name="Total Enrolled" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {trainingReport.byGrade && (
                    <div className="chart-card">
                      <div className="chart-card-title">Training Grade Distribution</div>
                      <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                          <Pie
                            data={trainingReport.byGrade.map((g: any) => ({ name: g.grade || 'N/A', value: g.count }))}
                            cx="50%" cy="50%" outerRadius={100} dataKey="value" stroke="none"
                            label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                          >
                            {trainingReport.byGrade.map((_: any, i: number) => (
                              <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={chartTooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              )}

              {/* Top Course Scores */}
              {trainingReport.avgScores && (
                <div className="data-table-wrapper">
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-primary)' }}>
                    <div className="chart-card-title" style={{ margin: 0 }}>Course Performance</div>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Participants</th>
                        <th>Avg Score</th>
                        <th>Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trainingReport.avgScores.slice(0, 20).map((c: any, i: number) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.course_name}</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{c.participants}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div className="progress-bar-container" style={{ width: 60 }}>
                                <div className={`progress-bar-fill ${c.avg_score > 80 ? 'green' : c.avg_score > 60 ? 'amber' : 'red'}`}
                                  style={{ width: `${c.avg_score}%` }} />
                              </div>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{c.avg_score}%</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${c.avg_score > 80 ? 'green' : c.avg_score > 60 ? 'amber' : 'red'}`}>
                              {c.avg_score > 80 ? 'Excellent' : c.avg_score > 60 ? 'Good' : 'Needs Improvement'}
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
              <div className="empty-state-icon">🎓</div>
              <h3>No training data available</h3>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
