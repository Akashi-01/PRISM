export default function Section({ title, children }) {
  return (
    <section className="glass p-6 sm:p-7 animate-fade-in">
      {title && (
        <h2 className="mb-4 text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <span>{title}</span>
        </h2>
      )}
      {children}
    </section>
  );
}
