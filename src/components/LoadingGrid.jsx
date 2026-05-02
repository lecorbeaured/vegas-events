export default function LoadingGrid() {
  return (
    <div className="loading-grid">
      {Array.from({ length: 12 }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="skeleton" style={{ height: 14, width: '30%' }} />
          <div className="skeleton" style={{ height: 22, width: '85%' }} />
          <div className="skeleton" style={{ height: 22, width: '65%' }} />
          <div className="skeleton" style={{ height: 14, width: '50%' }} />
          <div className="skeleton" style={{ height: 14, width: '40%', marginTop: 8 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
            <div className="skeleton" style={{ height: 18, width: '30%' }} />
            <div className="skeleton" style={{ height: 36, width: '35%', borderRadius: 4 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
