import React, { useState } from 'react';
import { 
  Users, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  Send, 
  Activity, 
  FolderLock, 
  ShieldCheck, 
  Sparkles, 
  FileText, 
  FileSpreadsheet, 
  Layers,
  Circle
} from 'lucide-react';
import { TeamMember, DocumentComment, OfficeDocument, SpreadsheetDoc, PresentationDeck } from '../types/office';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface UltimateCollaborationProps {
  teamMembers: TeamMember[];
  comments: DocumentComment[];
  onUpdateComments: (updated: DocumentComment[]) => void;
  documents: OfficeDocument[];
  spreadsheets: SpreadsheetDoc[];
  presentations: PresentationDeck[];
  language: Language;
  companyName: string;
  productName: string;
}

export const UltimateCollaboration: React.FC<UltimateCollaborationProps> = ({
  teamMembers,
  comments,
  onUpdateComments,
  documents,
  spreadsheets,
  presentations,
  language,
  companyName,
  productName,
}) => {
  const t = translations[language];
  const [selectedDocId, setSelectedDocId] = useState<string>(() => documents[0]?.id || '');
  const [commentText, setCommentText] = useState('');
  const [filterResolved, setFilterResolved] = useState(false);

  const activeDoc = documents.find(d => d.id === selectedDocId) || documents[0];

  const handleAddComment = () => {
    if (!commentText.trim() || !activeDoc) return;
    const newComment: DocumentComment = {
      id: `comment-${Date.now()}`,
      targetType: 'document',
      targetId: activeDoc.id,
      targetTitle: activeDoc.title,
      author: 'Executive Administrator',
      authorRole: 'Admin',
      text: commentText,
      createdAt: 'Just now',
      resolved: false
    };
    onUpdateComments([newComment, ...comments]);
    setCommentText('');
  };

  const toggleResolveComment = (id: string) => {
    onUpdateComments(comments.map(c => c.id === id ? { ...c, resolved: !c.resolved } : c));
  };

  const filteredComments = comments.filter(c => {
    if (filterResolved) return true;
    return !c.resolved;
  });

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="uo-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-950/60 border border-red-500/30 text-red-400 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">{t.ultimateCollaboration}</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-bold uppercase">
                ACTIVE
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Live Workstations, Real-Time Reviews & Team Workspace · {companyName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>{teamMembers.filter(m => m.status === 'online').length} Members Online Now</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left: Active Team Members */}
        <div className="lg:col-span-4 space-y-4">
          <div className="uo-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-zinc-300 uppercase tracking-wider">
                {t.teamPresence}
              </h3>
              <span className="text-[11px] font-mono text-zinc-500">{teamMembers.length} seats</span>
            </div>

            <div className="divide-y divide-white/[0.06] max-h-[500px] overflow-y-auto">
              {teamMembers.map(member => (
                <div key={member.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-red-900 text-white font-bold text-xs flex items-center justify-center shrink-0 border border-red-500/40">
                      {member.name.charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-bold text-xs text-white truncate">{member.name}</div>
                      <div className="text-[11px] text-zinc-400 truncate">{member.role}</div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1 justify-end">
                      <Circle className={`w-2 h-2 fill-current ${
                        member.status === 'online' ? 'text-emerald-400' : member.status === 'busy' ? 'text-amber-400' : 'text-zinc-600'
                      }`} />
                      <span className="text-[10px] font-semibold text-zinc-300 capitalize">{member.status}</span>
                    </div>
                    <span className="text-[9px] text-zinc-500 font-mono">{member.lastSeen}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shared Workspaces */}
          <div className="uo-card p-4 space-y-2">
            <h3 className="font-bold text-xs text-zinc-300 uppercase tracking-wider mb-2">
              Team Workspaces
            </h3>
            {[
              { name: 'Executive Boardroom', files: 14, icon: ShieldCheck, color: 'text-red-400' },
              { name: 'Finance & Auditing', files: 28, icon: Activity, color: 'text-emerald-400' },
              { name: 'Operations & Legal', files: 9, icon: FolderLock, color: 'text-sky-400' }
            ].map((room, i) => {
              const Icon = room.icon;
              return (
                <div key={i} className="p-2.5 rounded-lg border border-white/[0.08] hover:border-red-500/30 bg-[#09090d] flex items-center justify-between transition-colors">
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${room.color}`} />
                    <span className="text-xs font-semibold text-zinc-200">{room.name}</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500">{room.files} files</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Comments, In-line Review, Discussions */}
        <div className="lg:col-span-8 uo-card p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
            <div>
              <h3 className="font-bold text-sm text-white">{t.documentComments}</h3>
              <p className="text-xs text-zinc-400">Collaborative threads across documents, spreadsheets, and keynotes</p>
            </div>

            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={filterResolved}
                onChange={(e) => setFilterResolved(e.target.checked)}
                className="rounded accent-red-600"
              />
              <span>Show Resolved Comments</span>
            </label>
          </div>

          {/* New Comment Box */}
          <div className="bg-[#09090d] rounded-xl p-3 border border-white/[0.08] space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-400">Select Document:</span>
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="text-xs font-semibold bg-[#121218] border border-white/[0.12] rounded px-2 py-1 text-white"
              >
                {documents.map(d => (
                  <option key={d.id} value={d.id}>Doc: {d.title}</option>
                ))}
                {spreadsheets.map(s => (
                  <option key={s.id} value={s.id}>Sheet: {s.title}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                placeholder="Write an executive note, change request, or review remark..."
                className="flex-1 text-xs text-white bg-[#121218] border border-white/[0.12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-red-500"
              />
              <button
                disabled={!commentText.trim()}
                onClick={handleAddComment}
                className="flex items-center gap-1 px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white rounded-lg uo-neon-glow whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.addComment}</span>
              </button>
            </div>
          </div>

          {/* Comment Threads List */}
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
            {filteredComments.map(comment => (
              <div 
                key={comment.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  comment.resolved 
                    ? 'bg-[#09090d] border-white/[0.05] opacity-60' 
                    : 'bg-[#121218] border-white/[0.08] hover:border-red-500/35'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-white">{comment.author}</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
                        {comment.authorRole}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">· {comment.createdAt}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-red-400 mt-0.5">
                      Target: {comment.targetTitle}
                    </div>
                  </div>

                  <button
                    onClick={() => toggleResolveComment(comment.id)}
                    className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border transition-colors ${
                      comment.resolved 
                        ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30' 
                        : 'bg-white/[0.04] hover:bg-emerald-950/50 text-zinc-300 hover:text-emerald-300 border-white/[0.1]'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{comment.resolved ? 'Resolved' : t.resolveComment}</span>
                  </button>
                </div>

                <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                  {comment.text}
                </p>
              </div>
            ))}

            {filteredComments.length === 0 && (
              <div className="py-8 text-center text-zinc-500 text-xs">
                No active review comments. All items are resolved.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
