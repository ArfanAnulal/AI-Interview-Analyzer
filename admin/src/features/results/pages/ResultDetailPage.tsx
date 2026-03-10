import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Calendar, Mail, Phone, Briefcase, TrendingUp } from 'lucide-react';
import { MOCK_RESULTS } from './ResultsPage';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';

export default function ResultDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const result = MOCK_RESULTS.find((r) => r.candidate_id === id);

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <p>Result not found</p>
        <button onClick={() => navigate('/results')} className="mt-4 text-primary hover:underline">
          Go back to results
        </button>
      </div>
    );
  }

  /* Mock radar data */
  const radarData = [
    { subject: 'Technical', A: result.technical_score, fullMark: 10 },
    { subject: 'Communication', A: result.communication_score, fullMark: 10 },
    { subject: 'Problem Solving', A: 8.5, fullMark: 10 },
    { subject: 'Cultural Fit', A: 9.0, fullMark: 10 },
    { subject: 'Confidence', A: 8.8, fullMark: 10 },
  ];

  const handleDownload = () => {
    alert(`Downloading detailed PDF report for ${result.name}...`);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header with Navigation */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/results')}
          className="p-2 rounded-lg bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Interview Result</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            <span>Result #{id}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(result.interview_date).toLocaleDateString()}
            </span>
          </div>
        </div>
        <button
          onClick={handleDownload}
          className="ml-auto btn-gradient text-sm flex items-center gap-2 px-4 py-2"
        >
          <Download className="w-4 h-4" /> Download PDF report
        </button>
      </div>

      {/* Candidate Profile Card */}
      <div className="glass-panel p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
            {result.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">{result.name}</h2>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                {result.position}
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                {result.name.toLowerCase().replace(' ', '.')}@example.com
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                +1 (555) 123-4567
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="text-4xl font-bold text-primary">{result.score}<span className="text-lg text-muted-foreground font-medium">/10</span></div>
          <span className="px-2 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-medium border border-green-500/20">
            Strong Hire
          </span>
        </div>
      </div>

      {/* Score Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Technical Skills', score: result.technical_score, color: 'text-blue-500' },
          { label: 'Communication', score: result.communication_score, color: 'text-purple-500' },
          { label: 'Cultural Fit', score: 9.0, color: 'text-green-500' },
        ].map((item) => (
          <div key={item.label} className="glass-panel p-5 relative overflow-hidden">
            <div className={`absolute top-0 right-0 p-4 opacity-10 ${item.color}`}>
              <TrendingUp className="w-12 h-12" />
            </div>
            <p className="text-sm text-muted-foreground font-medium">{item.label}</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className={`text-3xl font-bold ${item.color}`}>{item.score}</span>
              <span className="text-sm text-muted-foreground">/10</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="glass-panel p-6">
          <h2 className="text-sm font-medium text-foreground mb-6">Competency Map</h2>
          <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
                <Radar
                  name={result.name}
                  dataKey="A"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.4}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Feedback */}
        <div className="glass-panel p-6">
          <h2 className="text-sm font-medium text-foreground mb-6">AI Executive Summary</h2>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/10">
              <h3 className="text-sm font-semibold text-green-500 mb-1">Strengths</h3>
              <ul className="list-disc pl-4 text-sm text-muted-foreground space-y-1">
                <li>Demonstrated deep understanding of React hooks and performance optimization.</li>
                <li>Clear and concise communication style, even when explaining complex topics.</li>
                <li>Showed strong problem-solving skills in the system design question.</li>
              </ul>
            </div>

            <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/10">
              <h3 className="text-sm font-semibold text-amber-500 mb-1">Areas for Improvement</h3>
              <ul className="list-disc pl-4 text-sm text-muted-foreground space-y-1">
                <li>Could improve knowledge of accessibility (WCAG) best practices.</li>
                <li>Testing strategy was mentioned but lacked specific implementation details.</li>
              </ul>
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground italic">
                "Overall, {result.name} is a very strong candidate for the {result.position} role. Their technical depth combined with excellent communication makes them a top contender."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
