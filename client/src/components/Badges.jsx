import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/bugOptions.js';

export function StatusBadge({ status }) {
  return <span className={`badge badge--${status}`}>{STATUS_LABELS[status]}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge badge--${priority}`}>{PRIORITY_LABELS[priority]}</span>;
}
