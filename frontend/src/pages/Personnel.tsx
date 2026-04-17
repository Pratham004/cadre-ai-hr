import React, { useEffect, useState } from 'react';
import { personnelAPI } from '../services/api';

interface PersonnelRecord {
  id: number;
  service_id: string;
  first_name: string;
  last_name: string;
  rank: string;
  branch: string;
  unit_name: string;
  posting_location: string;
  status: string;
  years_of_service: number;
  attrition_risk: number;
  gender: string;
  marital_status: string;
  date_of_birth: string;
  date_of_joining: string;
  education_level: string;
  service_type: string;
}

export default function Personnel() {
  const [personnel, setPersonnel] = useState<PersonnelRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [rankFilter, setRankFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<PersonnelRecord | null>(null);
  const [detailData, setDetailData] = useState<any>(null);

  const pageSize = 25;

  async function loadPersonnel() {
    setLoading(true);
    try {
      const params: Record<string, string> = {
        page: String(page),
        limit: String(pageSize),
      };
      if (search) params.search = search;
      if (branchFilter) params.branch = branchFilter;
      if (statusFilter) params.status = statusFilter;
      if (rankFilter) params.rank = rankFilter;

      const res = await personnelAPI.list(params);
      setPersonnel(res.personnel || res.data || []);
      setTotal(res.total || res.personnel?.length || 0);
      setTotalPages(Math.ceil((res.total || res.personnel?.length || 0) / pageSize));
    } catch (err) {
      console.error('Failed to load personnel:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPersonnel();
  }, [page, branchFilter, statusFilter, rankFilter]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    loadPersonnel();
  }

  async function viewDetail(person: PersonnelRecord) {
    setSelected(person);
    try {
      const detail = await personnelAPI.get(person.id);
      setDetailData(detail);
    } catch {
      setDetailData(null);
    }
  }

  function getRiskBadge(risk: number) {
    if (risk >= 50) return <span className="badge red">Critical</span>;
    if (risk >= 25) return <span className="badge amber">High</span>;
    if (risk >= 10) return <span className="badge blue">Moderate</span>;
    return <span className="badge green">Low</span>;
  }

  function getStatusBadge(status: string) {
    const map: Record<string, string> = {
      Active: 'green',
      'On Leave': 'blue',
      Training: 'cyan',
      Deployed: 'amber',
      'Medical Leave': 'purple',
      Separated: 'red',
    };
    return <span className={`badge ${map[status] || 'blue'}`}>{status}</span>;
  }

  return (
    <div>
      <div className="page-header animate-in">
        <div className="page-header-row">
          <div>
            <h2>Personnel Management</h2>
            <p>{total.toLocaleString()} total personnel records</p>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <form onSubmit={handleSearch}>
        <div className="search-bar animate-in animate-in-delay-1">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              id="personnel-search"
              type="text"
              placeholder="Search by name, service ID, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={branchFilter}
            onChange={(e) => { setBranchFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Branches</option>
            <option value="Flying">Flying</option>
            <option value="Technical">Technical</option>
            <option value="Administration">Administration</option>
            <option value="Logistics">Logistics</option>
            <option value="Medical">Medical</option>
          </select>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Training">Training</option>
            <option value="Deployed">Deployed</option>
            <option value="Medical Leave">Medical Leave</option>
          </select>
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </div>
      </form>

      {/* Data Table */}
      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : (
        <div className="data-table-wrapper animate-in animate-in-delay-2">
          <table className="data-table">
            <thead>
              <tr>
                <th>Service ID</th>
                <th>Name</th>
                <th>Rank</th>
                <th>Branch</th>
                <th>Unit</th>
                <th>Location</th>
                <th>Service (yrs)</th>
                <th>Status</th>
                <th>Attrition Risk</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {personnel.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-cyan)' }}>
                    {p.service_id}
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {p.first_name} {p.last_name}
                  </td>
                  <td>{p.rank}</td>
                  <td>{p.branch}</td>
                  <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.unit_name || '—'}
                  </td>
                  <td>{p.posting_location || '—'}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>
                    {p.years_of_service ? Number(p.years_of_service).toFixed(1) : '—'}
                  </td>
                  <td>{getStatusBadge(p.status)}</td>
                  <td>{getRiskBadge(p.attrition_risk || 0)}</td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => viewDetail(p)}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {personnel.length === 0 && (
                <tr>
                  <td colSpan={10}>
                    <div className="empty-state">
                      <div className="empty-state-icon">🔍</div>
                      <h3>No personnel found</h3>
                      <p>Try adjusting your filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            ‹
          </button>
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
            let pageNum: number;
            if (totalPages <= 7) {
              pageNum = i + 1;
            } else if (page <= 4) {
              pageNum = i + 1;
            } else if (page >= totalPages - 3) {
              pageNum = totalPages - 6 + i;
            } else {
              pageNum = page - 3 + i;
            }
            return (
              <button
                key={pageNum}
                className={`page-btn${pageNum === page ? ' active' : ''}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </button>
            );
          })}
          <span className="page-info">of {totalPages}</span>
          <button
            className="page-btn"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            ›
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => { setSelected(null); setDetailData(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {selected.rank} {selected.first_name} {selected.last_name}
              </h3>
              <button className="modal-close" onClick={() => { setSelected(null); setDetailData(null); }}>
                ✕
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <span className="badge cyan" style={{ marginRight: 8 }}>{selected.service_id}</span>
              {getStatusBadge(selected.status)}
              <span style={{ marginLeft: 8 }}>{getRiskBadge(selected.attrition_risk || 0)}</span>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Branch</div>
                <div className="detail-item-value">{selected.branch}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Unit</div>
                <div className="detail-item-value">{selected.unit_name || '—'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Location</div>
                <div className="detail-item-value">{selected.posting_location || '—'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Service Years</div>
                <div className="detail-item-value">{Number(selected.years_of_service || 0).toFixed(1)}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Date of Birth</div>
                <div className="detail-item-value">{selected.date_of_birth || '—'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Date of Joining</div>
                <div className="detail-item-value">{selected.date_of_joining || '—'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Gender</div>
                <div className="detail-item-value">{selected.gender || '—'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Service Type</div>
                <div className="detail-item-value">{selected.service_type || '—'}</div>
              </div>
            </div>

            {/* Detail data from API */}
            {detailData?.skills && detailData.skills.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div className="card-title">Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {detailData.skills.map((s: any, i: number) => (
                    <span key={i} className="badge purple">
                      {s.skill_name} (L{s.proficiency_level})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {detailData?.performance && detailData.performance.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div className="card-title">Latest Performance</div>
                <div className="detail-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                  <div className="detail-item">
                    <div className="detail-item-label">ACR Rating</div>
                    <div className="detail-item-value" style={{ color: 'var(--accent-purple)' }}>
                      {detailData.performance[0].acr_rating}/9
                    </div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-item-label">Flight Hours</div>
                    <div className="detail-item-value">{detailData.performance[0].flight_hours || 0}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-item-label">Task Completion</div>
                    <div className="detail-item-value">{detailData.performance[0].task_completion_rate}%</div>
                  </div>
                </div>
              </div>
            )}

            {detailData?.medical && (
              <div style={{ marginTop: 20 }}>
                <div className="card-title">Medical Status</div>
                <div className="detail-grid">
                  <div className="detail-item">
                    <div className="detail-item-label">Category</div>
                    <div className="detail-item-value">{detailData.medical.medical_category}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-item-label">Fitness</div>
                    <div className="detail-item-value" style={{
                      color: detailData.medical.fitness_status === 'Fit' ? 'var(--accent-emerald)' : 'var(--accent-purple)'
                    }}>
                      {detailData.medical.fitness_status}
                    </div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-item-label">Wellness Score</div>
                    <div className="detail-item-value">{detailData.medical.wellness_score}/10</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-item-label">BMI</div>
                    <div className="detail-item-value">{detailData.medical.bmi || '—'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
