'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import { FiGitPullRequest, FiFileText, FiAlertTriangle, FiAlertCircle, FiInfo, FiFile, FiChevronDown, FiChevronUp, FiCheckCircle, FiXCircle, FiClock, FiTrendingUp, FiTrendingDown, FiMinus, FiLoader, FiSend, FiBarChart2, FiShield, FiCode, FiCheckSquare, FiList, FiActivity, FiSettings, FiCopy, FiExternalLink, FiRefreshCw, FiSearch, FiGitBranch } from 'react-icons/fi'
import { VscCode, VscBug, VscFeedback, VscReport, VscGitPullRequest, VscCircleFilled } from 'react-icons/vsc'
import { GoCodeReview, GoRepo, GoGitPullRequest, GoShieldCheck, GoGraph, GoChecklist, GoAlert, GoCheckCircle, GoXCircle, GoX, GoCheck, GoDash } from 'react-icons/go'
import { HiOutlineDocumentReport, HiOutlineClipboardCheck } from 'react-icons/hi'

// ============================================================
// CONSTANTS
// ============================================================

const CODE_REVIEW_MANAGER_ID = '699961ab0fc64800c899bac1'
const INTEGRATION_REPORT_AGENT_ID = '6999618ca4f57aa46126cc0f'

const AGENTS_INFO = [
  { id: CODE_REVIEW_MANAGER_ID, name: 'Code Review Manager', desc: 'Orchestrates PR review workflow' },
  { id: INTEGRATION_REPORT_AGENT_ID, name: 'Integration Report Agent', desc: 'Generates deployment readiness reports' },
]

// ============================================================
// SAMPLE DATA
// ============================================================

const SAMPLE_REVIEW_DATA = {
  review_id: 'CR-20260221-A7B3',
  repository: 'acme-corp/payments-service',
  pr_number: '142',
  review_status: 'completed',
  code_quality: {
    style_violations: [
      { file: 'src/handlers/payment.ts', line: 34, rule: 'naming-convention', severity: 'warning', message: "Variable 'x' is not descriptive", suggestion: "Rename to 'transactionAmount'" },
      { file: 'src/utils/validator.ts', line: 78, rule: 'max-line-length', severity: 'info', message: 'Line exceeds 120 characters', suggestion: 'Break into multiple lines for readability' },
      { file: 'src/models/user.ts', line: 15, rule: 'no-any', severity: 'warning', message: "Type 'any' used for user preferences", suggestion: "Define a UserPreferences interface" },
      { file: 'src/api/routes.ts', line: 92, rule: 'unused-imports', severity: 'info', message: "Import 'Logger' is declared but never used", suggestion: 'Remove unused import' },
    ],
    complexity_score: 6.4,
    maintainability_rating: 'Good',
    best_practices_summary: 'Code follows most established patterns. Minor naming convention issues and a few instances of overly broad types. Recommend adding explicit return types to exported functions and reducing cyclomatic complexity in the payment handler.',
    overall_quality_grade: 'B',
  },
  bug_detection: {
    bugs: [
      { file: 'src/handlers/payment.ts', line: 87, type: 'null-reference', severity: 'high', description: 'Potential null reference when accessing user.paymentMethod without null check', fix_suggestion: "Add optional chaining: user?.paymentMethod or a null guard before access" },
      { file: 'src/utils/currency.ts', line: 42, type: 'precision-error', severity: 'medium', description: 'Floating point arithmetic used for currency calculation may cause rounding errors', fix_suggestion: 'Use integer arithmetic (cents) or a decimal library like decimal.js' },
    ],
    vulnerabilities: [
      { file: 'src/api/query.ts', line: 23, type: 'sql-injection', severity: 'critical', description: 'User input directly interpolated into SQL query string without sanitization', remediation: 'Use parameterized queries or an ORM instead of string interpolation' },
      { file: 'src/middleware/auth.ts', line: 55, type: 'weak-auth', severity: 'high', description: 'JWT secret loaded from environment without validation, defaults to hardcoded fallback', remediation: 'Remove hardcoded fallback, fail startup if JWT_SECRET env var is missing' },
    ],
    edge_cases: [
      { file: 'src/utils/parser.ts', description: 'Empty input string not handled in parseAmount function', impact: 'Function throws unhandled exception on empty input' },
      { file: 'src/handlers/refund.ts', description: 'Negative refund amounts not validated', impact: 'Could allow creating "negative refunds" (charges) through refund endpoint' },
    ],
    risk_level: 'High',
    total_issues: 6,
  },
  feedback_synthesis: {
    summary: 'This PR introduces a new payment processing flow with moderate risk. A critical SQL injection vulnerability was found in the query handler, along with a high-severity null reference bug and weak authentication fallback. Code quality is generally good (Grade B) but needs attention on security-critical paths. **Recommend requesting changes** before merge to address the critical and high-severity issues.',
    priority_issues: [
      { rank: 1, category: 'security', severity: 'critical', title: 'SQL Injection in query handler', description: 'User input directly interpolated into SQL query string, allowing arbitrary SQL execution', file: 'src/api/query.ts', line: 23, suggested_fix: 'Replace string interpolation with parameterized queries using prepared statements' },
      { rank: 2, category: 'security', severity: 'high', title: 'Hardcoded JWT secret fallback', description: 'Auth middleware uses a hardcoded fallback when JWT_SECRET env var is missing', file: 'src/middleware/auth.ts', line: 55, suggested_fix: 'Remove fallback, throw startup error if JWT_SECRET is undefined' },
      { rank: 3, category: 'bug', severity: 'high', title: 'Null reference on payment method', description: 'user.paymentMethod accessed without null check in payment handler', file: 'src/handlers/payment.ts', line: 87, suggested_fix: 'Add null guard: if (!user?.paymentMethod) return errorResponse(400, "No payment method")' },
      { rank: 4, category: 'bug', severity: 'medium', title: 'Currency floating point precision', description: 'Using floating point for currency math causes rounding errors on large amounts', file: 'src/utils/currency.ts', line: 42, suggested_fix: 'Convert to integer arithmetic in cents or use decimal.js library' },
    ],
    approval_recommendation: 'Request Changes',
    action_items: [
      'Fix SQL injection vulnerability in src/api/query.ts:23 using parameterized queries',
      'Remove hardcoded JWT secret fallback in src/middleware/auth.ts:55',
      'Add null check for user.paymentMethod in src/handlers/payment.ts:87',
      'Switch to integer arithmetic for currency in src/utils/currency.ts:42',
      'Handle empty input in src/utils/parser.ts parseAmount function',
      'Validate refund amounts are positive in src/handlers/refund.ts',
    ],
    stats: {
      critical_count: 1,
      warning_count: 3,
      info_count: 2,
      total_files_affected: 7,
    },
  },
}

const SAMPLE_REPORT_DATA = {
  report_title: 'Integration & Deployment Readiness Report - Q1 2026',
  generated_at: '2026-02-21T12:00:00Z',
  period: '2026-01-01 to 2026-02-21',
  total_reviews: 47,
  deployment_readiness: 'Conditional',
  bug_trends: [
    { category: 'security', count: 5, trend: 'decreasing' },
    { category: 'logic', count: 12, trend: 'stable' },
    { category: 'style', count: 34, trend: 'decreasing' },
    { category: 'performance', count: 8, trend: 'increasing' },
  ],
  quality_metrics: {
    avg_complexity_score: 5.2,
    avg_quality_grade: 'B',
    most_common_issues: ['naming-convention', 'missing-null-check', 'unused-imports', 'max-line-length'],
    improvement_areas: ['Error handling', 'Test coverage', 'API documentation', 'Input validation'],
  },
  review_efficiency: {
    avg_review_time: '12 minutes',
    issues_caught_per_review: 3.4,
    false_positive_rate: '8%',
  },
  recommendations: [
    'Implement automated linting in CI pipeline to reduce style violations by 60%',
    'Add mandatory null-check patterns to code review standards',
    'Increase unit test coverage from 65% to 80% target',
    'Create shared input validation utilities to reduce repeated patterns',
    'Set up security scanning for SQL injection and XSS vulnerabilities',
  ],
}

// ============================================================
// TYPES
// ============================================================

interface StyleViolation {
  file: string
  line: number
  rule: string
  severity: string
  message: string
  suggestion: string
}

interface Bug {
  file: string
  line: number
  type: string
  severity: string
  description: string
  fix_suggestion: string
}

interface Vulnerability {
  file: string
  line: number
  type: string
  severity: string
  description: string
  remediation: string
}

interface EdgeCase {
  file: string
  description: string
  impact: string
}

interface PriorityIssue {
  rank: number
  category: string
  severity: string
  title: string
  description: string
  file: string
  line: number
  suggested_fix: string
}

interface ReviewStats {
  critical_count: number
  warning_count: number
  info_count: number
  total_files_affected: number
}

interface CodeQuality {
  style_violations: StyleViolation[]
  complexity_score: number
  maintainability_rating: string
  best_practices_summary: string
  overall_quality_grade: string
}

interface BugDetection {
  bugs: Bug[]
  vulnerabilities: Vulnerability[]
  edge_cases: EdgeCase[]
  risk_level: string
  total_issues: number
}

interface FeedbackSynthesis {
  summary: string
  priority_issues: PriorityIssue[]
  approval_recommendation: string
  action_items: string[]
  stats: ReviewStats
}

interface ReviewData {
  review_id: string
  repository: string
  pr_number: string
  review_status: string
  code_quality: CodeQuality
  bug_detection: BugDetection
  feedback_synthesis: FeedbackSynthesis
}

interface BugTrend {
  category: string
  count: number
  trend: string
}

interface QualityMetrics {
  avg_complexity_score: number
  avg_quality_grade: string
  most_common_issues: string[]
  improvement_areas: string[]
}

interface ReviewEfficiency {
  avg_review_time: string
  issues_caught_per_review: number
  false_positive_rate: string
}

interface ReportData {
  report_title: string
  generated_at: string
  period: string
  total_reviews: number
  deployment_readiness: string
  bug_trends: BugTrend[]
  quality_metrics: QualityMetrics
  review_efficiency: ReviewEfficiency
  recommendations: string[]
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function getSeverityColor(severity: string): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return 'bg-red-500/20 text-red-400 border-red-500/30'
  if (s === 'high') return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  if (s === 'medium' || s === 'warning') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  if (s === 'low' || s === 'info') return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
}

function getSeverityDotColor(severity: string): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return 'text-red-500'
  if (s === 'high') return 'text-orange-500'
  if (s === 'medium' || s === 'warning') return 'text-yellow-500'
  return 'text-blue-500'
}

function getGradeColor(grade: string): string {
  const g = (grade ?? '').toUpperCase()
  if (g === 'A' || g === 'A+') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
  if (g === 'B' || g === 'B+') return 'bg-blue-500/20 text-blue-400 border-blue-500/40'
  if (g === 'C' || g === 'C+') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
  if (g === 'D') return 'bg-orange-500/20 text-orange-400 border-orange-500/40'
  return 'bg-red-500/20 text-red-400 border-red-500/40'
}

function getApprovalColor(rec: string): string {
  const r = (rec ?? '').toLowerCase()
  if (r.includes('approve') && !r.includes('request')) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
  if (r.includes('request') || r.includes('change')) return 'bg-orange-500/20 text-orange-400 border-orange-500/40'
  if (r.includes('reject')) return 'bg-red-500/20 text-red-400 border-red-500/40'
  return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
}

function getDeploymentColor(status: string): string {
  const s = (status ?? '').toLowerCase()
  if (s === 'ready' || s.includes('ready') && !s.includes('not') && !s.includes('conditional')) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
  if (s === 'conditional' || s.includes('conditional')) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
  return 'bg-red-500/20 text-red-400 border-red-500/40'
}

function getRiskColor(risk: string): string {
  const r = (risk ?? '').toLowerCase()
  if (r === 'low') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
  if (r === 'medium') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
  if (r === 'high') return 'bg-orange-500/20 text-orange-400 border-orange-500/40'
  if (r === 'critical') return 'bg-red-500/20 text-red-400 border-red-500/40'
  return 'bg-slate-500/20 text-slate-400 border-slate-500/40'
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-slate-200">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-slate-200">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-slate-100">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-slate-300">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-slate-300">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-slate-300">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-slate-100">{part}</strong> : part)
}

// ============================================================
// LOADING STEPS COMPONENT
// ============================================================

function AnalysisProgress({ currentStep }: { currentStep: number }) {
  const steps = [
    { label: 'Fetching PR data...', icon: FiGitPullRequest },
    { label: 'Analyzing code quality...', icon: FiCode },
    { label: 'Detecting bugs & vulnerabilities...', icon: VscBug },
    { label: 'Synthesizing feedback...', icon: VscFeedback },
  ]

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-6 mt-6">
      <div className="flex items-center gap-3 mb-5">
        <FiLoader className="w-5 h-5 text-blue-400 animate-spin" />
        <span className="text-sm font-medium text-slate-200">Analysis in progress...</span>
      </div>
      <div className="space-y-3">
        {steps.map((step, idx) => {
          const Icon = step.icon
          const isActive = idx === currentStep
          const isDone = idx < currentStep
          return (
            <div key={idx} className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-300 ${isActive ? 'bg-blue-500/10 border border-blue-500/30' : isDone ? 'opacity-60' : 'opacity-30'}`}>
              {isDone ? (
                <FiCheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : isActive ? (
                <FiLoader className="w-4 h-4 text-blue-400 animate-spin shrink-0" />
              ) : (
                <VscCircleFilled className="w-4 h-4 text-slate-600 shrink-0" />
              )}
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : isDone ? 'text-emerald-400' : 'text-slate-600'}`} />
              <span className={`text-sm ${isActive ? 'text-blue-300 font-medium' : isDone ? 'text-slate-400' : 'text-slate-600'}`}>{step.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================
// SEVERITY BADGE
// ============================================================

function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getSeverityColor(severity)}`}>
      <VscCircleFilled className={`w-2 h-2 ${getSeverityDotColor(severity)}`} />
      {(severity ?? 'unknown').charAt(0).toUpperCase() + (severity ?? 'unknown').slice(1)}
    </span>
  )
}

// ============================================================
// STATS BAR
// ============================================================

function StatsBar({ stats }: { stats: ReviewStats | undefined }) {
  const s = stats ?? { critical_count: 0, warning_count: 0, info_count: 0, total_files_affected: 0 }
  const items = [
    { label: 'Critical', value: s.critical_count ?? 0, color: 'text-red-400', bg: 'bg-red-500/10', icon: FiAlertCircle },
    { label: 'Warnings', value: s.warning_count ?? 0, color: 'text-orange-400', bg: 'bg-orange-500/10', icon: FiAlertTriangle },
    { label: 'Info', value: s.info_count ?? 0, color: 'text-blue-400', bg: 'bg-blue-500/10', icon: FiInfo },
    { label: 'Files', value: s.total_files_affected ?? 0, color: 'text-slate-300', bg: 'bg-slate-500/10', icon: FiFile },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <div key={item.label} className={`flex items-center gap-3 px-4 py-3 rounded-lg ${item.bg} border border-slate-700/40`}>
            <Icon className={`w-5 h-5 ${item.color} shrink-0`} />
            <div>
              <div className={`text-xl font-bold ${item.color}`}>{item.value}</div>
              <div className="text-xs text-slate-500">{item.label}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ============================================================
// OVERVIEW TAB
// ============================================================

function OverviewTab({ data }: { data: ReviewData }) {
  const quality = data?.code_quality
  const synthesis = data?.feedback_synthesis
  const bugs = data?.bug_detection

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <VscFeedback className="w-4 h-4 text-blue-400" />
          Review Summary
        </h3>
        <div className="text-slate-300 leading-relaxed">
          {renderMarkdown(synthesis?.summary ?? '')}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Quality Grade */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 text-center">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Quality Grade</div>
          <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl text-2xl font-bold border ${getGradeColor(quality?.overall_quality_grade ?? '')}`}>
            {quality?.overall_quality_grade ?? '?'}
          </div>
        </div>

        {/* Complexity Score */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 text-center">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Complexity</div>
          <div className="text-2xl font-bold text-slate-100">{quality?.complexity_score ?? '--'}<span className="text-sm text-slate-500">/10</span></div>
          <div className="mt-2 w-full bg-slate-700 rounded-full h-2">
            <div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: `${Math.min(((quality?.complexity_score ?? 0) / 10) * 100, 100)}%` }} />
          </div>
        </div>

        {/* Maintainability */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 text-center">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Maintainability</div>
          <div className="text-lg font-semibold text-slate-100 mt-2">{quality?.maintainability_rating ?? '--'}</div>
        </div>

        {/* Risk Level */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 text-center">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Risk Level</div>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(bugs?.risk_level ?? '')}`}>
            {bugs?.risk_level ?? '--'}
          </span>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// CODE QUALITY TAB
// ============================================================

function CodeQualityTab({ data }: { data: CodeQuality | undefined }) {
  if (!data) return <div className="text-slate-500 text-center py-8">No code quality data available.</div>

  const violations = Array.isArray(data.style_violations) ? data.style_violations : []

  return (
    <div className="space-y-6">
      {/* Grade + Maintainability Header */}
      <div className="flex flex-wrap items-center gap-4">
        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${getGradeColor(data.overall_quality_grade ?? '')}`}>
          <span className="text-sm">Grade:</span>
          <span className="text-lg font-bold">{data.overall_quality_grade ?? '?'}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-300">
          <span className="text-sm">Maintainability:</span>
          <span className="font-semibold">{data.maintainability_rating ?? '--'}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-300">
          <span className="text-sm">Complexity:</span>
          <span className="font-semibold">{data.complexity_score ?? '--'}/10</span>
        </div>
      </div>

      {/* Style Violations Table */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-700/50 flex items-center gap-2">
          <FiAlertTriangle className="w-4 h-4 text-yellow-400" />
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Style Violations ({violations.length})</h3>
        </div>
        {violations.length === 0 ? (
          <div className="px-5 py-8 text-center text-slate-500">No style violations found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3 text-left">File</th>
                  <th className="px-4 py-3 text-left">Line</th>
                  <th className="px-4 py-3 text-left">Rule</th>
                  <th className="px-4 py-3 text-left">Severity</th>
                  <th className="px-4 py-3 text-left">Message</th>
                  <th className="px-4 py-3 text-left">Suggestion</th>
                </tr>
              </thead>
              <tbody>
                {violations.map((v, idx) => (
                  <tr key={idx} className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-3 text-blue-400 font-mono text-xs">{v.file ?? '--'}</td>
                    <td className="px-4 py-3 text-slate-400 font-mono">{v.line ?? '--'}</td>
                    <td className="px-4 py-3"><span className="bg-slate-700/50 px-2 py-0.5 rounded text-xs text-slate-300">{v.rule ?? '--'}</span></td>
                    <td className="px-4 py-3"><SeverityBadge severity={v.severity ?? 'info'} /></td>
                    <td className="px-4 py-3 text-slate-300 max-w-xs">{v.message ?? '--'}</td>
                    <td className="px-4 py-3 text-slate-400 text-xs max-w-xs">{v.suggestion ?? '--'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Best Practices */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <GoChecklist className="w-4 h-4 text-emerald-400" />
          Best Practices Summary
        </h3>
        <div className="text-slate-300 leading-relaxed">
          {renderMarkdown(data.best_practices_summary ?? '')}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// BUGS & VULNERABILITIES TAB
// ============================================================

function BugsTab({ data }: { data: BugDetection | undefined }) {
  const [expandedBug, setExpandedBug] = useState<number | null>(null)
  const [expandedVuln, setExpandedVuln] = useState<number | null>(null)

  if (!data) return <div className="text-slate-500 text-center py-8">No bug detection data available.</div>

  const bugs = Array.isArray(data.bugs) ? data.bugs : []
  const vulns = Array.isArray(data.vulnerabilities) ? data.vulnerabilities : []
  const edges = Array.isArray(data.edge_cases) ? data.edge_cases : []

  return (
    <div className="space-y-6">
      {/* Risk Header */}
      <div className="flex flex-wrap items-center gap-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(data.risk_level ?? '')}`}>
          Risk: {data.risk_level ?? '--'}
        </span>
        <span className="text-sm text-slate-400">Total Issues: <span className="text-slate-200 font-semibold">{data.total_issues ?? 0}</span></span>
      </div>

      {/* Bugs */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <VscBug className="w-4 h-4 text-orange-400" />
          Bugs ({bugs.length})
        </h3>
        {bugs.length === 0 ? (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-5 py-6 text-center text-slate-500">No bugs found.</div>
        ) : (
          <div className="space-y-3">
            {bugs.map((bug, idx) => (
              <div key={idx} className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
                <button onClick={() => setExpandedBug(expandedBug === idx ? null : idx)} className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-700/20 transition-colors text-left">
                  <div className="flex items-center gap-3 min-w-0">
                    <SeverityBadge severity={bug.severity ?? 'medium'} />
                    <span className="text-sm text-slate-200 font-medium truncate">{bug.description ?? 'No description'}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-3">
                    <span className="text-xs text-slate-500 font-mono">{bug.file ?? ''}:{bug.line ?? ''}</span>
                    {expandedBug === idx ? <FiChevronUp className="w-4 h-4 text-slate-400" /> : <FiChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>
                {expandedBug === idx && (
                  <div className="px-5 pb-4 border-t border-slate-700/30 pt-3 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="bg-slate-700/50 px-2 py-0.5 rounded">{bug.type ?? '--'}</span>
                      <span className="font-mono">{bug.file ?? ''}:{bug.line ?? ''}</span>
                    </div>
                    <p className="text-sm text-slate-300">{bug.description ?? ''}</p>
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-400 mb-1 font-semibold">
                        <FiCheckCircle className="w-3 h-3" />
                        Fix Suggestion
                      </div>
                      <p className="text-sm text-slate-300">{bug.fix_suggestion ?? 'No suggestion available.'}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Vulnerabilities */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <FiShield className="w-4 h-4 text-red-400" />
          Vulnerabilities ({vulns.length})
        </h3>
        {vulns.length === 0 ? (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-5 py-6 text-center text-slate-500">No vulnerabilities found.</div>
        ) : (
          <div className="space-y-3">
            {vulns.map((vuln, idx) => (
              <div key={idx} className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
                <button onClick={() => setExpandedVuln(expandedVuln === idx ? null : idx)} className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-700/20 transition-colors text-left">
                  <div className="flex items-center gap-3 min-w-0">
                    <SeverityBadge severity={vuln.severity ?? 'high'} />
                    <span className="text-sm text-slate-200 font-medium truncate">{vuln.description ?? 'No description'}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-3">
                    <span className="text-xs text-slate-500 font-mono">{vuln.file ?? ''}:{vuln.line ?? ''}</span>
                    {expandedVuln === idx ? <FiChevronUp className="w-4 h-4 text-slate-400" /> : <FiChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>
                {expandedVuln === idx && (
                  <div className="px-5 pb-4 border-t border-slate-700/30 pt-3 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="bg-red-500/10 text-red-400 px-2 py-0.5 rounded border border-red-500/20">{vuln.type ?? '--'}</span>
                      <span className="font-mono">{vuln.file ?? ''}:{vuln.line ?? ''}</span>
                    </div>
                    <p className="text-sm text-slate-300">{vuln.description ?? ''}</p>
                    <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-xs text-blue-400 mb-1 font-semibold">
                        <GoShieldCheck className="w-3 h-3" />
                        Remediation
                      </div>
                      <p className="text-sm text-slate-300">{vuln.remediation ?? 'No remediation steps available.'}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edge Cases */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <GoAlert className="w-4 h-4 text-yellow-400" />
          Edge Cases ({edges.length})
        </h3>
        {edges.length === 0 ? (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-5 py-6 text-center text-slate-500">No edge cases identified.</div>
        ) : (
          <div className="space-y-3">
            {edges.map((ec, idx) => (
              <div key={idx} className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-5 py-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2 font-mono">
                  <FiFile className="w-3 h-3" />
                  {ec.file ?? '--'}
                </div>
                <p className="text-sm text-slate-300 mb-1">{ec.description ?? ''}</p>
                <p className="text-xs text-yellow-400/80">
                  <span className="font-semibold">Impact:</span> {ec.impact ?? 'Unknown'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// PRIORITY ISSUES TAB
// ============================================================

function PriorityIssuesTab({ issues }: { issues: PriorityIssue[] }) {
  const [expandedIssue, setExpandedIssue] = useState<number | null>(null)
  const items = Array.isArray(issues) ? issues : []

  if (items.length === 0) return <div className="text-slate-500 text-center py-8">No priority issues found.</div>

  return (
    <div className="space-y-3">
      {items.map((issue, idx) => (
        <div key={idx} className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
          <button onClick={() => setExpandedIssue(expandedIssue === idx ? null : idx)} className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-700/20 transition-colors text-left">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-slate-700/50 text-xs font-bold text-slate-300 shrink-0">#{issue.rank ?? idx + 1}</span>
              <SeverityBadge severity={issue.severity ?? 'medium'} />
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${issue.category === 'security' ? 'bg-red-500/10 text-red-400 border-red-500/20' : issue.category === 'bug' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                {issue.category ?? '--'}
              </span>
              <span className="text-sm text-slate-200 font-medium truncate">{issue.title ?? 'Untitled Issue'}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-3">
              <span className="text-xs text-slate-500 font-mono hidden sm:inline">{issue.file ?? ''}:{issue.line ?? ''}</span>
              {expandedIssue === idx ? <FiChevronUp className="w-4 h-4 text-slate-400" /> : <FiChevronDown className="w-4 h-4 text-slate-400" />}
            </div>
          </button>
          {expandedIssue === idx && (
            <div className="px-5 pb-4 border-t border-slate-700/30 pt-3 space-y-3">
              <div className="text-xs text-slate-500 font-mono flex items-center gap-1">
                <FiFile className="w-3 h-3" />
                {issue.file ?? ''}:{issue.line ?? ''}
              </div>
              <p className="text-sm text-slate-300">{issue.description ?? ''}</p>
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 mb-1 font-semibold">
                  <FiCheckCircle className="w-3 h-3" />
                  Suggested Fix
                </div>
                <p className="text-sm text-slate-300">{issue.suggested_fix ?? 'No fix suggestion available.'}</p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ============================================================
// ACTION ITEMS TAB
// ============================================================

function ActionItemsTab({ items }: { items: string[] }) {
  const list = Array.isArray(items) ? items : []

  if (list.length === 0) return <div className="text-slate-500 text-center py-8">No action items.</div>

  return (
    <div className="space-y-2">
      {list.map((item, idx) => (
        <div key={idx} className="flex items-start gap-3 bg-slate-800/50 border border-slate-700/50 rounded-xl px-5 py-3 hover:bg-slate-700/20 transition-colors">
          <FiCheckSquare className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
          <span className="text-sm text-slate-300">{item ?? ''}</span>
        </div>
      ))}
    </div>
  )
}

// ============================================================
// TREND ICON
// ============================================================

function TrendIcon({ trend }: { trend: string }) {
  const t = (trend ?? '').toLowerCase()
  if (t === 'increasing' || t === 'up') return <FiTrendingUp className="w-4 h-4 text-red-400" />
  if (t === 'decreasing' || t === 'down') return <FiTrendingDown className="w-4 h-4 text-emerald-400" />
  return <FiMinus className="w-4 h-4 text-yellow-400" />
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-500 transition-colors">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function Page() {
  // Navigation
  const [activeView, setActiveView] = useState<'dashboard' | 'reports'>('dashboard')
  const [sampleMode, setSampleMode] = useState(false)

  // Dashboard state
  const [repoUrl, setRepoUrl] = useState('')
  const [prNumber, setPrNumber] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewData, setReviewData] = useState<ReviewData | null>(null)
  const [reviewError, setReviewError] = useState('')
  const [reviewSuccess, setReviewSuccess] = useState('')
  const [analysisStep, setAnalysisStep] = useState(0)
  const [activeTab, setActiveTab] = useState('overview')
  const [postingToGithub, setPostingToGithub] = useState(false)
  const [postSuccess, setPostSuccess] = useState('')
  const [postError, setPostError] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Reports state
  const [reportContext, setReportContext] = useState('')
  const [reportLoading, setReportLoading] = useState(false)
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [reportError, setReportError] = useState('')
  const [reportSuccess, setReportSuccess] = useState('')

  // Step animation for loading
  const stepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Sample data toggle effect
  useEffect(() => {
    if (sampleMode) {
      if (activeView === 'dashboard' && !reviewLoading) {
        setRepoUrl('https://github.com/acme-corp/payments-service')
        setPrNumber('142')
        setReviewData(SAMPLE_REVIEW_DATA as ReviewData)
        setReviewError('')
        setReviewSuccess('Sample review data loaded.')
      }
      if (activeView === 'reports' && !reportLoading) {
        setReportData(SAMPLE_REPORT_DATA as ReportData)
        setReportError('')
        setReportSuccess('Sample report data loaded.')
      }
    } else {
      if (!reviewLoading) {
        setReviewData(null)
        setReviewSuccess('')
        setReviewError('')
      }
      if (!reportLoading) {
        setReportData(null)
        setReportSuccess('')
        setReportError('')
      }
    }
  }, [sampleMode, activeView, reviewLoading, reportLoading])

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
    }
  }, [])

  const handleAnalyzePR = useCallback(async () => {
    if (!repoUrl.trim() || !prNumber.trim()) {
      setReviewError('Please enter both a repository URL and PR number.')
      return
    }
    setReviewLoading(true)
    setReviewError('')
    setReviewSuccess('')
    setReviewData(null)
    setAnalysisStep(0)
    setActiveTab('overview')
    setPostSuccess('')
    setPostError('')

    // Animate through steps
    let step = 0
    stepIntervalRef.current = setInterval(() => {
      step++
      if (step < 4) setAnalysisStep(step)
    }, 3000)

    setActiveAgentId(CODE_REVIEW_MANAGER_ID)
    try {
      const message = `Analyze the pull request #${prNumber.trim()} in repository ${repoUrl.trim()}. Review the code changes for quality, bugs, and provide actionable feedback.`
      const result: AIAgentResponse = await callAIAgent(message, CODE_REVIEW_MANAGER_ID)

      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      setAnalysisStep(4)

      if (result.success && result.response?.result) {
        const data = result.response.result as unknown as ReviewData
        setReviewData(data)
        setReviewSuccess('PR analysis completed successfully.')
      } else {
        setReviewError(result.error ?? result.response?.message ?? 'Failed to analyze PR. Please try again.')
      }
    } catch (err) {
      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      setReviewError('An unexpected error occurred. Please try again.')
    } finally {
      setReviewLoading(false)
      setActiveAgentId(null)
    }
  }, [repoUrl, prNumber])

  const handlePostToGithub = useCallback(async () => {
    if (!reviewData) return
    setPostingToGithub(true)
    setPostError('')
    setPostSuccess('')
    setActiveAgentId(CODE_REVIEW_MANAGER_ID)
    try {
      const summary = reviewData?.feedback_synthesis?.summary ?? 'Review completed.'
      const message = `Post the review summary as a comment on PR #${reviewData.pr_number ?? prNumber} in repository ${reviewData.repository ?? repoUrl}. The review found: ${summary}`
      const result: AIAgentResponse = await callAIAgent(message, CODE_REVIEW_MANAGER_ID)
      if (result.success) {
        setPostSuccess('Review posted to GitHub successfully.')
      } else {
        setPostError(result.error ?? 'Failed to post review to GitHub.')
      }
    } catch {
      setPostError('An unexpected error occurred while posting to GitHub.')
    } finally {
      setPostingToGithub(false)
      setActiveAgentId(null)
    }
  }, [reviewData, prNumber, repoUrl])

  const handleGenerateReport = useCallback(async () => {
    setReportLoading(true)
    setReportError('')
    setReportSuccess('')
    setReportData(null)
    setActiveAgentId(INTEGRATION_REPORT_AGENT_ID)
    try {
      const contextNote = reportContext.trim() ? ` Context: ${reportContext.trim()}` : ''
      const message = `Generate an integration and deployment readiness report.${contextNote}`
      const result: AIAgentResponse = await callAIAgent(message, INTEGRATION_REPORT_AGENT_ID)
      if (result.success && result.response?.result) {
        const data = result.response.result as unknown as ReportData
        setReportData(data)
        setReportSuccess('Report generated successfully.')
      } else {
        setReportError(result.error ?? result.response?.message ?? 'Failed to generate report. Please try again.')
      }
    } catch {
      setReportError('An unexpected error occurred. Please try again.')
    } finally {
      setReportLoading(false)
      setActiveAgentId(null)
    }
  }, [reportContext])

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FiBarChart2 },
    { id: 'quality', label: 'Code Quality', icon: FiCode },
    { id: 'bugs', label: 'Bugs & Vulnerabilities', icon: VscBug },
    { id: 'priority', label: 'Priority Issues', icon: FiAlertTriangle },
    { id: 'actions', label: 'Action Items', icon: FiCheckSquare },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-950 text-slate-200 flex">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 hidden lg:flex">
          <div className="px-5 py-5 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
                <VscCode className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-white leading-tight">AI Code Review</h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Agent Platform</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            <button onClick={() => setActiveView('dashboard')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${activeView === 'dashboard' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'}`}>
              <GoCodeReview className="w-4 h-4 shrink-0" />
              Review Dashboard
            </button>
            <button onClick={() => setActiveView('reports')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${activeView === 'reports' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'}`}>
              <HiOutlineDocumentReport className="w-4 h-4 shrink-0" />
              Reports
            </button>
          </nav>

          {/* Agent Status */}
          <div className="p-3 border-t border-slate-800">
            <div className="text-[10px] text-slate-600 uppercase tracking-widest px-3 mb-2">Agents</div>
            {AGENTS_INFO.map((agent) => (
              <div key={agent.id} className="flex items-center gap-2 px-3 py-1.5 text-xs">
                <VscCircleFilled className={`w-2 h-2 shrink-0 ${activeAgentId === agent.id ? 'text-emerald-400 animate-pulse' : 'text-slate-600'}`} />
                <span className={`truncate ${activeAgentId === agent.id ? 'text-emerald-400' : 'text-slate-500'}`}>{agent.name}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar */}
          <header className="h-14 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between px-4 lg:px-6 shrink-0 backdrop-blur-sm">
            {/* Mobile nav */}
            <div className="flex items-center gap-3 lg:hidden">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                <VscCode className="w-4 h-4 text-white" />
              </div>
              <div className="flex gap-1">
                <button onClick={() => setActiveView('dashboard')} className={`px-3 py-1 rounded text-xs font-medium transition-colors ${activeView === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                  Review
                </button>
                <button onClick={() => setActiveView('reports')} className={`px-3 py-1 rounded text-xs font-medium transition-colors ${activeView === 'reports' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                  Reports
                </button>
              </div>
            </div>

            <div className="hidden lg:block text-sm text-slate-400">
              {activeView === 'dashboard' ? 'Pull Request Review Dashboard' : 'Integration Reports'}
            </div>

            {/* Sample Data Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sample Data</span>
              <button onClick={() => setSampleMode(!sampleMode)} className={`relative w-10 h-5 rounded-full transition-colors ${sampleMode ? 'bg-blue-600' : 'bg-slate-700'}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${sampleMode ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6">
            {activeView === 'dashboard' ? (
              /* ============= REVIEW DASHBOARD ============= */
              <div className="max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <GoGitPullRequest className="w-6 h-6 text-blue-400" />
                    AI Code Review Agent
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Analyze pull requests for code quality, bugs, security vulnerabilities, and get actionable feedback.</p>
                </div>

                {/* Input Section */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                  <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,auto] gap-3 items-end">
                    <div>
                      <label className="text-xs text-slate-500 uppercase tracking-wider block mb-1.5">Repository URL</label>
                      <div className="relative">
                        <GoRepo className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input type="text" placeholder="https://github.com/owner/repo" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} disabled={reviewLoading} className="w-full bg-slate-800/80 border border-slate-700/60 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 disabled:opacity-50 transition-colors" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 uppercase tracking-wider block mb-1.5">PR Number</label>
                      <div className="relative">
                        <FiGitPullRequest className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input type="text" placeholder="e.g., 42" value={prNumber} onChange={(e) => setPrNumber(e.target.value)} disabled={reviewLoading} className="w-full bg-slate-800/80 border border-slate-700/60 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 disabled:opacity-50 transition-colors md:w-32" />
                      </div>
                    </div>
                    <button onClick={handleAnalyzePR} disabled={reviewLoading || !repoUrl.trim() || !prNumber.trim()} className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium rounded-lg transition-colors">
                      {reviewLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiSearch className="w-4 h-4" />}
                      {reviewLoading ? 'Analyzing...' : 'Analyze PR'}
                    </button>
                  </div>
                  {reviewError && (
                    <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
                      <FiXCircle className="w-4 h-4 shrink-0" />
                      {reviewError}
                    </div>
                  )}
                  {reviewSuccess && !reviewLoading && (
                    <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-sm text-emerald-400">
                      <FiCheckCircle className="w-4 h-4 shrink-0" />
                      {reviewSuccess}
                    </div>
                  )}
                </div>

                {/* Loading State */}
                {reviewLoading && <AnalysisProgress currentStep={analysisStep} />}

                {/* Results */}
                {reviewData && !reviewLoading && (
                  <div className="space-y-5">
                    {/* Review Header */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <span className="bg-slate-800 text-slate-400 text-xs font-mono px-2.5 py-1 rounded">{reviewData.review_id ?? '--'}</span>
                        <span className="flex items-center gap-1.5 text-sm text-slate-300">
                          <GoRepo className="w-3.5 h-3.5 text-slate-500" />
                          {reviewData.repository ?? '--'}
                        </span>
                        <span className="flex items-center gap-1.5 text-sm text-slate-300">
                          <FiGitPullRequest className="w-3.5 h-3.5 text-slate-500" />
                          #{reviewData.pr_number ?? '--'}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${(reviewData.review_status ?? '').toLowerCase() === 'completed' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'}`}>
                          {reviewData.review_status ?? 'unknown'}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getApprovalColor(reviewData.feedback_synthesis?.approval_recommendation ?? '')}`}>
                          {reviewData.feedback_synthesis?.approval_recommendation ?? '--'}
                        </span>
                      </div>

                      {/* Stats Bar */}
                      <StatsBar stats={reviewData.feedback_synthesis?.stats} />
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-800">
                      {tabs.map((tab) => {
                        const TabIcon = tab.icon
                        return (
                          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${activeTab === tab.id ? 'text-blue-400 border-blue-500 bg-blue-500/5' : 'text-slate-500 border-transparent hover:text-slate-300 hover:border-slate-600'}`}>
                            <TabIcon className="w-3.5 h-3.5" />
                            {tab.label}
                          </button>
                        )
                      })}
                    </div>

                    {/* Tab Content */}
                    <div>
                      {activeTab === 'overview' && <OverviewTab data={reviewData} />}
                      {activeTab === 'quality' && <CodeQualityTab data={reviewData.code_quality} />}
                      {activeTab === 'bugs' && <BugsTab data={reviewData.bug_detection} />}
                      {activeTab === 'priority' && <PriorityIssuesTab issues={reviewData.feedback_synthesis?.priority_issues ?? []} />}
                      {activeTab === 'actions' && <ActionItemsTab items={reviewData.feedback_synthesis?.action_items ?? []} />}
                    </div>

                    {/* Post to GitHub */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-200">Post Review to GitHub</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Add the review summary as a comment on the pull request.</p>
                        </div>
                        <button onClick={handlePostToGithub} disabled={postingToGithub} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition-colors">
                          {postingToGithub ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiSend className="w-4 h-4" />}
                          {postingToGithub ? 'Posting...' : 'Post to GitHub'}
                        </button>
                      </div>
                      {postSuccess && (
                        <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-sm text-emerald-400">
                          <FiCheckCircle className="w-4 h-4 shrink-0" />
                          {postSuccess}
                        </div>
                      )}
                      {postError && (
                        <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
                          <FiXCircle className="w-4 h-4 shrink-0" />
                          {postError}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {!reviewData && !reviewLoading && !reviewError && (
                  <div className="text-center py-16">
                    <GoGitPullRequest className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-400 mb-2">No review data yet</h3>
                    <p className="text-sm text-slate-600 max-w-sm mx-auto">Enter a GitHub repository URL and PR number above, then click "Analyze PR" to start a comprehensive code review.</p>
                  </div>
                )}
              </div>
            ) : (
              /* ============= REPORTS VIEW ============= */
              <div className="max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <HiOutlineDocumentReport className="w-6 h-6 text-blue-400" />
                    Integration Reports
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Generate deployment readiness reports with bug trends, quality metrics, and recommendations.</p>
                </div>

                {/* Input Section */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                  <label className="text-xs text-slate-500 uppercase tracking-wider block mb-1.5">Context / Notes (optional)</label>
                  <textarea placeholder="Describe the period, team, or specific aspects you want the report to cover..." value={reportContext} onChange={(e) => setReportContext(e.target.value)} disabled={reportLoading} rows={3} className="w-full bg-slate-800/80 border border-slate-700/60 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 disabled:opacity-50 resize-none transition-colors" />
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div>
                      {reportError && (
                        <div className="flex items-center gap-2 text-sm text-red-400">
                          <FiXCircle className="w-4 h-4 shrink-0" />
                          {reportError}
                        </div>
                      )}
                      {reportSuccess && !reportLoading && (
                        <div className="flex items-center gap-2 text-sm text-emerald-400">
                          <FiCheckCircle className="w-4 h-4 shrink-0" />
                          {reportSuccess}
                        </div>
                      )}
                    </div>
                    <button onClick={handleGenerateReport} disabled={reportLoading} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium rounded-lg transition-colors shrink-0">
                      {reportLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <VscReport className="w-4 h-4" />}
                      {reportLoading ? 'Generating...' : 'Generate Report'}
                    </button>
                  </div>
                </div>

                {/* Loading */}
                {reportLoading && (
                  <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-8 text-center">
                    <FiLoader className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-3" />
                    <p className="text-sm text-slate-400">Generating report... This may take a moment.</p>
                  </div>
                )}

                {/* Report Display */}
                {reportData && !reportLoading && (
                  <div className="space-y-5">
                    {/* Report Header */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                      <h3 className="text-lg font-bold text-white mb-3">{reportData.report_title ?? 'Untitled Report'}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="flex items-center gap-1.5 text-slate-400">
                          <FiClock className="w-3.5 h-3.5" />
                          {reportData.generated_at ? new Date(reportData.generated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '--'}
                        </span>
                        <span className="text-slate-600">|</span>
                        <span className="text-slate-400">Period: {reportData.period ?? '--'}</span>
                        <span className="text-slate-600">|</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getDeploymentColor(reportData.deployment_readiness ?? '')}`}>
                          {reportData.deployment_readiness ?? '--'}
                        </span>
                      </div>
                    </div>

                    {/* Metrics Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 text-center">
                        <FiList className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{reportData.total_reviews ?? 0}</div>
                        <div className="text-xs text-slate-500 mt-1">Total Reviews</div>
                      </div>
                      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 text-center">
                        <FiActivity className="w-5 h-5 text-purple-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{reportData.quality_metrics?.avg_complexity_score ?? '--'}</div>
                        <div className="text-xs text-slate-500 mt-1">Avg Complexity</div>
                      </div>
                      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 text-center">
                        <FiBarChart2 className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
                        <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg text-lg font-bold border ${getGradeColor(reportData.quality_metrics?.avg_quality_grade ?? '')}`}>
                          {reportData.quality_metrics?.avg_quality_grade ?? '?'}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">Avg Grade</div>
                      </div>
                      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 text-center">
                        <VscBug className="w-5 h-5 text-orange-400 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-white">{reportData.review_efficiency?.issues_caught_per_review ?? '--'}</div>
                        <div className="text-xs text-slate-500 mt-1">Issues / Review</div>
                      </div>
                    </div>

                    {/* Bug Trends */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <FiTrendingUp className="w-4 h-4 text-blue-400" />
                        Bug Trends
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {Array.isArray(reportData.bug_trends) && reportData.bug_trends.map((trend, idx) => (
                          <div key={idx} className="bg-slate-800/50 border border-slate-700/40 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs text-slate-500 uppercase tracking-wider">{trend.category ?? '--'}</span>
                              <TrendIcon trend={trend.trend ?? 'stable'} />
                            </div>
                            <div className="text-xl font-bold text-white">{trend.count ?? 0}</div>
                            <div className={`text-xs mt-1 ${(trend.trend ?? '').toLowerCase() === 'increasing' ? 'text-red-400' : (trend.trend ?? '').toLowerCase() === 'decreasing' ? 'text-emerald-400' : 'text-yellow-400'}`}>
                              {trend.trend ?? 'stable'}
                            </div>
                          </div>
                        ))}
                        {!Array.isArray(reportData.bug_trends) && (
                          <div className="col-span-full text-center text-slate-500 py-4">No bug trend data available.</div>
                        )}
                      </div>
                    </div>

                    {/* Quality Metrics Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Most Common Issues */}
                      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <FiAlertTriangle className="w-4 h-4 text-yellow-400" />
                          Most Common Issues
                        </h3>
                        <div className="space-y-2">
                          {Array.isArray(reportData.quality_metrics?.most_common_issues) && reportData.quality_metrics.most_common_issues.map((issue, idx) => (
                            <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 rounded-lg">
                              <VscCircleFilled className="w-2 h-2 text-yellow-400 shrink-0" />
                              <span className="text-sm text-slate-300">{issue}</span>
                            </div>
                          ))}
                          {!Array.isArray(reportData.quality_metrics?.most_common_issues) && (
                            <div className="text-slate-500 text-sm">No data available.</div>
                          )}
                        </div>
                      </div>

                      {/* Improvement Areas */}
                      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <FiTrendingUp className="w-4 h-4 text-blue-400" />
                          Improvement Areas
                        </h3>
                        <div className="space-y-2">
                          {Array.isArray(reportData.quality_metrics?.improvement_areas) && reportData.quality_metrics.improvement_areas.map((area, idx) => (
                            <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 rounded-lg">
                              <FiChevronUp className="w-3 h-3 text-blue-400 shrink-0" />
                              <span className="text-sm text-slate-300">{area}</span>
                            </div>
                          ))}
                          {!Array.isArray(reportData.quality_metrics?.improvement_areas) && (
                            <div className="text-slate-500 text-sm">No data available.</div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Review Efficiency */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <FiClock className="w-4 h-4 text-purple-400" />
                        Review Efficiency
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-slate-800/50 border border-slate-700/40 rounded-lg p-4 text-center">
                          <div className="text-lg font-bold text-white">{reportData.review_efficiency?.avg_review_time ?? '--'}</div>
                          <div className="text-xs text-slate-500 mt-1">Avg Review Time</div>
                        </div>
                        <div className="bg-slate-800/50 border border-slate-700/40 rounded-lg p-4 text-center">
                          <div className="text-lg font-bold text-white">{reportData.review_efficiency?.issues_caught_per_review ?? '--'}</div>
                          <div className="text-xs text-slate-500 mt-1">Issues / Review</div>
                        </div>
                        <div className="bg-slate-800/50 border border-slate-700/40 rounded-lg p-4 text-center">
                          <div className="text-lg font-bold text-white">{reportData.review_efficiency?.false_positive_rate ?? '--'}</div>
                          <div className="text-xs text-slate-500 mt-1">False Positive Rate</div>
                        </div>
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <HiOutlineClipboardCheck className="w-4 h-4 text-emerald-400" />
                        Recommendations
                      </h3>
                      <div className="space-y-2">
                        {Array.isArray(reportData.recommendations) && reportData.recommendations.map((rec, idx) => (
                          <div key={idx} className="flex items-start gap-3 px-3 py-2.5 bg-slate-800/50 rounded-lg">
                            <GoCheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                            <span className="text-sm text-slate-300">{rec}</span>
                          </div>
                        ))}
                        {!Array.isArray(reportData.recommendations) && (
                          <div className="text-slate-500 text-sm">No recommendations available.</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {!reportData && !reportLoading && !reportError && (
                  <div className="text-center py-16">
                    <HiOutlineDocumentReport className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-400 mb-2">No report generated yet</h3>
                    <p className="text-sm text-slate-600 max-w-sm mx-auto">Click "Generate Report" to create a comprehensive integration and deployment readiness report.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
