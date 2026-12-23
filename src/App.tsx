import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ProgressProvider } from './state/progress';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';

const Learn = lazy(() => import('./pages/Learn'));
const ModulePage = lazy(() => import('./pages/ModulePage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const Playground = lazy(() => import('./pages/Playground'));
const Metrics = lazy(() => import('./pages/Metrics'));
const Pipeline = lazy(() => import('./pages/PipelinePage'));
const Cases = lazy(() => import('./pages/Cases'));
const Quizzes = lazy(() => import('./pages/Quizzes'));
const Assessment = lazy(() => import('./pages/Assessment'));
const Certificate = lazy(() => import('./pages/Certificate'));
const Glossary = lazy(() => import('./pages/Glossary'));
const References = lazy(() => import('./pages/References'));
const SourceMap = lazy(() => import('./pages/SourceMap'));
const NotFound = lazy(() => import('./pages/NotFound'));

/** HashRouter keeps deep links working on any static host, with no server rules. */
export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ProgressProvider>
        <HashRouter>
          <Layout>
            <Suspense fallback={<p className="py-20 text-center text-muted">Loading…</p>}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/learn" element={<Learn />} />
                <Route path="/learn/:moduleId" element={<ModulePage />} />
                <Route path="/learn/:moduleId/:lessonId" element={<LessonPage />} />
                <Route path="/playground/:id?" element={<Playground />} />
                <Route path="/metrics/:id?" element={<Metrics />} />
                <Route path="/pipeline" element={<Pipeline />} />
                <Route path="/cases/:id?" element={<Cases />} />
                <Route path="/quizzes/:id?" element={<Quizzes />} />
                <Route path="/assessment" element={<Assessment />} />
                <Route path="/certificate" element={<Certificate />} />
                <Route path="/glossary" element={<Glossary />} />
                <Route path="/references" element={<References />} />
                <Route path="/about" element={<SourceMap />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Layout>
        </HashRouter>
      </ProgressProvider>
    </MotionConfig>
  );
}
