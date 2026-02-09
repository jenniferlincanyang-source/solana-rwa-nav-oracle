interface Props {
  label: string;
  variant?: 'gold' | 'green' | 'red' | 'blue' | 'purple' | 'gray';
}

const colors: Record<string, string> = {
  gold: 'bg-gold/15 text-gold border-gold/30',
  green: 'bg-green/15 text-green border-green/30',
  red: 'bg-red/15 text-red border-red/30',
  blue: 'bg-blue/15 text-blue border-blue/30',
  purple: 'bg-purple/15 text-purple border-purple/30',
  gray: 'bg-gray-700/30 text-gray-400 border-gray-600/30',
};

export default function Badge({ label, variant = 'gold' }: Props) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[variant]}`}>
      {label}
    </span>
  );
}
