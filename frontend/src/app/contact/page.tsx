'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Mail, MessageSquare, HelpCircle, Bug, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const SUBJECTS = [
  { value: 'general', label: 'General Question', icon: HelpCircle },
  { value: 'bug', label: 'Bug Report', icon: Bug },
  { value: 'feature', label: 'Feature Request', icon: Zap },
  { value: 'api', label: 'API Access', icon: MessageSquare },
  { value: 'other', label: 'Other', icon: Mail },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name:'', email:'', subject:'general', message:'' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    toast.success('Message sent! We\'ll reply within 24 hours.');
    setForm({ name:'', email:'', subject:'general', message:'' });
    setSending(false);
  };

  return (
    <div className="section-container py-16">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
          <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-accent mb-3">Support</p>
          <h1 className="font-display font-bold text-4xl tracking-tight mb-3">Contact Us</h1>
          <p className="text-[--text-secondary] text-[15px] mb-10">
            Have a question, found a bug, or want to suggest a feature? We read every message.
          </p>
        </motion.div>

        <motion.form onSubmit={handleSubmit} className="glass-card p-8 space-y-5"
          initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[12px] font-medium text-[--text-secondary] mb-1.5">Your Name *</label>
              <input type="text" required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
                className="input-base" placeholder="Jane Smith" />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[--text-secondary] mb-1.5">Email Address *</label>
              <input type="email" required value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))}
                className="input-base" placeholder="jane@example.com" />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[--text-secondary] mb-2">Subject</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SUBJECTS.map(({ value, label, icon: Icon }) => (
                <button key={value} type="button"
                  onClick={() => setForm(f => ({...f, subject: value}))}
                  className={`flex items-center gap-2 p-3 rounded-xl border text-[13px] transition-all ${
                    form.subject === value
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-[--border] text-[--text-secondary] hover:border-[--border-hover]'
                  }`}>
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[--text-secondary] mb-1.5">Message *</label>
            <textarea required value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))}
              className="input-base resize-none" rows={6}
              placeholder="Describe your question or issue in detail..." />
          </div>

          <button type="submit" disabled={sending} className="btn-primary w-full h-12">
            {sending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <><Send size={16} /> Send Message</>}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
