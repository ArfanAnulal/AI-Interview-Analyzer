import { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Plus, Pencil, Trash2, Search, CheckCircle2, AlertCircle, X, ChevronDown, ChevronUp } from 'lucide-react';
import { EmptyState, Modal, LoadingSkeleton } from '@/shared/components/UIComponents';
import questionService, { Question } from '@/features/questions/services/questionService';

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  /* Toast state */
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  /* Form state */
  const [form, setForm] = useState({ text: '', answer: '', category: '', difficulty: 'medium' });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  /* ── Fetch questions ──────────────────────────────── */
  const fetchQuestions = useCallback(async () => {
    try {
      const data = await questionService.getAll();
      setQuestions(data);
    } catch (err: any) {
      showToast('error', err.message || 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  /* ── Filtered questions ───────────────────────────── */
  const filtered = questions.filter((q) => {
    const query = search.toLowerCase();
    return (
      q.text.toLowerCase().includes(query) ||
      q.category.toLowerCase().includes(query) ||
      q.answer.toLowerCase().includes(query)
    );
  });

  /* ── Form validation ───────────────────────────────── */
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!form.text.trim()) errors.text = 'Question text is required';
    if (!form.answer.trim()) errors.answer = 'Expected answer is required';
    if (!form.category.trim()) errors.category = 'Category is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /* ── Add question ─────────────────────────────────── */
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setActionLoading(true);
    try {
      await questionService.create(form);
      showToast('success', 'Question added successfully');
      setShowAdd(false);
      setForm({ text: '', answer: '', category: '', difficulty: 'medium' });
      setFormErrors({});
      await fetchQuestions();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to add question');
    } finally {
      setActionLoading(false);
    }
  };

  /* ── Edit question ────────────────────────────────── */
  const openEdit = (q: Question) => {
    setEditingId(q.question_id);
    setForm({
      text: q.text,
      answer: q.answer,
      category: q.category,
      difficulty: q.difficulty,
    });
    setFormErrors({});
    setShowEdit(true);
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !validateForm()) return;
    setActionLoading(true);
    try {
      await questionService.update(editingId, form);
      showToast('success', 'Question updated successfully');
      setShowEdit(false);
      setEditingId(null);
      setForm({ text: '', answer: '', category: '', difficulty: 'medium' });
      await fetchQuestions();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to update question');
    } finally {
      setActionLoading(false);
    }
  };

  /* ── Delete question ──────────────────────────────── */
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await questionService.delete(id);
      showToast('success', 'Question deleted');
      await fetchQuestions();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete question');
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading) return <LoadingSkeleton rows={6} columns={3} />;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm animate-fade-in ${toast.type === 'success'
              ? 'bg-green-500/10 border border-green-500/30 text-green-400'
              : 'bg-destructive/10 border border-destructive/30 text-destructive'
            }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span className="max-w-xs">{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 hover:opacity-70">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Question Datasets</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage interview questions and expected answers</p>
        </div>
        <button
          onClick={() => { setShowAdd(true); setForm({ text: '', answer: '', category: '', difficulty: 'medium' }); setFormErrors({}); }}
          className="btn-gradient text-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Question
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions..."
          className="w-full h-9 pl-10 pr-4 rounded-lg bg-secondary border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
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
      ) : filtered.length === 0 ? (
        <div className="glass-panel p-8 text-center">
          <p className="text-sm text-muted-foreground">No questions match your search.</p>
        </div>
      ) : (
        <div className="glass-panel overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-muted-foreground font-medium w-1/3">Question</th>
                <th className="text-left p-4 text-muted-foreground font-medium w-1/4">Answer Preview</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Category</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Difficulty</th>
                <th className="text-right p-4 text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q) => (
                <tr key={q.question_id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-4 align-top">
                    <p className="font-medium text-foreground line-clamp-2">{q.text}</p>
                  </td>
                  <td className="p-4 align-top">
                    <div className="flex items-start gap-2">
                      <p className={`text-muted-foreground line-clamp-2 ${expandedId === q.question_id ? 'line-clamp-none' : ''}`}>
                        {q.answer}
                      </p>
                      {q.answer.length > 50 && (
                        <button
                          onClick={() => toggleExpand(q.question_id)}
                          className="text-primary hover:text-primary/80 mt-0.5 flex-shrink-0"
                        >
                          {expandedId === q.question_id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="p-4 align-top">
                    <span className="px-2 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium border border-border">
                      {q.category}
                    </span>
                  </td>
                  <td className="p-4 align-top">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${q.difficulty === 'easy' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                        q.difficulty === 'medium' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                          'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}>
                      {q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1)}
                    </span>
                  </td>
                  <td className="p-4 text-right align-top">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(q)}
                        className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(q.question_id)}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={showAdd || showEdit}
        onClose={() => { setShowAdd(false); setShowEdit(false); }}
        title={showAdd ? "Add Question" : "Edit Question"}
      >
        <form onSubmit={showAdd ? handleAdd : handleEdit} className="space-y-4">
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
            <label className="text-sm font-medium text-foreground">Expected Answer / Key Points</label>
            <textarea
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
              placeholder="Outline the expected answer or key points to cover..."
            />
            {formErrors.answer && <p className="text-xs text-destructive">{formErrors.answer}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Category</label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-secondary border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                placeholder="e.g. Technical"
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
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => { setShowAdd(false); setShowEdit(false); }}
              className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button type="submit" disabled={actionLoading} className="btn-gradient text-sm disabled:opacity-50">
              {actionLoading ? 'Saving...' : showAdd ? 'Add Question' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
