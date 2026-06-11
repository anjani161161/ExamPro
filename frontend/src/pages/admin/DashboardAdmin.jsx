import React from 'react';
import { Line, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, LineChart } from 'recharts';
import { getAdminAnalytics, getAdminStats } from '../../api/adminApi.js';

function formatDateLabel(isoOrYmd) {
  if (!isoOrYmd) return '';
  return String(isoOrYmd);
}

function KPI({ label, value }) {
  return (
    <div className="card">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value ?? 0}</div>
    </div>
  );
}

export default function DashboardAdmin() {
  const [stats, setStats] = React.useState(null);
  const [analytics, setAnalytics] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        setLoading(true);
        const [s, a] = await Promise.all([getAdminStats(), getAdminAnalytics()]);
        if (!mounted) return;
        setStats(s);
        setAnalytics(a);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load admin dashboard');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <div className="card">Loading admin analytics…</div>;
  }

  if (error) {
    return <div className="card" style={{ color: 'var(--danger)' }}>Error: {error}</div>;
  }

  const usersByDay = analytics?.datasets?.usersByDay || [];
  const examsByDay = analytics?.datasets?.examsByDay || [];
  const performanceTrend = analytics?.datasets?.performanceTrend || [];
  const examStatistics = analytics?.datasets?.examStatistics || [];

  return (
    <div>
      <div className="grid-kpi">
        <KPI label="Total Students" value={stats?.totalStudents} />
        <KPI label="Total Teachers" value={stats?.totalTeachers} />
        <KPI label="Total Exams" value={stats?.totalExams} />
        <KPI label="Total Results" value={stats?.totalResults} />
        <KPI label="Active Exams" value={stats?.activeExams} />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="row">
            <div>
              <div className="kpi-label">Performance Trend (avg % per day)</div>
              <div className="subtle">Last 14 days • SubmittedAt</div>
            </div>
            <div className="badge">Published Results: {stats?.publishedResults ?? 0}</div>
          </div>

          <div style={{ width: '100%', height: 280, marginTop: 10 }}>
            <ResponsiveContainer>
              <LineChart data={performanceTrend.map((d) => ({
                date: d._id,
                avgPercentage: d.avgPercentage,
                submissions: d.submissions
              }))} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" tickFormatter={(v) => formatDateLabel(v)} stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip />
                <Line type="monotone" dataKey="avgPercentage" stroke="#6d5efc" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">Exam Creation (per day)</div>
          <div className="subtle">Last 14 days</div>
          <div style={{ width: '100%', height: 250, marginTop: 10 }}>
            <ResponsiveContainer>
              <BarChart data={examsByDay.map((d) => ({ date: d._id, count: d.count }))}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" tickFormatter={(v) => formatDateLabel(v)} stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip />
                <Bar dataKey="count" fill="#4fd1c5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="row">
          <div>
            <div className="kpi-label">Top Exams (avg percentage)</div>
            <div className="subtle">Performance Statistics</div>
          </div>
          <div className="subtle">Records based on Result.percentage</div>
        </div>

        {examStatistics.length === 0 ? (
          <div className="subtle" style={{ marginTop: 10 }}>No exam statistics available.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Subject</th>
                <th>Avg %</th>
                <th>Submissions</th>
              </tr>
            </thead>
            <tbody>
              {examStatistics.map((e) => (
                <tr key={e.examId}>
                  <td>{e.title}</td>
                  <td>{e.subject}</td>
                  <td>{Math.round(e.avgPercentage * 100) / 100}</td>
                  <td>{e.submissions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="kpi-label">Users Created (per day)</div>
        <div className="subtle">Last 14 days</div>
        <div style={{ width: '100%', height: 260, marginTop: 10 }}>
          <ResponsiveContainer>
            <LineChart data={usersByDay.map((d) => ({ date: d._id, count: d.count }))}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="date" tickFormatter={(v) => formatDateLabel(v)} stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#ffcc00" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

