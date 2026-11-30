import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import TokenSavingsCard from "../components/TokenSavingsCard";
import PromptComparison from "../components/PromptComparison";
import AnalysisPanel from "../components/AnalysisPanel";
import PipelineStepper from "../components/PipelineStepper";
import MissingInfoPanel from "../components/MissingInfoPanel";
import RefinementCompare from "../components/RefinementCompare";
import ErrorBanner from "../components/ErrorBanner";
import QualityCheck from "../components/QualityCheck";
import Spinner from "../components/Spinner";
import { ArrowLeft, Clock, Cpu, Sparkles } from "lucide-react";

import {
  getPrompt,
  getErrorMessage,
  submitAnswers,
  rerunFromStage,
} from "../api/prompts";

export default function ResultsPage() {
  const { id } = useParams();
  const [run, setRun] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [previous, setPrevious] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setRun(null);
    setPrevious(null);
    setActionError("");

    getPrompt(id)
      .then((data) => {
        if (!cancelled) setRun(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.response?.status === 404 ? "Run not found." : getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function runAction(fn) {
    if (busy || !run) return;
    setBusy(true);
    setActionError("");
    const snapshot = {
      optimizedPrompt: run.optimizedPrompt,
      tokensAfter: run.tokensAfter,
      percentSaved: run.percentSaved,
    };
    try {
      const data = await fn();
      setPrevious(snapshot);
      setRun(data);
    } catch (err) {
      setActionError(getErrorMessage(err));
      getPrompt(id).then(setRun).catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  const handleAnswers = (answers) => runAction(() => submitAnswers(run.id, answers));
  const handleRerun = (stage) => runAction(() => rerunFromStage(run.id, stage));

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
        <Spinner label="Loading prompt compilation data…" />
      </div>
    );
  }

  if (error || !run) {
    return (
      <div className="mx-auto max-w-md py-16 text-center animate-fade-in">
        <div className="glass p-8 space-y-4">
          <p className="text-rose-400 font-semibold">{error || "Run not found."}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-surface-raised border border-white/12 px-4 py-2 text-sm font-semibold text-white hover:border-violet-400/50 hover:bg-violet-500/15 transition-all"
          >
            <ArrowLeft size={16} /> Back to compiler
          </Link>
        </div>
      </div>
    );
  }

  const stages = run.stages ?? [];
  const missingRow = stages.find((s) => s.stage === "missingInfo" && s.status === "success");
  const missingItems = missingRow?.output?.items ?? run.analysis?.missingInfo?.items ?? [];
  const savedAnswers = Array.isArray(run.clarifications) ? run.clarifications : [];

  return (
    <div className="space-y-7 animate-fade-in pb-16">
      {/* Header card with luminous refraction depth */}
      <div className="glass p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/25 to-cyan-500/20 border border-white/20 shadow-glow">
            <Sparkles className="h-6 w-6 text-violet-300" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <span>Run #{run.runNumber ?? run.id}</span>
              {run.currentRun > 1 && (
                <span className="rounded-full border border-violet-400/50 bg-violet-500/20 px-3 py-0.5 text-xs font-bold text-violet-200">
                  rev {run.currentRun}
                </span>
              )}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 mt-1.5 text-xs text-slate-300 font-medium">
              <span className="flex items-center gap-1.5 text-slate-200">
                <Cpu size={14} className="text-cyan-400" />
                {run.model || "default"}
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1.5 text-slate-200">
                <Clock size={14} className="text-violet-400" />
                {run.latencyMs ? `${(run.latencyMs / 1000).toFixed(1)}s` : "n/a"}
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">{new Date(run.createdAt).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl border border-white/15 bg-surface-card/90 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:border-violet-400/50 hover:bg-violet-500/15 transition-all duration-200"
        >
          <ArrowLeft size={15} />
          New prompt
        </Link>
      </div>

      <ErrorBanner message={actionError} />

      {/* Pipeline Stepper */}
      <PipelineStepper stages={stages} onRerun={handleRerun} busy={busy} />

      {/* Missing Information Panel */}
      <MissingInfoPanel
        items={missingItems}
        saved={savedAnswers}
        onSubmit={handleAnswers}
        busy={busy}
        disabled={stages.length === 0}
      />

      {/* Token Savings Card */}
      <TokenSavingsCard
        before={run.tokensBefore}
        after={run.tokensAfter}
        saved={run.tokensSaved ?? run.tokensBefore - run.tokensAfter}
        percent={run.percentSaved}
      />

      {/* Prompt Comparison */}
      <PromptComparison
        raw={run.rawPrompt}
        optimized={run.optimizedPrompt}
        tokensBefore={run.tokensBefore}
        tokensAfter={run.tokensAfter}
        analysis={run.analysis}
      />

      {/* Refinement History / Previous vs Current */}
      <RefinementCompare
        previous={previous}
        current={{
          optimizedPrompt: run.optimizedPrompt,
          tokensAfter: run.tokensAfter,
          percentSaved: run.percentSaved,
        }}
      />

      {/* Quality Check */}
      {run.optimizedPrompt && (
        <QualityCheck sessionId={run.id} currentRun={run.currentRun} />
      )}

      {/* Comprehensive Analysis Breakdown */}
      <AnalysisPanel analysis={run.analysis} />
    </div>
  );
}
