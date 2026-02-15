import { useState } from 'react';
import { FileBarChart, Download, Eye } from 'lucide-react';
import { EmptyState, LoadingSkeleton } from '@/shared/components/UIComponents';
import { useNavigate } from 'react-router-dom';

export default function ResultsPage() {
  const [results] = useState([]);
  const [loading] = useState(false);
  const navigate = useNavigate();

  if (loading) return <LoadingSkeleton rows={6} columns={4} />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Interview Results</h1>
        <p className="text-sm text-muted-foreground mt-1">View and analyze candidate interview performance</p>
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
                <th className="text-left p-4 text-muted-foreground font-medium">Position</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Score</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Date</th>
                <th className="text-right p-4 text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Rows populated from API */}
            </tbody>
          </table>
        </div>
      )}

      {/* Chart placeholder */}
      <div className="glass-panel p-6">
        <h2 className="text-sm font-medium text-foreground mb-4">Analytics</h2>
        <div className="h-64 flex items-center justify-center rounded-lg bg-muted/30 border border-border border-dashed">
          <p className="text-sm text-muted-foreground">Charts will render here when data is available</p>
        </div>
      </div>
    </div>
  );
}
