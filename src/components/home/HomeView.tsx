import React, { useMemo, useState } from 'react';
import type { Course, CourseCategory } from '../../types/course';
import type { UserProfile } from '../../types/auth';
import type { NavView } from '../navigation/Sidebar';
import { courseService } from '../../services/courseService';
import { getBrandConfig } from '../../config/brandConfig';
import { OFFICIAL_WHATSAPP_PHONE } from '../../services/whatsappService';
import { BrandLogo } from '../common/BrandLogo';
import { Hero3DNetworkScene } from './Hero3DNetworkScene';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Database,
  FlaskConical,
  Layers,
  Lock,
  Mail,
  Network,
  PlayCircle,
  Shield,
  ShieldAlert,
  Wrench,
  Award,
  X
} from 'lucide-react';

interface HomeViewProps {
  currentUser: UserProfile | null;
  onExploreCatalog: (category?: CourseCategory | 'all') => void;
  onSelectCourse: (courseId: string) => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
  onNavigateView?: (view: NavView) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  currentUser,
  onExploreCatalog,
  onSelectCourse,
  onOpenAuth,
  onOpenDashboard,
  onNavigateView
}) => {
  const brand = getBrandConfig();
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);
  const [selectedPath, setSelectedPath] = useState<'network' | 'cyber' | 'code'>('network');

  const publishedCourses = useMemo(
    () => courseService.getAllCourses().filter(c => c.status === 'published'),
    []
  );

  const featuredCourses = useMemo(() => {
    const priorityIds = ['course-net-01', 'course-cyber-net-02', 'mega-ZT12TTBC', 'mega-ZX02yb4b', 'mega-Rb0CUbbb', 'mega-Nb9kWZRY'];
    const picked: Course[] = [];
    for (const id of priorityIds) {
      const found = publishedCourses.find(c => c.id === id);
      if (found) picked.push(found);
    }
    for (const c of publishedCourses) {
      if (picked.length >= 6) break;
      if (!picked.some(p => p.id === c.id)) picked.push(c);
    }
    return picked;
  }, [publishedCourses]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      networking: 0,
      cybersecurity: 0,
      programming: 0,
      database: 0,
      other: 0
    };
    for (const c of publishedCourses) {
      if (c.category in counts) counts[c.category]++;
      else counts.other++;
    }
    return counts;
  }, [publishedCourses]);

  const categories = [
    {
      id: 'networking' as CourseCategory,
      title: 'Computer Networking',
      desc: 'OSI & TCP/IP architecture, IPv4 subnetting, switching, routing, and wireless diagnostics.',
      icon: Network,
      accent: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20',
      count: categoryCounts.networking
    },
    {
      id: 'cybersecurity' as CourseCategory,
      title: 'Cybersecurity & Ethical Hacking',
      desc: 'Defensive security, penetration testing workflows, OWASP Top 10, and traffic analysis.',
      icon: Shield,
      accent: 'text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/20',
      count: categoryCounts.cybersecurity
    },
    {
      id: 'programming' as CourseCategory,
      title: 'Programming',
      desc: 'Scripting, Python automation, algorithms, and software security foundations.',
      icon: Code2,
      accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      count: categoryCounts.programming
    },
    {
      id: 'database' as CourseCategory,
      title: 'Database Management',
      desc: 'Structured data modeling, SQL querying, and defensive database integrity.',
      icon: Database,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      count: categoryCounts.database
    },
    {
      id: 'all' as const,
      title: 'IT & Cloud Foundations',
      desc: 'Operating systems, cloud architecture, virtualization, and enterprise infrastructure.',
      icon: Layers,
      accent: 'text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20',
      count: categoryCounts.other
    }
  ];

  const whatsappHref = `https://wa.me/${OFFICIAL_WHATSAPP_PHONE.replace(/[^0-9]/g, '')}`;

  return (
    <div className="space-y-16 pb-12 animate-in fade-in duration-300">
      {/* 1. NETACAD-INSPIRED HERO SECTION WITH INTERACTIVE 3D TOPOLOGY VIEW */}
      <section className="relative overflow-hidden rounded-3xl bg-[#030917] border border-sky-900/50 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(14,165,233,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.16),_transparent_55%)] pointer-events-none" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center p-4 sm:p-10 lg:p-12">
          <div className="lg:col-span-6 space-y-5 min-w-0">
            <BrandLogo size="lg" tone="dark" showSlogan />

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/30 text-sky-300 text-[11px] font-bold uppercase tracking-wider">
              <span>Structured Career Pathways • Interactive 3D Labs</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
              Build Job-Ready Skills in Networking, Cybersecurity &amp; Code
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Learn through guided modular coursework, interactive flashcards, real-time network topology &amp; security labs, multi-language sandbox execution, and verifiable certificates.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onExploreCatalog('all')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-all hover:-translate-y-0.5 shadow-lg shadow-sky-500/25"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Courses</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {currentUser ? (
                <button
                  onClick={onOpenDashboard}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-sm transition-all hover:-translate-y-0.5"
                >
                  <span>Open Student Portal</span>
                  <ArrowRight className="w-4 h-4 text-sky-400" />
                </button>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-sm transition-all hover:-translate-y-0.5"
                >
                  <span>Join Elohim Academy</span>
                </button>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{publishedCourses.length > 0 ? `${publishedCourses.length} Published Courses` : 'Structured Curriculum'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Topology &amp; Cyber Labs</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Live 6-Lang Code Sandbox</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 w-full">
            <Hero3DNetworkScene onSelectTargetView={onNavigateView} />
          </div>
        </div>
      </section>

      {/* 1B. NETACAD-STYLE INTERACTIVE CAREER PATHWAY SELECTOR */}
      <section className="rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-cyan-400">
              Guided Role Tracks
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              Choose Your Learning Path
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'network' as const, label: 'Network Technician', icon: Network },
              { id: 'cyber' as const, label: 'Cybersecurity Analyst', icon: ShieldAlert },
              { id: 'code' as const, label: 'Programming & Automation', icon: Code2 }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = selectedPath === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedPath(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    active
                      ? 'bg-sky-600 text-white border-sky-500 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-sky-500/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedPath === 'network' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: 'Stage 01', title: 'OSI, TCP/IP & Physical Media', desc: 'Master Ethernet framing, cables, hubs/switches, and encapsulation rules.', action: () => onSelectCourse('course-net-01'), cta: 'Start Course 1' },
              { step: 'Stage 02', title: 'IPv4 Addressing & Subnetting', desc: 'Calculate exact CIDR masks, broadcast IDs, and usable ranges interactively.', action: () => onNavigateView && onNavigateView('network-labs'), cta: 'Open Network Lab Center' },
              { step: 'Stage 03', title: 'Routing, Wireless & Diagnostics', desc: 'Validate multi-hop connectivity in simulator topologies and final exam.', action: () => onSelectCourse('course-net-01'), cta: 'Continue Path' }
            ].map((stage) => (
              <div
                key={stage.step}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 hover:border-sky-500/50 transition-all hover:-translate-y-1 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase text-sky-600 dark:text-sky-400">{stage.step}</span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{stage.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{stage.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={stage.action}
                  className="text-xs font-bold text-sky-600 dark:text-cyan-400 inline-flex items-center gap-1 hover:underline"
                >
                  <span>{stage.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedPath === 'cyber' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: 'Stage 01', title: 'Linux, Packets & Reconnaissance', desc: 'Inspect traffic captures, Linux permissions, and passive OSINT footprints.', action: () => onNavigateView && onNavigateView('cyber-labs'), cta: 'Open Cyber Lab Center' },
              { step: 'Stage 02', title: 'OWASP Web & Vulnerability Triage', desc: 'Audit HTTP targets, authorization flaws, and insecure service banners safely.', action: () => onExploreCatalog('cybersecurity'), cta: 'Browse Security Courses' },
              { step: 'Stage 03', title: 'Incident Response & Defense', desc: 'Correlate telemetry alerts and apply defensive hardening controls.', action: () => onNavigateView && onNavigateView('tools-hub'), cta: 'Explore Security Tools' }
            ].map((stage) => (
              <div
                key={stage.step}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 transition-all hover:-translate-y-1 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">{stage.step}</span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{stage.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{stage.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={stage.action}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline"
                >
                  <span>{stage.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedPath === 'code' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: 'Stage 01', title: 'Python & JavaScript Automation', desc: 'Write subnet calculators and log parsers with instant isolated sandbox runs.', action: () => onNavigateView && onNavigateView('playground'), cta: 'Launch Code Sandbox' },
              { step: 'Stage 02', title: 'Systems & Enterprise (C / C++ / Java / PHP)', desc: 'Compile real C/C++, Java, and PHP exercises against structured test cases.', action: () => onNavigateView && onNavigateView('playground'), cta: 'Open 6-Lang Editor' },
              { step: 'Stage 03', title: 'Official Docs & Dev Tooling', desc: 'Reference Python, MDN, GCC, OpenJDK, and PHP specifications directly.', action: () => onNavigateView && onNavigateView('tools-hub'), cta: 'Open Tools Directory' }
            ].map((stage) => (
              <div
                key={stage.step}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 transition-all hover:-translate-y-1 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase text-indigo-600 dark:text-indigo-400">{stage.step}</span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{stage.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{stage.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={stage.action}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 hover:underline"
                >
                  <span>{stage.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 1C. HANDS-ON PRACTICE CENTERS (3D ELEVATION CARDS) */}
      {onNavigateView && (
        <section className="space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-cyan-400">
              Interactive Workspaces
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Practice Centers &amp; Sandboxes
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 [perspective:1200px]">
            {[
              {
                view: 'network-labs' as NavView,
                title: 'Network Lab Center',
                desc: '13 guided networking topology labs with live ping, cabling & validation.',
                icon: Network,
                accent: 'from-sky-500/15 to-cyan-500/5 border-sky-500/30 text-sky-600 dark:text-sky-400'
              },
              {
                view: 'cyber-labs' as NavView,
                title: 'Cybersecurity Lab Center',
                desc: '9 isolated security lab domains with terminal, target portal & Wireshark.',
                icon: ShieldAlert,
                accent: 'from-emerald-500/15 to-teal-500/5 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
              },
              {
                view: 'playground' as NavView,
                title: 'Code Playground Sandbox',
                desc: 'Live Python, Java, C, C++, JavaScript & PHP compiler/worker execution.',
                icon: Code2,
                accent: 'from-indigo-500/15 to-purple-500/5 border-indigo-500/30 text-indigo-600 dark:text-indigo-400'
              },
              {
                view: 'tools-hub' as NavView,
                title: 'Tools & Resources',
                desc: 'Official links to Packet Tracer, Wireshark, Kali, Nmap, OWASP & Docs.',
                icon: Wrench,
                accent: 'from-amber-500/15 to-orange-500/5 border-amber-500/30 text-amber-600 dark:text-amber-400'
              }
            ].map((hub) => {
              const Icon = hub.icon;
              return (
                <button
                  key={hub.view}
                  type="button"
                  onClick={() => onNavigateView(hub.view)}
                  className={`group text-left p-5 rounded-2xl bg-gradient-to-br ${hub.accent} bg-white dark:bg-slate-900/90 border transition-all duration-300 hover:[transform:rotateX(3deg)_rotateY(-3deg)_translateY(-6px)] hover:shadow-xl flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-2.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-950/10 dark:bg-slate-950/60 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{hub.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{hub.desc}</p>
                  </div>
                  <div className="text-xs font-bold inline-flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
                    <span>Launch Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. FEATURED COURSES (Live Catalog Data Only) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-cyan-400">
              Published Curriculum
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Featured Courses
            </h2>
          </div>
          <button
            onClick={() => onExploreCatalog('all')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-cyan-400 hover:underline"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {featuredCourses.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-sm text-slate-500 dark:text-slate-400">
            No courses are currently published. Sign in to Staff Console to publish courses.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => {
              const priceTzs = course.priceTzs || (course.price ? course.price * 2600 : 0);
              return (
                <div
                  key={course.id}
                  className="group flex flex-col rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-sky-500/40 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    <img
                      src={course.thumbnailUrl || 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80'}
                      alt={course.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-950/80 text-sky-300 border border-slate-700">
                        {course.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize bg-slate-950/80 text-slate-200 border border-slate-700">
                        {course.difficulty}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          course.isFree
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-amber-400 text-slate-950'
                        }`}
                      >
                        {course.isFree ? 'FREE' : `TZS ${priceTzs.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[11px] text-slate-200 font-medium">
                      <Clock className="w-3.5 h-3.5 text-sky-400" />
                      <span>{course.estimatedDuration}</span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-cyan-300 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {course.subtitle || course.description}
                      </p>
                    </div>

                    <button
                      onClick={() => onSelectCourse(course.id)}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-blue-600 dark:hover:bg-cyan-500 text-white dark:hover:text-slate-950 text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      <span>View Course</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. LEARNING CATEGORIES */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-cyan-400">
            Academic Tracks
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Learning Categories
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.title}
                onClick={() => onExploreCatalog(cat.id)}
                className="text-left p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-sky-500/40 transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div className="space-y-3">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${cat.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{cat.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{cat.desc}</p>
                </div>
                <div className="text-[11px] font-semibold text-blue-600 dark:text-cyan-400 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>{cat.count > 0 ? `${cat.count} Published` : 'Explore Track'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. WHY LEARN WITH ELOHIM ACADEMY */}
      <section className="rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-7 sm:p-10 space-y-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-cyan-400">
            Academic Approach
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Why Learn With Elohim Academy
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            Designed around clear technical progression and practical skill verification.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { icon: FlaskConical, title: 'Practical Learning', text: 'Hands-on exercises paired directly with real protocols and tools.' },
            { icon: BookOpen, title: 'Structured Lessons', text: 'Modular sequences organized cleanly from core concepts to applied setups.' },
            { icon: Network, title: 'Hands-On Labs', text: 'Guided network topologies and isolated security lab challenges.' },
            { icon: CheckCircle2, title: 'Tracked Progress', text: 'Module quizzes, lesson checkpoints, and persistent completion records.' },
            { icon: Award, title: 'Course Certificates', text: 'Verifiable certificates issued from genuine course completion records.' }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <Icon className="w-5 h-5 text-teal-600 dark:text-cyan-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. LEARNING EXPERIENCE SHOWCASE */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-cyan-400">
            Inside the Classroom
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            How Students Learn on the Platform
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              icon: PlayCircle,
              title: 'Watch Guided Lessons',
              desc: 'Stream course lectures inside the video classroom with interactive comprehension checkpoints.'
            },
            {
              step: '02',
              icon: BookOpen,
              title: 'Study Technical Notes',
              desc: 'Review structured notes, key terminology, command snippets, and save personal study bookmarks.'
            },
            {
              step: '03',
              icon: FlaskConical,
              title: 'Practise in Labs',
              desc: 'Configure simulated networks, run diagnostic commands, and investigate isolated lab targets.'
            },
            {
              step: '04',
              icon: Lock,
              title: 'Pass Assessments',
              desc: 'Validate skills through module quizzes and final assessments to earn your verifiable certificate.'
            }
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.step}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-teal-600 dark:text-cyan-400">STEP {card.step}</span>
                  <Icon className="w-5 h-5 text-slate-400" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{card.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-slate-800 p-8 sm:p-10 text-center space-y-5 text-white">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Start Learning?</h2>
        <p className="text-sm text-slate-300 max-w-xl mx-auto">
          Browse available technical courses, explore structured modules, and build practical skills at your own pace.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onExploreCatalog('all')}
            className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition"
          >
            Browse Available Courses
          </button>
          {!currentUser && (
            <button
              onClick={onOpenAuth}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold text-sm transition"
            >
              Create Free Account
            </button>
          )}
        </div>
      </section>

      {/* 7. PROFESSIONAL FOOTER */}
      <footer className="border-t border-slate-200 dark:border-slate-800 pt-10 text-xs text-slate-600 dark:text-slate-400">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo size="md" showSlogan />
            <p className="max-w-md leading-relaxed">
              An independent technology education platform focused on structured networking, cybersecurity, and practical programming competencies.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              Available Courses
            </h4>
            <ul className="space-y-1.5">
              {featuredCourses.slice(0, 4).map(c => (
                <li key={c.id}>
                  <button
                    onClick={() => onSelectCourse(c.id)}
                    className="hover:text-blue-600 dark:hover:text-cyan-400 text-left line-clamp-1 transition"
                  >
                    {c.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              Support &amp; Legal
            </h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-sky-500" />
                <a href={`mailto:${brand.contact.email}`} className="hover:text-blue-600 dark:hover:text-cyan-400">
                  {brand.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                >
                  <span>WhatsApp Support Desk</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </li>
              <li>
                <button
                  onClick={() => setLegalDoc('privacy')}
                  className="hover:text-blue-600 dark:hover:text-cyan-400 transition"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => setLegalDoc('terms')}
                  className="hover:text-blue-600 dark:hover:text-cyan-400 transition"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>&copy; {new Date().getFullYear()} {brand.academyName}. {brand.tagline}</span>
          <span>Official Certificate Registry Available</span>
        </div>
      </footer>

      {/* Privacy Policy & Terms Modal */}
      {legalDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {legalDoc === 'privacy' ? 'Privacy Policy — Elohim Academy' : 'Terms & Conditions — Elohim Academy'}
              </h3>
              <button
                onClick={() => setLegalDoc(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                aria-label="Close legal dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 text-xs text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed max-h-[65vh] overflow-y-auto">
              {legalDoc === 'privacy' ? (
                <>
                  <p>
                    Elohim Academy collects only the learner profile details, course enrollments, assessment attempts, and certificate verification metadata needed to deliver and verify your educational progress.
                  </p>
                  <p>
                    Course records and issued certificate IDs are used strictly for platform access and public credential verification. Contact {brand.contact.email} for account or data inquiries.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All cybersecurity, networking, and programming laboratories provided on Elohim Academy are strictly for authorized, educational practice inside isolated training environments.
                  </p>
                  <p>
                    Learners agree not to redistribute course media externally or apply offensive testing techniques against unauthorized third-party systems.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
