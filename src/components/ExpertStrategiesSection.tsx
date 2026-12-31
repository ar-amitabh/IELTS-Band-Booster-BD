import React, { useState } from 'react';
import { EXPERT_STRATEGIES } from '../data/expertStrategies';
import { ExpertStrategy } from '../types/ielts';

export const ExpertStrategiesSection: React.FC = () => {
  const [selectedModule, setSelectedModule] = useState<'All' | 'Writing' | 'Reading' | 'Listening' | 'Speaking'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string>(EXPERT_STRATEGIES[0].id);

  const filteredStrategies = EXPERT_STRATEGIES.filter(strat => {
    const matchesModule = selectedModule === 'All' || strat.module === selectedModule;
    const matchesSearch =
      strat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      strat.examinerSecret.toLowerCase().includes(searchQuery.toLowerCase()) ||
      strat.commonTrap.toLowerCase().includes(searchQuery.toLowerCase()) ||
      strat.solution99.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesModule && matchesSearch;
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 shadow-xs space-y-6 transition-colors">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
            <span>Examiner Playbook</span>
            <span aria-hidden="true">·</span>
            <span>Tactics based on official advice</span>
            <span aria-hidden="true">·</span>
            <span>Band 7.5 to 9.0 Standard</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-slate-900 dark:text-white tracking-tight">
            IELTS Insider Expert Strategies & Trap Elimination
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Practical techniques for the mistakes that most often hold students at Band 5.5 to 6.5. Written by contributors, not by official examiners; suggest improvements on GitHub.
          </p>
        </div>

        {/* Confidence Badge */}
        <div className="flex items-center gap-2 bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0">
          <span>🎯</span>
          <span>High-yield focus</span>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Module Filter buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {(['All', 'Writing', 'Reading', 'Listening', 'Speaking'] as const).map(mod => (
            <button
              key={mod}
              type="button"
              onClick={() => setSelectedModule(mod)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                selectedModule === mod
                  ? 'bg-teal-700 dark:bg-teal-600 text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {mod === 'All' ? 'All Modules' : mod}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Search traps, formulas, tactics..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Strategy Cards List */}
      <div className="space-y-4">
        {filteredStrategies.map(strat => {
          const isExpanded = expandedId === strat.id;
          return (
            <div
              key={strat.id}
              className={`border rounded-xl transition-all shadow-2xs ${
                isExpanded
                  ? 'border-indigo-300 dark:border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* Card Header toggle */}
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? '' : strat.id)}
                className="w-full p-5 text-left flex items-start justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-2xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {strat.module}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      {strat.bandImpact}
                    </span>
                  </div>
                  <h3 className="text-base font-bold font-serif text-slate-900 dark:text-white">
                    {strat.title}
                  </h3>
                </div>

                <span className="text-slate-500 dark:text-slate-400 font-mono text-sm shrink-0 mt-1">
                  {isExpanded ? '▲' : '▼'}
                </span>
              </button>

              {/* Card Body (Accordion Content) */}
              {isExpanded && (
                <div className="px-5 pb-6 pt-1 space-y-4 text-xs border-t border-slate-100 dark:border-slate-800">
                  {/* Examiner Secret */}
                  <div className="p-3.5 bg-indigo-50/80 dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700/70 rounded-lg text-slate-900 dark:text-slate-100 leading-relaxed shadow-2xs">
                    <strong className="block text-indigo-900 dark:text-indigo-300 font-bold mb-0.5">Examiner Secret:</strong>
                    {strat.examinerSecret}
                  </div>

                  {/* Common Trap vs 99% Solution Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-rose-50/80 dark:bg-slate-800 border border-rose-200 dark:border-rose-900/60 rounded-lg text-slate-900 dark:text-slate-100 leading-relaxed shadow-2xs">
                      <strong className="block text-rose-900 dark:text-rose-300 font-bold mb-1 flex items-center gap-1">
                        <span>❌</span> The trap (a very common mistake):
                      </strong>
                      <span className="text-slate-800 dark:text-slate-200">{strat.commonTrap}</span>
                    </div>

                    <div className="p-3.5 bg-emerald-50/80 dark:bg-slate-800 border border-emerald-200 dark:border-emerald-900/60 rounded-lg text-slate-900 dark:text-slate-100 leading-relaxed shadow-2xs">
                      <strong className="block text-emerald-900 dark:text-emerald-300 font-bold mb-1 flex items-center gap-1">
                        <span>✓</span> The fix (what band 7+ answers do):
                      </strong>
                      <div className="whitespace-pre-line text-slate-800 dark:text-slate-200">{strat.solution99}</div>
                    </div>
                  </div>

                  {/* Concrete Before vs After Transformation */}
                  <div className="p-4 bg-teal-50 dark:bg-teal-950 text-slate-800 dark:text-slate-100 rounded-xl space-y-3 border border-teal-200 dark:border-teal-800">
                    <div className="font-bold text-slate-900 dark:text-white text-2xs font-mono">
                      Concrete Examiner Before & After Case Study:
                    </div>

                    <div className="space-y-2">
                      <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-rose-200 dark:border-rose-900">
                        <span className="text-rose-700 dark:text-rose-300 font-mono font-bold block mb-0.5">
                          Band 5.5 / 6.0 Attempt (Weak / Penalized):
                        </span>
                        <p className="text-slate-700 dark:text-slate-200 font-mono text-2xs leading-relaxed">
                          "{strat.concreteExample.poor}"
                        </p>
                      </div>

                      <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-emerald-200 dark:border-emerald-900">
                        <span className="text-emerald-700 dark:text-emerald-300 font-mono font-bold block mb-0.5">
                          Band 8.0+ Benchmark (Examiner-Approved):
                        </span>
                        <p className="text-emerald-200 font-mono text-2xs leading-relaxed">
                          "{strat.concreteExample.band8}"
                        </p>
                      </div>
                    </div>

                    <div className="text-2xs text-slate-500 dark:text-slate-400 pt-1 border-t border-teal-200 dark:border-teal-800">
                      <strong className="text-slate-700 dark:text-slate-200">Why this works:</strong> {strat.concreteExample.explanation}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredStrategies.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 rounded-xl">
            No strategies match your search criteria. Try a different keyword or reset module filters.
          </div>
        )}
      </div>
    </div>
  );
};
