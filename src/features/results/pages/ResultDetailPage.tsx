import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';

export default function ResultDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  /* TODO: fetch result by id from resultsService.getById(id) */

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/results')} className="p-2 rounded-lg bg-secondary text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Result #{id}</h1>
          <p className="text-sm text-muted-foreground mt-1">Detailed interview analysis</p>
        </div>
        <button className="ml-auto btn-gradient text-sm flex items-center gap-2">
          <Download className="w-4 h-4" /> Download PDF
        </button>
      </div>

      {/* Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['Overall Score', 'Technical', 'Communication'].map((label) => (
          <div key={label} className="glass-panel p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-3xl font-semibold text-foreground mt-2">—</p>
          </div>
        ))}
      </div>

      {/* Chart placeholder */}
      <div className="glass-panel p-6">
        <h2 className="text-sm font-medium text-foreground mb-4">Performance Breakdown</h2>
        <div className="h-64 flex items-center justify-center rounded-lg bg-muted/30 border border-border border-dashed">
          <p className="text-sm text-muted-foreground">Radar/bar chart will render here</p>
        </div>
      </div>

      {/* Detailed Feedback */}
      <div className="glass-panel p-6">
        <h2 className="text-sm font-medium text-foreground mb-4">AI Feedback</h2>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>Detailed AI-generated feedback will appear here once the backend is connected.</p>
        </div>
      </div>
    </div>
  );
}
