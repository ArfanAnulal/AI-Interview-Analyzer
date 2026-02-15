import { useState } from 'react';
import { Users, Upload, Plus, Pencil, Trash2, Search } from 'lucide-react';
import { EmptyState, Modal, LoadingSkeleton } from '@/shared/components/UIComponents';

export default function CandidatesPage() {
  const [candidates] = useState([]);
  const [loading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');

  /* Form state for add/edit */
  const [form, setForm] = useState({ name: '', email: '', phone: '', position: '' });
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const errors: any = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Invalid email';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    /* TODO: call candidateService.create(form) */
    setShowAdd(false);
    setForm({ name: '', email: '', phone: '', position: '' });
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    /* TODO: call candidateService.uploadCSV(file) */
    setShowUpload(false);
  };

  if (loading) return <LoadingSkeleton rows={8} columns={5} />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Candidates</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage interview candidates</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowUpload(true)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm hover:bg-muted transition-colors">
            <Upload className="w-4 h-4" /> Upload CSV
          </button>
          <button onClick={() => setShowAdd(true)} className="btn-gradient text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Candidate
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search candidates..."
          className="w-full h-9 pl-10 pr-4 rounded-lg bg-secondary border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
      </div>

      {/* Table or Empty State */}
      {candidates.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No candidates yet"
          description="Upload a CSV file or add candidates manually to get started."
          action={
            <button onClick={() => setShowAdd(true)} className="btn-gradient text-sm">
              Add Your First Candidate
            </button>
          }
        />
      ) : (
        <div className="glass-panel overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-muted-foreground font-medium">Name</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Email</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Position</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Status</th>
                <th className="text-right p-4 text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Rows will be populated from API */}
            </tbody>
          </table>
        </div>
      )}

      {/* Upload CSV Modal */}
      <Modal open={showUpload} onClose={() => setShowUpload(false)} title="Upload CSV">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Upload a CSV file containing candidate information.</p>
          <input
            type="file"
            accept=".csv"
            onChange={handleCSVUpload}
            className="w-full text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:text-sm file:cursor-pointer"
          />
        </div>
      </Modal>

      {/* Add Candidate Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Candidate">
        <form onSubmit={handleAdd} className="space-y-4">
          {['name', 'email', 'phone', 'position'].map((field) => (
            <div key={field} className="space-y-1.5">
              <label className="text-sm font-medium text-foreground capitalize">{field}</label>
              <input
                type={field === 'email' ? 'email' : 'text'}
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-secondary border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                placeholder={`Enter ${field}`}
              />
              {formErrors[field] && <p className="text-xs text-destructive">{formErrors[field]}</p>}
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm hover:bg-muted transition-colors">
              Cancel
            </button>
            <button type="submit" className="btn-gradient text-sm">
              Add Candidate
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
