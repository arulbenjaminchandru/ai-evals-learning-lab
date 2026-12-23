import { useEffect } from 'react';
export const useTitle = (t: string) => useEffect(() => { document.title = t === 'Dashboard' ? 'AI Evals Learning Lab | TiBen AI Academy' : `${t} | TiBen AI Evals Lab`; }, [t]);
