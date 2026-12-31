import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Github, ExternalLink, Zap, Database, Brain, X, ChevronDown, ChevronUp } from 'lucide-react';

const Disclaimer: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isVisible) return null;

  const frameworks = ['GDPR', 'FISMA', 'EU AI Act', 'DSA', 'NIS2', 'ISO/IEC 42001', 'IEEE Ethics'];

  return (
    <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-b border-indigo-500/20 text-white">
      <div className="px-6 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 border border-indigo-400/30">
              <Shield className="h-4 w-4 text-indigo-300" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-semibold tracking-tight text-white">
                  SentinelGov AI Governance
                </span>
                <span className="hidden sm:inline-flex items-center rounded-full bg-indigo-500/20 px-2 py-0.5 text-[11px] font-medium text-indigo-200 border border-indigo-400/20">
                  Multi-Agent Suite
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Real-time LLM safety, policy enforcement & regulatory compliance
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center space-x-5 text-xs text-slate-300">
            <span className="flex items-center space-x-1.5">
              <Zap className="h-3.5 w-3.5 text-cyan-400" />
              <span>Groq Inference</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Brain className="h-3.5 w-3.5 text-indigo-400" />
              <span>5 Governance Agents</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Database className="h-3.5 w-3.5 text-emerald-400" />
              <span>Firestore / In-Memory</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center space-x-1 text-xs bg-white/10 hover:bg-white/15 px-2.5 py-1.5 rounded-lg transition-colors border border-white/10"
            >
              <span>{isExpanded ? 'Hide Details' : 'Frameworks'}</span>
              {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            <a
              href="https://github.com/SAMEERSINGH213/sentinel-gov"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 text-xs bg-indigo-500/20 hover:bg-indigo-500/30 px-2.5 py-1.5 rounded-lg transition-colors text-indigo-100 border border-indigo-400/30"
            >
              <Github className="h-3.5 w-3.5" />
              <span>SAMEERSINGH213</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <button
              onClick={() => setIsVisible(false)}
              aria-label="Dismiss banner"
              className="text-slate-400 hover:text-white transition-colors p-1 rounded-md hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-400 mr-1">Covered Frameworks:</span>
                  {frameworks.map((fw) => (
                    <span
                      key={fw}
                      className="px-2 py-0.5 rounded-md bg-white/10 border border-white/10 text-[11px] font-medium text-indigo-100"
                    >
                      {fw}
                    </span>
                  ))}
                </div>
                <div className="text-xs text-slate-300">
                  Built by <strong className="text-white">Sameer Singh</strong> • React, TypeScript &amp; Tailwind CSS
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Disclaimer;
