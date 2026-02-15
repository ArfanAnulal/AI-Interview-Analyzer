import { LayoutDashboard, Users, FileBarChart, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const stats = [
  { label: 'Total Candidates', value: '—', icon: Users, path: '/candidates' },
  { label: 'Interviews Completed', value: '—', icon: FileBarChart, path: '/results' },
  { label: 'Question Sets', value: '—', icon: MessageSquare, path: '/questions' },
];

export default function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">AI Interview Analyzer — Admin Overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <button
            key={stat.label}
            onClick={() => navigate(stat.path)}
            className="glass-panel p-5 text-left hover:border-primary/30 transition-all duration-200 group"
          >
            <div className="flex items-center justify-between mb-3">
              <stat.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
          </button>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="glass-panel p-6">
        <h2 className="text-sm font-medium text-foreground mb-4">Quick Actions</h2>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => navigate('/candidates')} className="btn-gradient text-sm">
            Manage Candidates
          </button>
          <button onClick={() => navigate('/questions')} className="btn-gradient text-sm">
            Manage Questions
          </button>
          <button onClick={() => navigate('/results')} className="btn-gradient text-sm">
            View Results
          </button>
        </div>
      </div>

      {/* Info */}
      {/* <div className="glass-panel p-6">
        <h2 className="text-sm font-medium text-foreground mb-2">System Info</h2>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>Backend: FastAPI (not connected)</p>
          <p>Database: PostgreSQL on AWS Aurora</p>
          <p>Storage: Amazon S3</p>
        </div>
      </div> */}
    </div>
  );
}
