import { useState, type ReactNode } from 'react';
import { Eye, FlaskConical } from 'lucide-react';

/** Shared shell. `basis` tells the learner exactly where the numbers come from. */
export function SimFrame({ title, basis, notice, children, wide }: { title: string; basis: string; notice?: string; children: ReactNode; wide?: ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <section className="panel overflow-hidden" aria-label={title}>
      <header className="border-b border-edge/60 bg-raised/40 px-4 py-3.5 sm:px-6">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="mt-0.5 flex items-start gap-2 text-sm text-muted"><FlaskConical size={15} className="mt-[3px] shrink-0 text-violet" aria-hidden />{basis}</p>
      </header>
      <div className="space-y-5 p-4 sm:p-6">{children}</div>
      {wide}
      {/* Hidden until asked for, so learners can work it out first. */}
      {notice && <footer className="border-t border-edge/60 bg-teal/[.06] px-4 py-4 sm:px-6" aria-live="polite">{shown ? <p><b className="text-teal">What to notice.</b> {notice}</p>
        : <button className="btn btn-quiet" onClick={() => setShown(true)}><Eye size={17} aria-hidden />I’ve tried it. What should I notice?</button>}</footer>}
    </section>
  );
}
