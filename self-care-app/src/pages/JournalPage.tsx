import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { formatDate } from '../utils/storage';
import { BookOpen, Plus, Trash2, X, PenLine, Sparkles } from 'lucide-react';

const JOURNAL_PROMPTS = [
  '今日感謝していることは何ですか？',
  '今日のハイライトは何でしたか？',
  '明日の自分にメッセージを送るとしたら？',
  '最近、自分を褒めたいことは？',
  '今の気持ちを一言で表すと？',
  '今日学んだことは何ですか？',
  '今、一番楽しみにしていることは？',
  '自分の好きなところは？',
];

function JournalPage() {
  const { journals, addJournal, deleteJournal } = useApp();
  const [isWriting, setIsWriting] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);

  // Get random prompt
  const getRandomPrompt = () => {
    const index = Math.floor(Math.random() * JOURNAL_PROMPTS.length);
    return JOURNAL_PROMPTS[index];
  };

  const [prompt] = useState(getRandomPrompt);

  const handleSave = () => {
    if (!content.trim()) return;

    addJournal(
      title.trim() || formatDate(new Date().toISOString().split('T')[0]),
      content.trim()
    );
    setTitle('');
    setContent('');
    setIsWriting(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('この日記を削除しますか？')) {
      deleteJournal(id);
      setSelectedEntry(null);
    }
  };

  const selectedJournal = selectedEntry
    ? journals.find(j => j.id === selectedEntry)
    : null;

  return (
    <div className="fade-in">
      <header className="header">
        <h1>日記</h1>
        <p>思いを言葉にしよう</p>
      </header>

      {/* Writing Prompt */}
      {!isWriting && !selectedEntry && (
        <div className="card" style={{
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)',
          marginBottom: '20px',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <Sparkles size={24} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <p style={{ fontWeight: '500', marginBottom: '4px' }}>今日のお題</p>
              <p style={{ opacity: 0.9 }}>{prompt}</p>
            </div>
          </div>
        </div>
      )}

      {/* Write New Entry */}
      {!isWriting && !selectedEntry ? (
        <>
          <button
            className="btn btn-primary"
            onClick={() => setIsWriting(true)}
            style={{ marginBottom: '24px' }}
          >
            <Plus size={20} />
            新しい日記を書く
          </button>

          {/* Journal List */}
          <div className="section">
            <h2 className="section-title" style={{ marginBottom: '16px' }}>
              <BookOpen size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              過去の日記
            </h2>

            {journals.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                <PenLine size={48} style={{ marginBottom: '12px', opacity: 0.5 }} />
                <p>まだ日記がありません</p>
                <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>
                  思いを言葉にしてみましょう
                </p>
              </div>
            ) : (
              journals.map(entry => (
                <div
                  key={entry.id}
                  className="card"
                  onClick={() => setSelectedEntry(entry.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                  }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>
                        {entry.title}
                      </h3>
                      <p style={{
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '8px',
                      }}>
                        {formatDate(entry.date)}
                      </p>
                      <p style={{
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}>
                        {entry.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : isWriting ? (
        /* Writing Mode */
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}>
            <h2>新しい日記</h2>
            <button
              className="btn btn-ghost btn-small"
              onClick={() => {
                setIsWriting(false);
                setTitle('');
                setContent('');
              }}
            >
              <X size={20} />
            </button>
          </div>

          <div className="card">
            <input
              type="text"
              className="input"
              placeholder="タイトル（任意）"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ marginBottom: '12px' }}
            />
            <textarea
              className="input textarea"
              placeholder="今日の出来事、感じたこと、考えたことなど..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{ minHeight: '200px' }}
              autoFocus
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setIsWriting(false);
                setTitle('');
                setContent('');
              }}
              style={{ flex: 1 }}
            >
              キャンセル
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={!content.trim()}
              style={{ flex: 1, opacity: content.trim() ? 1 : 0.5 }}
            >
              保存
            </button>
          </div>
        </div>
      ) : selectedJournal ? (
        /* View Mode */
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}>
            <button
              className="btn btn-ghost btn-small"
              onClick={() => setSelectedEntry(null)}
            >
              ← 戻る
            </button>
            <button
              className="btn btn-ghost btn-small"
              onClick={() => handleDelete(selectedJournal.id)}
              style={{ color: 'var(--danger)' }}
            >
              <Trash2 size={18} />
            </button>
          </div>

          <div className="card">
            <h2 style={{ marginBottom: '8px' }}>{selectedJournal.title}</h2>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '0.875rem',
              marginBottom: '16px',
            }}>
              {formatDate(selectedJournal.date)}
            </p>
            <div style={{
              whiteSpace: 'pre-wrap',
              lineHeight: 1.8,
            }}>
              {selectedJournal.content}
            </div>
          </div>
        </div>
      ) : null}

      {/* Stats */}
      {!isWriting && !selectedEntry && (
        <div className="grid grid-2" style={{ marginTop: '24px' }}>
          <div className="card stat-card">
            <div className="stat-value">{journals.length}</div>
            <div className="stat-label">総エントリー数</div>
          </div>
          <div className="card stat-card">
            <div className="stat-value">
              {journals.reduce((acc, j) => acc + j.content.length, 0)}
            </div>
            <div className="stat-label">書いた文字数</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JournalPage;
