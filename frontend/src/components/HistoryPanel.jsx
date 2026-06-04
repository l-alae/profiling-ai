import { useEffect, useState, useCallback } from 'react';
import api from '../api';

const glass = {
  background: 'var(--bg-card)',
  border: '1px solid rgba(44,123,229,0.15)',
  borderRadius: '16px',
  backdropFilter: 'blur(12px)',
  boxShadow: 'var(--shadow)',
};

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function SilBadge({ value }) {
  if (value == null) return <span style={{ color: 'var(--tx-faint)' }}>—</span>;
  const color = value >= 0.5 ? '#10b981' : value >= 0.3 ? '#f59e0b' : '#ef4444';
  const label = value >= 0.5 ? 'Excellent' : value >= 0.3 ? 'Acceptable' : 'Faible';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
      <span style={{ fontSize: '13px', fontWeight: '700', color }}>{value.toFixed(3)}</span>
      <span style={{ fontSize: '10px', padding: '1px 7px', borderRadius: '20px', background: `${color}18`, color, border: `1px solid ${color}30`, fontWeight: '600' }}>{label}</span>
    </span>
  );
}

function DeleteButton({ onConfirm }) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const t = setTimeout(() => setConfirming(false), 3500);
    return () => clearTimeout(t);
  }, [confirming]);

  if (confirming) {
    return (
      <button
        onClick={onConfirm}
        style={{ padding: '6px 13px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.5)', borderRadius: '7px', color: '#fca5a5', fontFamily: 'inherit', fontSize: '12px', fontWeight: '600', cursor: 'pointer', animation: 'fadeSlideUp 0.15s ease both' }}
      >
        Confirmer ✕
      </button>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      style={{ padding: '6px 13px', background: 'transparent', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '7px', color: '#ef4444', fontFamily: 'inherit', fontSize: '12px', cursor: 'pointer', transition: 'all 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)'; }}
    >
      Supprimer
    </button>
  );
}

function RunCard({ run, isActive, onActivate, onDelete, onGoToDashboard, activating }) {
  const { id, name, createdAt, config, summary } = run;
  const features = (config?.features || []).join(', ') || '—';
  const [hovered, setHovered] = useState(false);

  const handleCardClick = () => {
    if (isActive) onGoToDashboard();
    else if (activating !== id) onActivate(id);
  };

  return (
    <div
      onClick={handleCardClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...glass,
        padding: '18px 22px',
        borderLeft: isActive ? '3px solid #E87722' : '3px solid transparent',
        transition: 'all 0.2s',
        position: 'relative',
        cursor: 'pointer',
        boxShadow: hovered
          ? '0 8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(27,75,154,0.12)'
          : glass.boxShadow,
        transform: hovered ? 'translateY(-1px)' : 'translateY(0)',
      }}
    >
      {isActive && (
        <span style={{ position: 'absolute', top: '14px', right: '16px', fontSize: '10px', padding: '2px 9px', borderRadius: '20px', background: 'rgba(232,119,34,0.12)', color: '#FFA94D', border: '1px solid rgba(232,119,34,0.3)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Actif
        </span>
      )}

      {/* Name + date */}
      <div style={{ marginBottom: '12px', paddingRight: isActive ? '70px' : '0' }}>
        <p style={{ fontSize: '15px', fontWeight: '700', color: 'var(--tx)', marginBottom: '3px' }}>{name}</p>
        <p style={{ fontSize: '11px', color: 'var(--tx-faint)' }}>{fmtDate(createdAt)}</p>
      </div>

      {/* Metrics row */}
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <div>
          <p style={{ fontSize: '10px', color: 'var(--tx-dim)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>k clusters</p>
          <p style={{ fontSize: '17px', fontWeight: '800', color: 'var(--tx-sub)', letterSpacing: '-0.5px' }}>{config?.n_clusters ?? '—'}</p>
        </div>
        <div>
          <p style={{ fontSize: '10px', color: 'var(--tx-dim)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>Silhouette</p>
          <SilBadge value={summary?.silhouette} />
        </div>
        <div style={{ flex: 1, minWidth: '160px' }}>
          <p style={{ fontSize: '10px', color: 'var(--tx-dim)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>Features</p>
          <p style={{ fontSize: '12px', color: 'var(--tx-muted)', fontFamily: "'DM Mono',monospace" }}>{features}</p>
        </div>
      </div>

      {/* Cluster names */}
      {summary?.cluster_names?.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
          {summary.cluster_names.map((cn, i) => (
            <span key={i} style={{ fontSize: '11px', padding: '2px 10px', borderRadius: '20px', background: 'rgba(44,123,229,0.08)', border: '1px solid rgba(44,123,229,0.15)', color: 'var(--tx-muted)' }}>{cn}</span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {isActive ? (
          <>
            <button
              disabled
              style={{ padding: '7px 16px', background: 'rgba(232,119,34,0.08)', border: '1px solid rgba(232,119,34,0.2)', borderRadius: '8px', color: '#FFA94D', fontFamily: 'inherit', fontSize: '12.5px', fontWeight: '600', cursor: 'default', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              ✓ Chargé
            </button>
            <button
              onClick={onGoToDashboard}
              style={{ padding: '7px 16px', background: 'linear-gradient(135deg,#2C7BE5,#1A6BC5)', border: 'none', borderRadius: '8px', color: 'white', fontFamily: 'inherit', fontSize: '12.5px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 3px 12px rgba(44,123,229,0.3)' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              Voir le Dashboard →
            </button>
          </>
        ) : (
          <button
            onClick={() => onActivate(id)}
            disabled={activating === id}
            style={{ padding: '7px 16px', background: 'linear-gradient(135deg,#E87722,#D4620D)', border: 'none', borderRadius: '8px', color: 'white', fontFamily: 'inherit', fontSize: '12.5px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 3px 12px rgba(232,119,34,0.3)' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            {activating === id
              ? <><span style={{ width: '12px', height: '12px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />Chargement…</>
              : '▶ Charger ce run'
            }
          </button>
        )}
        <DeleteButton onConfirm={() => onDelete(id)} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PANNEAU PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────
function HistoryPanel({ onActivate, onGoToDashboard }) {
  const [runs,      setRuns]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [activating,setActivating]= useState(null);
  const [toast,     setToast]     = useState(null);
  const [activeId,  setActiveId]  = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchRuns = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [histRes, dashRes] = await Promise.all([
        api.get('/api/history'),
        api.get('/api/analytics/global').catch(() => ({ data: {} })),
      ]);
      setRuns(histRes.data);
      setActiveId(dashRes.data?.activeRunId || null);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchRuns(); }, [fetchRuns]);

  const handleActivate = async (id) => {
    setActivating(id);
    try {
      const r = await api.post(`/api/history/${id}/activate`);
      setActiveId(id);
      if (r.data.mismatch) showToast('Attention : le nombre de lignes a changé depuis ce run.', 'warn');
      else showToast(`Run "${r.data.name}" chargé avec succès.`);
      onActivate();
    } catch (e) {
      showToast(e.response?.data?.error || 'Erreur lors du chargement.', 'error');
    } finally { setActivating(null); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/history/${id}`);
      setRuns(prev => prev.filter(r => r.id !== id));
      if (activeId === id) setActiveId(null);
      showToast('Run supprimé.');
    } catch (e) {
      showToast(e.response?.data?.error || 'Erreur lors de la suppression.', 'error');
    }
  };

  return (
    <div style={{ padding: '32px 40px 60px', maxWidth: '900px', margin: '0 auto' }}>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 300, padding: '12px 18px', background: toast.type === 'error' ? 'rgba(239,68,68,0.12)' : toast.type === 'warn' ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)', border: `1px solid ${toast.type === 'error' ? 'rgba(239,68,68,0.4)' : toast.type === 'warn' ? 'rgba(245,158,11,0.4)' : 'rgba(16,185,129,0.4)'}`, borderRadius: '10px', color: toast.type === 'error' ? '#fca5a5' : toast.type === 'warn' ? '#fcd34d' : '#6ee7b7', fontSize: '13px', fontWeight: '500', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'inherit', animation: 'fadeSlideUp 0.25s ease both' }}>
          {toast.type === 'error' ? '✕' : toast.type === 'warn' ? '⚠' : '✓'} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px', animation: 'fadeSlideUp 0.4s ease both', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg,#E87722,#D4620D)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: 'white' }}>🕘</div>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--tx)', letterSpacing: '-0.5px' }}>Historique des runs</h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--tx-dim)', marginLeft: '38px' }}>
            {loading ? 'Chargement…' : `${runs.length} run${runs.length !== 1 ? 's' : ''} sauvegardé${runs.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button onClick={fetchRuns} style={{ padding: '8px 14px', background: 'rgba(44,123,229,0.08)', border: '1px solid rgba(44,123,229,0.2)', borderRadius: '9px', color: '#2C7BE5', fontFamily: 'inherit', fontSize: '12px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(44,123,229,0.15)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(44,123,229,0.08)'}
        >
          ↺ Actualiser
        </button>
      </div>

      {/* Content */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px', gap: '12px' }}>
          <div style={{ width: '28px', height: '28px', border: '3px solid rgba(232,119,34,0.2)', borderTopColor: '#E87722', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <span style={{ color: 'var(--tx-dim)', fontSize: '13px' }}>Chargement de l'historique…</span>
        </div>
      )}

      {!loading && error && (
        <div style={{ padding: '16px 20px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', color: '#fca5a5', fontSize: '13px' }}>
          ✕ {error}
        </div>
      )}

      {!loading && !error && runs.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '260px', gap: '16px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(44,123,229,0.08)', border: '1px solid rgba(44,123,229,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>🕘</div>
          <div>
            <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--tx)', marginBottom: '8px' }}>Aucun run sauvegardé</p>
            <p style={{ fontSize: '13px', color: 'var(--tx-dim)', maxWidth: '380px', lineHeight: '1.6' }}>
              Lancez un pipeline K-Means depuis la page <strong style={{ color: '#FFA94D' }}>Import</strong>, nommez le run à la fin, et il apparaîtra ici.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && runs.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', animation: 'fadeSlideUp 0.4s ease both' }}>
          {runs.map(run => (
            <RunCard
              key={run.id}
              run={run}
              isActive={run.id === activeId}
              onActivate={handleActivate}
              onDelete={handleDelete}
              onGoToDashboard={onGoToDashboard}
              activating={activating}
            />
          ))}
        </div>
      )}

      <style>{`
        @keyframes fadeSlideUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
      `}</style>
    </div>
  );
}

export default HistoryPanel;
