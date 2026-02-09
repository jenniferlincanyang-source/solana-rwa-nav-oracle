interface Props {
  status: 'ok' | 'warning' | 'error';
  label: string;
}

export default function StatusIndicator({ status, label }: Props) {
  const color = status === 'ok' ? 'bg-green' : status === 'warning' ? 'bg-gold' : 'bg-red';
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color} ${status === 'ok' ? '' : 'animate-pulse'}`} />
      <span className="text-sm text-gray-300">{label}</span>
    </div>
  );
}
