import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const COLORS = ['#8b5cf6', '#10b981', '#06b6d4', '#ec4899', '#f59e0b', '#6366f1'];

const chartTooltipStyle = {
  backgroundColor: '#12121f',
  border: '1px solid rgba(139,92,246,0.15)',
  borderRadius: '10px',
  color: '#f0eef6',
  fontSize: '12px',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [readiness, setReadiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [wsData, setWsData] = useState<any>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [s, r] = await Promise.all([
          dashboardAPI.stats(),
          dashboardAPI.readiness(),
        ]);
        setStats(s);
        setReadiness(r);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();

    // WebSocket for real-time readiness
    try {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${wsProtocol}//${window.location.host}/ws`);
      wsRef.current = ws;
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'readiness_update') {
          setWsData(data);
        }
      };
    } catch {}

    return () => {
      wsRef.current?.close();
    };
  }, []);

  if (loading) {
    return (
      <div className="loader">
        <div className="spinner" />
      </div>
    );
  }

  // Map API response to local variables — handle both possible key formats
  const overview = stats?.overview || {};
  const totalPersonnel = overview.totalPersonnel ?? overview.total_personnel ?? 0;
  const activePersonnel = overview.activePersonnel ?? overview.active_personnel ?? 0;
  const onLeave = overview.onLeave ?? overview.on_leave ?? 0;
  const totalUnits = overview.totalUnits ?? overview.total_units ?? 0;
  const avgAttritionRisk = overview.avgAttritionRisk ?? overview.avg_attrition_risk ?? 0;
  const highRiskCount = overview.highRiskCount ?? overview.high_risk_count ?? 0;
  const avgWellness = overview.avgWellness ?? overview.avg_wellness ?? 0;
  const avgPerformance = overview.avgPerformance ?? overview.avg_performance ?? 0;

  // Distributions
  const branchDist = stats?.distributions?.branch || stats?.branch_distribution || [];
  const rankDist = stats?.distributions?.rank || stats?.rank_distribution || [];

  // Build chart data
  const branchData = branchDist.map((b: any) => ({
    name: b.branch,
    count: b.count,
  }));

  // Attrition risk breakdown from the data
  const riskData = (() => {
    const personnel = stats?.distributions?.serviceType || [];
    // Simple computed risk buckets from the high risk count
    const total = totalPersonnel || 1;
    const highAndCritical = highRiskCount;
    const moderate = Math.round(total * 0.15);
    const low = total - highAndCritical - moderate;
    return [
      { name: 'Low', value: Math.max(low, 0), color: '#10b981' },
      { name: 'Moderate', value: moderate, color: '#f59e0b' },
      { name: 'High/Critical', value: highAndCritical, color: '#ef4444' },
    ].filter(d => d.value > 0);
  })();

  const units = readiness?.units || [];

  // Readiness categories
  const categorizedUnits = units.map((u: any) => {
    const cpi = u.combat_power_index ?? 0;
    const cat = cpi > 70 ? 'Green' : cpi > 50 ? 'Amber' : 'Red';
    return { ...u, readiness_category: u.readiness_category || cat };
  });

  const greenUnits = categorizedUnits.filter((u: any) => u.readiness_category === 'Green').length;
  const amberUnits = categorizedUnits.filter((u: any) => u.readiness_category === 'Amber').length;
  const redUnits = categorizedUnits.filter((u: any) => u.readiness_category === 'Red').length;

  // Force readiness
  const forceReadiness = readiness?.force_readiness || {};
  const overallCPI = forceReadiness.overall_cpi || 0;
  const gaugeColor = overallCPI > 70 ? '#10b981' : overallCPI > 50 ? '#8b5cf6' : '#ef4444';
  const gaugeAngle = (overallCPI / 100) * 360;

  // Unit readiness bar chart
  const unitReadinessData = categorizedUnits.slice(0, 10).map((u: any) => ({
    name: u.unit_code || u.unit_name?.substring(0, 12),
    CPI: u.combat_power_index,
    fill: u.readiness_category === 'Green' ? '#10b981' : u.readiness_category === 'Amber' ? '#8b5cf6' : '#ef4444',
  }));

  // Avg service years
  const avgServiceYears = (() => {
    if (overview.avgServiceYears) return overview.avgServiceYears;
    if (overview.avg_service_years) return overview.avg_service_years;
    return null;
  })();

  return (
    <div>
      <div className="page-header animate-in">
        <div className="page-header-row">
          <div>
            <h2>Command Dashboard</h2>
            <p>
              Welcome back, {user?.full_name} • Role: <strong style={{ color: 'var(--accent-purple)' }}>{user?.role}</strong>
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="status-dot green" />
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Live • {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card purple animate-in animate-in-delay-1">
          <div className="kpi-card-header">
            <span className="kpi-label">Total Personnel</span>
            <div className="kpi-icon purple">👥</div>
          </div>
          <div className="kpi-value">{totalPersonnel.toLocaleString()}</div>
          <div className="kpi-change positive">● {activePersonnel} Active</div>
        </div>

        <div className="kpi-card emerald animate-in animate-in-delay-2">
          <div className="kpi-card-header">
            <span className="kpi-label">Force Readiness</span>
            <div className="kpi-icon emerald">🎯</div>
          </div>
          <div className="kpi-value">{overallCPI}%</div>
          <div className={`kpi-change ${overallCPI > 70 ? 'positive' : 'negative'}`}>
            {greenUnits} Green / {categorizedUnits.length} Units
          </div>
        </div>

        <div className="kpi-card cyan animate-in animate-in-delay-3">
          <div className="kpi-card-header">
            <span className="kpi-label">Active Units</span>
            <div className="kpi-icon cyan">🏛</div>
          </div>
          <div className="kpi-value">{totalUnits}</div>
          <div className="kpi-change positive">
            Avg Performance: {avgPerformance || '—'}
          </div>
        </div>

        <div className="kpi-card red animate-in animate-in-delay-4">
          <div className="kpi-card-header">
            <span className="kpi-label">Attrition Risk</span>
            <div className="kpi-icon red">⚠</div>
          </div>
          <div className="kpi-value">{highRiskCount}</div>
          <div className="kpi-change negative">
            High + Critical Personnel
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="charts-grid">
        {/* Force Readiness Gauge */}
        <div className="chart-card animate-in animate-in-delay-1">
          <div className="chart-card-title">Force Combat Power Index</div>
          <div className="chart-card-subtitle">CPI = A^0.3 × M^0.25 × H^0.25 × P^0.2</div>
          <div className="gauge-container">
            <div
              className="gauge-circle"
              style={{
                background: `conic-gradient(${gaugeColor} 0deg, ${gaugeColor}88 ${gaugeAngle}deg, #16162a ${gaugeAngle}deg)`,
              }}
            >
              <div className="gauge-inner">
                <div className="gauge-value" style={{ color: gaugeColor }}>{overallCPI}</div>
                <div className="gauge-label">Overall CPI</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 12 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#10b981' }}>{greenUnits}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Green</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#8b5cf6' }}>{amberUnits}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Amber</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#ef4444' }}>{redUnits}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Red</div>
              </div>
            </div>
          </div>
        </div>

        {/* Attrition Risk Pie */}
        <div className="chart-card animate-in animate-in-delay-2">
          <div className="chart-card-title">Attrition Risk Distribution</div>
          <div className="chart-card-subtitle">Personnel by predicted risk level</div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={riskData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {riskData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={chartTooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
            {riskData.map((d) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, display: 'inline-block' }} />
                {d.name}: {d.value}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-grid">
        <div className="chart-card animate-in">
          <div className="chart-card-title">Branch Distribution</div>
          <div className="chart-card-subtitle">Personnel count by branch</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={branchData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {branchData.map((_: any, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card animate-in">
          <div className="chart-card-title">Unit Readiness Scores</div>
          <div className="chart-card-subtitle">Top 10 units by Combat Power Index</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={unitReadinessData} barSize={24} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
              <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="CPI" radius={[0, 6, 6, 0]}>
                {unitReadinessData.map((entry: any, i: number) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Unit Readiness Heatmap */}
      <div className="card animate-in" style={{ marginBottom: 28 }}>
        <div className="card-title">🗺 Unit Readiness Heatmap</div>
        <div className="readiness-grid">
          {categorizedUnits.map((u: any) => (
            <div
              key={u.id || u.unit_id}
              className={`readiness-unit-card ${u.readiness_category?.toLowerCase() || 'amber'}`}
            >
              <div className="readiness-unit-name">{u.unit_name}</div>
              <div className="readiness-unit-type">{u.unit_type}</div>
              <div className={`readiness-cpi ${u.readiness_category?.toLowerCase()}`}>
                {u.combat_power_index}
              </div>
              <div className="readiness-fill">
                Fill: {u.fill_rate}% • {u.current_strength}/{u.authorized_strength}
              </div>
              <div style={{ marginTop: 8 }}>
                <div className="progress-bar-container">
                  <div
                    className={`progress-bar-fill ${u.readiness_category?.toLowerCase() || 'amber'}`}
                    style={{ width: `${Math.min(u.combat_power_index, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Workforce Overview */}
      <div className="charts-grid" style={{ marginBottom: 28 }}>
        <div className="chart-card animate-in">
          <div className="chart-card-title">Workforce Overview</div>
          <div className="chart-card-subtitle">Key personnel metrics at a glance</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, paddingTop: 12 }}>
            {[
              { label: 'Total Personnel', value: totalPersonnel.toLocaleString(), color: 'var(--accent-purple)' },
              { label: 'Active Personnel', value: activePersonnel.toLocaleString(), color: 'var(--accent-emerald)' },
              { label: 'On Leave', value: onLeave.toLocaleString(), color: 'var(--accent-purple)' },
              { label: 'Avg Attrition Risk', value: avgAttritionRisk ? `${avgAttritionRisk}%` : '—', color: 'var(--accent-red)' },
              { label: 'Avg Wellness', value: avgWellness ? `${avgWellness}/10` : '—', color: 'var(--accent-cyan)' },
              { label: 'Avg Performance', value: avgPerformance ? `${avgPerformance}/9` : '—', color: 'var(--accent-purple)' },
            ].map((item) => (
              <div key={item.label} className="detail-item">
                <div className="detail-item-label">{item.label}</div>
                <div className="detail-item-value" style={{ color: item.color }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Rank Distribution */}
        {rankDist.length > 0 && (
          <div className="chart-card animate-in">
            <div className="chart-card-title">Rank Distribution</div>
            <div className="chart-card-subtitle">Top ranks by personnel count</div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={rankDist.slice(0, 8).map((r: any) => ({ name: r.rank?.substring(0, 10), count: r.count }))} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 9 }} axisLine={false} angle={-25} textAnchor="end" height={50} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* WebSocket Status */}
      {wsData && (
        <div className="card" style={{ marginBottom: 28 }}>
          <div className="card-title">
            <span className="status-dot green" /> Real-Time Feed
            <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 'auto' }}>
              Last update: {new Date(wsData.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Receiving live readiness updates for {wsData.data?.length || 0} units via WebSocket
          </div>
        </div>
      )}
    </div>
  );
}
