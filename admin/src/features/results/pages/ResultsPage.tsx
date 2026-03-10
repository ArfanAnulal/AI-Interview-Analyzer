import { useState } from 'react';
import { FileBarChart, Download, Eye, Calendar, User, TrendingUp } from 'lucide-react';
import { EmptyState, LoadingSkeleton } from '@/shared/components/UIComponents';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

/* Shared mock data */
export const MOCK_RESULTS = [
  {
    candidate_id: '1',
    name: 'Sarah Johnson',
    position: 'Senior Frontend Developer',
    interview_date: '2023-10-15T10:00:00Z',
    score: 8.5,
    technical_score: 9.0,
    communication_score: 8.0,
    status: 'completed',
  },
  {
    candidate_id: '2',
    name: 'Michael Chen',
    position: 'Data Scientist',
    interview_date: '2023-10-14T14:30:00Z',
    score: 9.2,
    technical_score: 9.5,
    communication_score: 8.9,
    status: 'completed',
  },
  {
    candidate_id: '3',
    name: 'Emily Davis',
    position: 'Product Manager',
    interview_date: '2023-10-12T09:00:00Z',
    score: 7.8,
    technical_score: 7.0,
    communication_score: 8.6,
    status: 'completed',
  },
  {
    candidate_id: '4',
    name: 'David Wilson',
    position: 'DevOps Engineer',
    interview_date: '2023-10-10T11:15:00Z',
    score: 8.0,
    technical_score: 8.5,
    communication_score: 7.5,
    status: 'completed',
  },
  {
    candidate_id: '5',
    name: 'Jessica Taylor',
    position: 'UX Designer',
    interview_date: '2023-10-09T16:00:00Z',
    score: 8.9,
    technical_score: 8.0,
    communication_score: 9.8,
    status: 'completed',
  },
];

export default function ResultsPage() {
  const [results] = useState(MOCK_RESULTS);
  const [loading] = useState(false);
  const navigate = useNavigate();

  const handleDownloadReport = (e: React.MouseEvent, candidateName: string) => {
    e.stopPropagation();
    alert(`Downloading PDF report for ${candidateName}...`); // Mock action
  };

  if (loading) return <LoadingSkeleton rows={6} columns={4} />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Interview Results</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View and analyze candidate interview performance
        </p>
      </div>

      {results.length === 0 ? (
        <EmptyState
          icon={FileBarChart}
          title="No results yet"
          description="Results will appear here once interviews are analyzed by the AI system."
        />
      ) : (
        <div className="glass-panel overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-muted-foreground font-medium">Candidate</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Role</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Overall Score</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Breakdown</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Date</th>
                <th className="text-right p-4 text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr
                  key={result.candidate_id}
                  className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold">
                        {result.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{result.name}</p>
                        <p className="text-xs text-muted-foreground">ID: #{result.candidate_id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">{result.position}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${result.score >= 9
                            ? 'text-green-500'
                            : result.score >= 7.5
                              ? 'text-blue-500'
                              : 'text-amber-500'
                          }`}
                      >
                        {result.score}/10
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                      <div className="flex items-center justify-between gap-4">
                        <span>Tech</span>
                        <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${(result.technical_score / 10) * 100}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>Comm</span>
                        <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-purple-500 rounded-full"
                            style={{ width: `${(result.communication_score / 10) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">
                    <div className="flex items-center gap-2 text-xs">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(result.interview_date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => navigate(`/results/${result.candidate_id}`)}
                        className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleDownloadReport(e, result.name)}
                        className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        title="Download Report"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Analytics Mockup */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6">
          <h2 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Performance Distribution
          </h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={results}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  tickFormatter={(val) => val.split(' ')[0]}
                />
                <YAxis
                  domain={[0, 10]}
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'hsl(var(--muted)/0.3)' }}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]} barSize={30}>
                  {results.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.score >= 9 ? '#22c55e' : entry.score >= 7.5 ? '#3b82f6' : '#f59e0b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass-panel p-6">
          <h2 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            Top Performers
          </h2>
          <div className="space-y-3">
            {results
              .sort((a, b) => b.score - a.score)
              .slice(0, 3)
              .map((c, i) => (
                <div key={c.candidate_id} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-secondary/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                      {i + 1}
                    </span>
                    <span className="text-foreground font-medium">{c.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{c.position}</span>
                    <span className="font-bold text-primary">{c.score}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
