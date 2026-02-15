import { useState } from 'react';
import { MessageSquare, Plus, Pencil, Trash2 } from 'lucide-react';
import { EmptyState, Modal, LoadingSkeleton } from '@/shared/components/UIComponents';

export default function QuestionsPage() {
  const [questions] = useState([]);
  const [loading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ text: '', category: '', difficulty: 'medium' });
  const [formErrors, setFormErrors] = useState<any>({});

  const validateForm = () => {
    const errors: any = {};
    if (!form.text.trim()) errors.text = 'Question text is required';
    if (!form.category.trim()) errors.category = 'Category is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    /* TODO: call questionService.create(form) */
    setShowAdd(false);
    setForm({ text: '', category: '', difficulty: 'medium' });
  };

  if (loading) return <LoadingSkeleton rows={6} columns={3} />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Question Datasets</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage interview questions for AI analysis</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-gradient text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Question
        </button>
      </div>

      {questions.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No questions yet"
          description="Create interview questions that will be used by the AI analyzer."
          action={
            <button onClick={() => setShowAdd(true)} className="btn-gradient text-sm">
              Create Your First Question
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {/* Question cards will be rendered here from API data */}
        </div>
      )}

      {/* Add Question Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Question">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Question Text</label>
            <textarea
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
              placeholder="Enter the interview question..."
            />
            {formErrors.text && <p className="text-xs text-destructive">{formErrors.text}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Category</label>
            <input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full h-9 px-3 rounded-lg bg-secondary border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              placeholder="e.g., Technical, Behavioral, Situational"
            />
            {formErrors.category && <p className="text-xs text-destructive">{formErrors.category}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Difficulty</label>
            <select
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              className="w-full h-9 px-3 rounded-lg bg-secondary border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm hover:bg-muted transition-colors">
              Cancel
            </button>
            <button type="submit" className="btn-gradient text-sm">
              Add Question
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
