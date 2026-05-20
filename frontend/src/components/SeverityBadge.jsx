import severityColour from '../utils/severityColour';

export default function SeverityBadge({ severity }) {
  const classes = severityColour[severity] || 'bg-gray-100 text-gray-800';

  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${classes}`}>
      {severity}
    </span>
  );
}
