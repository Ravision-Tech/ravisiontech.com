interface SectionLabelProps {
  label: string;
}

const SectionLabel = ({ label }: SectionLabelProps) => {
  return (
    <div className="font-mono-brand mb-12 flex items-center gap-2 text-[0.9rem] font-semibold text-dim">
      <span className="text-highlight">{label}</span>
    </div>
  );
};

export default SectionLabel;
