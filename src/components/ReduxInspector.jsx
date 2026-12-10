import { useDispatch, useSelector } from 'react-redux';
import { Activity, Trash2, X } from 'lucide-react';
import {
  selectAnalyticsLogs,
  selectAnalyticsMetrics,
  clearLogs,
} from '../features/analytics/analyticsSlice';
import { selectShowInspector, toggleInspector } from '../features/preferences/preferencesSlice';

export default function ReduxInspector() {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectShowInspector);
  const logs = useSelector(selectAnalyticsLogs);
  const metrics = useSelector(selectAnalyticsMetrics);

  if (!isOpen) return null;

  return (
    <section className="inspector-panel">
      <div className="inspector-header">
        <div className="inspector-title">
          <Activity size={16} />
          <strong>Redux Middleware & Analytics Inspector</strong>
        </div>
        <div className="inspector-controls">
          <button type="button" className="pill-btn" onClick={() => dispatch(clearLogs())}>
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
          <button type="button" className="icon-btn" onClick={() => dispatch(toggleInspector())}>
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="metrics-strip">
        <div className="metric-chip">
          <span>Actions Dispatched</span>
          <strong>{metrics.totalActions}</strong>
        </div>
        <div className="metric-chip">
          <span>Cart Adds</span>
          <strong>{metrics.cartAdds}</strong>
        </div>
        <div className="metric-chip">
          <span>Searches</span>
          <strong>{metrics.searches}</strong>
        </div>
        <div className="metric-chip">
          <span>Checkouts</span>
          <strong>{metrics.checkouts}</strong>
        </div>
        <div className="metric-chip">
          <span>API Errors</span>
          <strong>{metrics.apiErrors}</strong>
        </div>
      </div>

      <div className="logs-list">
        {logs.length === 0 ? (
          <div className="logs-empty">Interact with the store to watch live middleware logs.</div>
        ) : (
          logs.map((entry) => (
            <div key={entry.id} className="log-row">
              <span className="log-time">{entry.timestamp}</span>
              <code className="log-type">{entry.type}</code>
              <span className="log-summary">{entry.summary}</span>
              <span className="log-dur">{entry.durationMs} ms</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
