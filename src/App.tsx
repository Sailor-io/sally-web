import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeProvider } from './context/ThemeProvider';
import { LandingLayout } from './components/layout/LandingLayout';
import { HeroMainContent } from './components/hero/HeroContent';
import { AnnouncementTicker } from './components/hero/AnnouncementTicker';
import {
  ProjectsTopContent,
  ProjectsBottomContent,
  ProjectDetailPage,
} from './components/projects';
import { ContactPage } from './components/contact';
import { getProjectById } from './data/projectsData';

type ActiveView = 'hero' | 'projects' | 'project-detail' | 'contact';

function getInitialViewFromHash(): ActiveView {
  if (typeof window === 'undefined') return 'hero';
  if (window.location.hash === '#contact') return 'contact';
  if (window.location.hash === '#projects') return 'projects';
  return 'hero';
}

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>(getInitialViewFromHash);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('errandlr');

  const currentProject = getProjectById(selectedProjectId) || getProjectById('errandlr')!;

  useEffect(() => {
    const handlePopState = () => {
      setActiveView(getInitialViewFromHash());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const syncHash = (hash: string) => {
    if (typeof window === 'undefined') return;
    const nextUrl = hash ? `${window.location.pathname}${hash}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.hash}` !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }
  };

  const handleNavigateToProjects = () => {
    if (activeView === 'projects') return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    syncHash('#projects');
    setActiveView('projects');
  };

  const handleNavigateToHome = () => {
    if (activeView === 'hero') return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    syncHash('');
    setActiveView('hero');
  };

  const handleNavigateToContact = () => {
    if (activeView === 'contact') return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    syncHash('#contact');
    setActiveView('contact');
  };

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setActiveView('project-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ThemeProvider>
      <LandingLayout
        activeView={activeView}
        onNavigateToProjects={handleNavigateToProjects}
        onNavigateToHome={handleNavigateToHome}
        onNavigateToContact={handleNavigateToContact}
      >
        <AnimatePresence mode="wait">
          {activeView === 'contact' ? (
            <ContactPage
              key="contact-page"
              onNavigateToHome={handleNavigateToHome}
              onNavigateToProjects={handleNavigateToProjects}
            />
          ) : activeView === 'project-detail' && currentProject ? (
            <motion.div
              key={`detail-${currentProject.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <ProjectDetailPage
                project={currentProject}
                onBackToProjects={handleNavigateToProjects}
                onSelectProject={handleSelectProject}
              />
            </motion.div>
          ) : (
            <div key="main-portal" className="mx-auto w-full max-w-300 px-6 lg:px-12 pt-2 sm:pt-4 pb-24">
              {/* Projects View Top: Header & Row 1 (Expands smoothly above the marquee ticker) */}
              <AnimatePresence initial={false}>
                {activeView === 'projects' && (
                  <motion.div
                    key="projects-top"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full"
                  >
                    <ProjectsTopContent onSelectProject={handleSelectProject} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Shared Marquee Ticker: Physically glides from the top down to the center between Row 1 and Row 2 */}
              <motion.div
                layout="position"
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="w-full my-6 sm:my-8"
              >
                <AnnouncementTicker showGuides={true} />
              </motion.div>

              {/* Hero View Content: Headline & Capability Tabs (Collapses when going to projects) */}
              <AnimatePresence initial={false}>
                {activeView === 'hero' && (
                  <motion.div
                    key="hero-content"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full"
                  >
                    <HeroMainContent
                      onNavigateToProjects={handleNavigateToProjects}
                      onNavigateToContact={handleNavigateToContact}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Projects View Bottom: Row 2 & Sticker Pills (Expands smoothly below the marquee ticker) */}
              <AnimatePresence initial={false}>
                {activeView === 'projects' && (
                  <motion.div
                    key="projects-bottom"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
                    className="w-full"
                  >
                    <ProjectsBottomContent onSelectProject={handleSelectProject} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </AnimatePresence>
      </LandingLayout>
    </ThemeProvider>
  );
}

export default App;
