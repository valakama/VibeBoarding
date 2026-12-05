// PulseBrain — wrapper React de <pulse-mascot> (exploration « Mascot Lab »).
// <PulseMascot variant="buddy" mood="thinking" size="md" />
// La couleur d'accent suit la variable CSS --accent-color (défaut #D63B0A).
import './pulse-mascot.js';

/** @param {{ variant?: 'buddy'|'archiviste'|'poche'|'main', mood?: 'idle'|'thinking'|'celebrating'|'empty', size?: 'sm'|'md'|'lg'|number, label?: string }} props */
export function PulseMascot({ variant = 'buddy', mood = 'idle', size = 'md', label }) {
  return <pulse-mascot variant={variant} mood={mood} size={String(size)} label={label} />;
}

export default PulseMascot;
