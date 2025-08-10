"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Edit3,
  Send,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  SkipForward,
  CalendarIcon,
  ChevronRight,
} from "lucide-react";
import { buildInitialSteps, isStepRequired } from "../lib/piq-steps";
import { getAtPath, setAtPath, deepClone } from "../lib/path-utils";

const NEON = "#39FF14";

function uid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID)
    return crypto.randomUUID();
  return Math.random().toString(36).slice(2);
}

export default function PIQChatbot() {
  const [steps, setSteps] = React.useState(() => buildInitialSteps());
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [messages, setMessages] = React.useState([]);
  const [responses, setResponses] = React.useState({});
  const [inputValue, setInputValue] = React.useState("");
  const [skipRequiredIds, setSkipRequiredIds] = React.useState([]);
  const [showReminder, setShowReminder] = React.useState(false);
  const [reviewMode, setReviewMode] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const totalRequired = React.useMemo(
    () =>
      steps.filter((s) => isStepApplicable(s, responses) && isStepRequired(s))
        .length,
    [steps, responses]
  );
  const skippedRequiredCount = skipRequiredIds.length;
  const completion = React.useMemo(() => {
    const answered = steps.slice(0, currentIndex).filter((s) => {
      if (!isStepApplicable(s, responses)) return true;
      const val = getAtPath(responses, s.path);
      return val !== undefined && val !== "";
    }).length;
    return Math.round((answered / Math.max(steps.length, 1)) * 100);
  }, [steps, currentIndex, responses]);

  React.useEffect(() => {
    if (messages.length === 0 && steps.length > 0) {
      pushAssistant(steps[0].label);
      preloadFromResponses(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps]);

  React.useEffect(() => {
    const step = steps[currentIndex];
    if (!step) return;
    if (!isStepApplicable(step, responses)) {
      nextInternal();
    } else {
      const lastAssistant = messages[messages.length - 1];
      if (
        !lastAssistant ||
        lastAssistant.role !== "assistant" ||
        lastAssistant.text !== step.label
      ) {
        pushAssistant(step.label);
      }
      preloadFromResponses(currentIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, steps]);

  // Keep "UPSC/Other Roll No." in details synced from selection if empty
  React.useEffect(() => {
    const a = getAtPath(responses, "selection.upscOrOtherRollNo");
    const b = getAtPath(responses, "details.upscOrOtherRollNo");
    if (a && !b) {
      setResponses((prev) => {
        const next = deepClone(prev);
        setAtPath(next, "details.upscOrOtherRollNo", a);
        return next;
      });
    }
  }, [responses]);

  function isStepApplicable(step, state) {
    return !step.when || step.when(state);
  }

  function pushAssistant(text) {
    setMessages((prev) => [...prev, { id: uid(), role: "assistant", text }]);
  }
  function pushUser(text) {
    setMessages((prev) => [...prev, { id: uid(), role: "user", text }]);
  }

  function preloadFromResponses(index) {
    const step = steps[index];
    if (!step) return;
    const existing = getAtPath(responses, step.path);
    if (step.type === "date") {
      setInputValue(existing ? toDateInputValue(existing) : "");
    } else {
      setInputValue(existing ?? "");
    }
  }

  function toDateInputValue(value) {
    try {
      const d = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(d.getTime())) return "";
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    } catch {
      return "";
    }
  }

  function dateDisplay(value) {
    try {
      const d = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(d.getTime())) return "(blank)";
      return d.toLocaleDateString();
    } catch {
      return "(blank)";
    }
  }

  function formatDisplay(step, val) {
    if (val === "" || val === undefined) return "(blank)";
    if (step.type === "date") return dateDisplay(val);
    return String(val);
  }

  function saveAnswer(path, value, display) {
    setResponses((prev) => {
      const next = deepClone(prev);
      setAtPath(next, path, value);
      return next;
    });
    pushUser(display);
  }

  function handleNext() {
    const step = steps[currentIndex];
    if (!step) return;
    if (isStepRequired(step)) {
      const empty =
        step.type === "date"
          ? !inputValue
          : inputValue === "" || inputValue === undefined;
      if (empty) return;
    }
    if (step.type === "date") {
      if (inputValue) {
        const iso = new Date(inputValue).toISOString();
        saveAnswer(step.path, iso, dateDisplay(iso));
      } else {
        saveAnswer(step.path, "", "(blank)");
      }
    } else {
      const display = formatDisplay(step, inputValue);
      saveAnswer(step.path, inputValue, display);
    }
    maybeInjectDynamicSteps(step);
    nextInternal();
  }

  function handleSkip() {
    const step = steps[currentIndex];
    if (!step) return;
    pushUser("(skipped)");
    if (isStepRequired(step)) {
      setSkipRequiredIds((prev) =>
        prev.includes(step.id) ? prev : [...prev, step.id]
      );
    }
    setResponses((prev) => {
      const next = deepClone(prev);
      setAtPath(next, step.path, "");
      return next;
    });
    nextInternal();
  }

  function skipCurrentSection() {
    const step = steps[currentIndex];
    if (!step) return;
    const section = step.section;
    const updated = deepClone(responses);
    const newSkipped = new Set(skipRequiredIds);
    let j = currentIndex;
    while (j < steps.length && steps[j].section === section) {
      const s = steps[j];
      if (isStepApplicable(s, responses)) {
        setAtPath(updated, s.path, "");
        if (isStepRequired(s)) newSkipped.add(s.id);
      }
      j++;
    }
    setResponses(updated);
    setSkipRequiredIds(Array.from(newSkipped));
    pushUser(`(skipped section) ${section}`);
    nextInternal(j);
  }

  function nextInternal(targetIndex) {
    const idx = targetIndex ?? currentIndex + 1;
    if (idx >= steps.length) {
      const threshold = 0.3;
      if (
        totalRequired > 0 &&
        skippedRequiredCount / totalRequired > threshold &&
        !reviewMode
      ) {
        setShowReminder(true);
        return;
      }
      setReviewMode(true);
      return;
    }
    setCurrentIndex(idx);
  }

  function maybeInjectDynamicSteps(step) {
    if (step.id === "sports-add-more") {
      const wantMore = getAtPath(responses, step.path) === "Yes";
      if (wantMore) injectSportsEntry();
    }
    if (step.id === "xtra-add-more") {
      const wantMore = getAtPath(responses, step.path) === "Yes";
      if (wantMore) injectExtraEntry();
    }
    if (step.id === "prevint-add-more") {
      const wantMore = getAtPath(responses, step.path) === "Yes";
      if (wantMore) injectPrevInterviewEntry();
    }
  }

  function injectSportsEntry() {
    const count = getAtPath(responses, "sports")?.length ?? 0;
    if (count >= 3) return;
    const baseId = `sports-${count + 1}`;
    const insertionPoint = currentIndex + 1;
    const newSteps = [
      {
        id: `${baseId}-game`,
        section: "Games & Sports",
        label: `Game ${count + 1}: Name of game?`,
        path: `sports[${count}].game`,
        type: "text",
      },
      {
        id: `${baseId}-duration`,
        section: "Games & Sports",
        label: `Game ${count + 1}: Period of participation?`,
        path: `sports[${count}].duration`,
        type: "text",
      },
      {
        id: `${baseId}-repr`,
        section: "Games & Sports",
        label: `Game ${
          count + 1
        }: Represented (school/college/university/other)?`,
        path: `sports[${count}].represented`,
        type: "text",
      },
      {
        id: `${baseId}-ach`,
        section: "Games & Sports",
        label: `Game ${count + 1}: Outstanding achievement (if any)?`,
        path: `sports[${count}].achievement`,
        type: "text",
      },
      {
        id: "sports-add-more",
        section: "Games & Sports",
        label: "Add another games & sports entry? (Yes/No)",
        path: "sportsAddMore",
        type: "select",
        options: yesNoOptions(),
      },
    ];
    setSteps((prev) => {
      const clone = prev.slice();
      clone.splice(insertionPoint, 0, ...newSteps);
      return clone;
    });
  }

  function injectExtraEntry() {
    const count = getAtPath(responses, "extracurricular")?.length ?? 0;
    if (count >= 3) return;
    const baseId = `xtra-${count + 1}`;
    const insertionPoint = currentIndex + 1;
    const newSteps = [
      {
        id: `${baseId}-name`,
        section: "Extra-curricular",
        label: `Activity ${count + 1}: Name of the activity group?`,
        path: `extracurricular[${count}].activityGroup`,
        type: "text",
      },
      {
        id: `${baseId}-dur`,
        section: "Extra-curricular",
        label: `Activity ${count + 1}: Duration of participation?`,
        path: `extracurricular[${count}].duration`,
        type: "text",
      },
      {
        id: `${baseId}-ach`,
        section: "Extra-curricular",
        label: `Activity ${count + 1}: Outstanding achievement (if any)?`,
        path: `extracurricular[${count}].achievement`,
        type: "text",
      },
      {
        id: "xtra-add-more",
        section: "Extra-curricular",
        label: "Add another extra-curricular entry? (Yes/No)",
        path: "xtraAddMore",
        type: "select",
        options: yesNoOptions(),
      },
    ];
    setSteps((prev) => {
      const clone = prev.slice();
      clone.splice(insertionPoint, 0, ...newSteps);
      return clone;
    });
  }

  function injectPrevInterviewEntry() {
    const count = getAtPath(responses, "previousInterviews")?.length ?? 0;
    if (count >= 5) return;
    const baseId = `prevint-${count + 1}`;
    const insertionPoint = currentIndex + 1;
    const newSteps = [
      {
        id: `${baseId}-type`,
        section: "Previous Interviews",
        label: `Interview ${count + 1}: Type of entry?`,
        path: `previousInterviews[${count}].typeOfEntry`,
        type: "text",
      },
      {
        id: `${baseId}-ssb`,
        section: "Previous Interviews",
        label: `Interview ${count + 1}: SSB no. and place?`,
        path: `previousInterviews[${count}].ssbNoAndPlace`,
        type: "text",
      },
      {
        id: `${baseId}-date`,
        section: "Previous Interviews",
        label: `Interview ${count + 1}: Date?`,
        path: `previousInterviews[${count}].date`,
        type: "date",
      },
      {
        id: `${baseId}-cb`,
        section: "Previous Interviews",
        label: `Interview ${count + 1}: Chest no. / Batch no.?`,
        path: `previousInterviews[${count}].chestOrBatchNo`,
        type: "text",
      },
      {
        id: `${baseId}-res`,
        section: "Previous Interviews",
        label: `Interview ${count + 1}: Recommended or Not recommended?`,
        path: `previousInterviews[${count}].result`,
        type: "select",
        options: [
          { label: "Recommended", value: "Recommended" },
          { label: "Not recommended", value: "Not recommended" },
        ],
      },
      {
        id: "prevint-add-more",
        section: "Previous Interviews",
        label: "Add another previous interview? (Yes/No)",
        path: "prevIntAddMore",
        type: "select",
        options: yesNoOptions(),
      },
    ];
    setSteps((prev) => {
      const clone = prev.slice();
      clone.splice(insertionPoint, 0, ...newSteps);
      return clone;
    });
  }

  function yesNoOptions() {
    return [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" },
    ];
  }

  function handleReminderProceed() {
    setShowReminder(false);
    setReviewMode(true);
  }

  function handleReminderReview() {
    setShowReminder(false);
    if (skipRequiredIds.length > 0) {
      const idx = steps.findIndex((s) => s.id === skipRequiredIds[0]);
      if (idx >= 0) setCurrentIndex(idx);
    }
  }

  function handleEditJump(stepId) {
    const idx = steps.findIndex((s) => s.id === stepId);
    if (idx >= 0) {
      setReviewMode(false);
      setCurrentIndex(idx);
    }
  }

  function handleSubmit() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      console.log("PIQ Submission:", responses);
      alert("Submitted! Check the console for JSON.");
    }, 700);
  }

  function handleDownload() {
    const blob = new Blob([JSON.stringify(responses, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "personal-information-questionnaire.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const activeStep = steps[currentIndex];
  const nextDisabled = !activeStep
    ? true
    : isStepRequired(activeStep) &&
      (activeStep.type === "date"
        ? !inputValue
        : inputValue === "" || inputValue === undefined);

  return (
    <div className="relative w-full">
      {/* Floating Skip Section button */}
      {!reviewMode && !showReminder && activeStep && (
        <motion.button
          type="button"
          onClick={skipCurrentSection}
          whileHover={{
            scale: 1.04,
            boxShadow: "0 0 28px rgba(57,255,20,0.85)",
          }}
          whileTap={{ scale: 0.98 }}
          className="fixed top-5 right-5 z-40 rounded-full px-4 py-2 text-sm font-semibold text-black border border-[#39FF14]/70 cursor-pointer"
          style={{
            backgroundImage: "linear-gradient(90deg, #39FF14 0%, #8CFF66 100%)",
            boxShadow: "0 0 20px rgba(57,255,20,0.55)",
          }}
          aria-label="Skip whole section"
          title="Skip whole section"
        >
          <span className="inline-flex items-center">
            <SkipForward className="mr-2 h-4 w-4" />
            Skip section
          </span>
        </motion.button>
      )}

      {/* Floating Next button */}
      {!reviewMode && !showReminder && activeStep && (
        <motion.button
          type="button"
          onClick={handleNext}
          disabled={nextDisabled}
          whileHover={
            nextDisabled
              ? {}
              : { scale: 1.06, boxShadow: "0 0 30px rgba(57,255,20,0.9)" }
          }
          whileTap={nextDisabled ? {} : { scale: 0.98 }}
          className="fixed bottom-6 right-5 z-40 rounded-full px-5 py-3 text-sm font-semibold text-black border border-[#39FF14]/70 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundImage: "linear-gradient(90deg, #39FF14 0%, #8CFF66 100%)",
            boxShadow: "0 0 22px rgba(57,255,20,0.65)",
          }}
          aria-label="Next"
          title="Next"
        >
          <span className="inline-flex items-center gap-2">
            Next
            <ChevronRight className="h-4 w-4" />
          </span>
        </motion.button>
      )}

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm opacity-95">Progress</span>
          <span className="text-sm font-semibold" style={{ color: NEON }}>
            {completion}%
          </span>
        </div>
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-black/30">
          <motion.div
            className="absolute inset-y-0 left-0 h-full"
            style={{
              backgroundColor: NEON,
              filter: "drop-shadow(0 0 6px rgba(57,255,20,0.8))",
            }}
            initial={{ width: "0%" }}
            animate={{ width: `${completion}%` }}
            transition={{ type: "spring", stiffness: 140, damping: 18 }}
          />
          {/* glowing indicator */}
          <motion.div
            className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full"
            style={{ backgroundColor: NEON, filter: "blur(6px)" }}
            initial={{ x: "-100%" }}
            animate={{ x: `calc(${completion}% - 0.5rem)` }}
            transition={{ type: "spring", stiffness: 140, damping: 18 }}
          />
        </div>
      </div>

      {/* Chat shell */}
      <div className="relative">
        <div className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl">
          {/* Animated subtle inner pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  "conic-gradient(from 180deg, transparent 0%, rgba(255,255,255,0.35) 8%, transparent 16%)",
                maskImage:
                  "radial-gradient(ellipse at center, black 35%, transparent 70%)",
              }}
            />
          </div>

          <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-white/10 bg-black/20 px-5 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: NEON,
                  boxShadow: "0 0 10px rgba(57,255,20,0.9)",
                }}
              />
              <span className="font-semibold">
                Personal Information Questionnaire
              </span>
            </div>
            {!reviewMode ? (
              <span className="text-xs opacity-85">
                {activeStep?.section ?? "..."}
              </span>
            ) : (
              <span className="text-xs opacity-85">Review & Edit</span>
            )}
          </header>

          <div className="no-scrollbar max-h-[65vh] space-y-3 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6 scroll-smooth">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className={`flex w-full ${
                    m.role === "assistant" ? "justify-start" : "justify-end"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm shadow-lg border backdrop-blur-xl ${
                      m.role === "assistant" ? "bg-white/10" : "bg-white/10"
                    }`}
                    style={{
                      borderColor: "rgba(57,255,20,0.6)",
                      boxShadow:
                        m.role === "assistant"
                          ? "0 0 18px rgba(57,255,20,0.35), inset 0 0 12px rgba(255,255,255,0.06)"
                          : "0 0 18px rgba(57,255,20,0.45), inset 0 0 12px rgba(255,255,255,0.06)",
                      color: "white",
                    }}
                  >
                    {m.text}
                  </div>
                </motion.div>
              ))}

              {/* Question input area */}
              {!reviewMode && activeStep && (
                <motion.div
                  key={"active-input"}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="flex w-full justify-start"
                >
                  <div
                    className="w-full max-w-[85%] rounded-3xl border border-white/10 bg-white/10 p-4 text-sm shadow-lg backdrop-blur-xl"
                    role="group"
                    aria-label={`Question: ${activeStep.label}`}
                    style={{ boxShadow: "0 0 18px rgba(57,255,20,0.25)" }}
                  >
                    <div className="mb-3 font-medium">{activeStep.label}</div>
                    <StepInput
                      step={activeStep}
                      value={inputValue}
                      onChange={setInputValue}
                    />

                    <div className="mt-4 flex items-center gap-3">
                      <motion.button
                        onClick={handleSkip}
                        type="button"
                        whileHover={{
                          scale: 1.03,
                          boxShadow: "0 0 16px rgba(255,255,255,0.25)",
                        }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex items-center rounded-md border border-white/15 bg-black/30 px-3 py-2 text-sm text-white transition hover:bg-black/40 cursor-pointer"
                      >
                        Skip
                      </motion.button>
                      {/* Kept secondary inline Next for convenience; floating Next is primary */}
                      <motion.button
                        onClick={handleNext}
                        type="button"
                        disabled={nextDisabled}
                        whileHover={
                          nextDisabled
                            ? {}
                            : {
                                scale: 1.04,
                                boxShadow: "0 0 20px rgba(57,255,20,0.85)",
                              }
                        }
                        whileTap={nextDisabled ? {} : { scale: 0.98 }}
                        className="inline-flex items-center rounded-md px-3 py-2 text-sm text-black transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        style={{
                          backgroundImage:
                            "linear-gradient(90deg, #39FF14, #8CFF66)",
                        }}
                      >
                        Next
                      </motion.button>
                    </div>

                    {isStepRequired(activeStep) &&
                      (activeStep.type === "date"
                        ? !inputValue
                        : inputValue === "" || inputValue === undefined) && (
                        <div className="mt-2 flex items-center gap-2 text-xs text-red-300">
                          <AlertTriangle size={14} />
                          This field is required. You can also Skip to leave it
                          blank.
                        </div>
                      )}
                  </div>
                </motion.div>
              )}

              {/* Review */}
              {reviewMode && (
                <motion.div
                  key={"review"}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="flex w-full justify-start"
                >
                  <div className="w-full rounded-3xl border border-white/10 bg-white/10 p-4 text-sm shadow-lg backdrop-blur-xl">
                    <div className="mb-3 flex items-center gap-2 font-semibold">
                      <CheckCircle2
                        size={18}
                        style={{
                          color: NEON,
                          filter: "drop-shadow(0 0 8px rgba(57,255,20,0.8))",
                        }}
                      />
                      Review your answers
                    </div>
                    <ReviewList
                      steps={steps}
                      responses={responses}
                      onEdit={handleEditJump}
                    />
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <motion.button
                        className="inline-flex items-center rounded-md border border-white/15 bg-black/30 px-3 py-2 text-sm text-white transition hover:bg-black/40 cursor-pointer"
                        onClick={() => setReviewMode(false)}
                        whileHover={{
                          scale: 1.03,
                          boxShadow: "0 0 16px rgba(255,255,255,0.25)",
                        }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Continue editing
                      </motion.button>
                      <motion.button
                        className="inline-flex items-center rounded-md px-3 py-2 text-sm text-black transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          backgroundImage:
                            "linear-gradient(90deg, #39FF14, #8CFF66)",
                        }}
                        onClick={handleSubmit}
                        disabled={loading}
                        whileHover={{
                          scale: 1.04,
                          boxShadow: "0 0 20px rgba(57,255,20,0.85)",
                        }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Send className="mr-2 h-4 w-4" />
                        {loading ? "Submitting..." : "Submit"}
                      </motion.button>
                      <motion.button
                        className="inline-flex items-center rounded-md border border-white/20 bg-transparent px-3 py-2 text-sm text-white transition hover:bg-white/10 cursor-pointer"
                        onClick={handleDownload}
                        whileHover={{
                          scale: 1.03,
                          boxShadow: "0 0 16px rgba(255,255,255,0.25)",
                        }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download JSON
                      </motion.button>
                    </div>
                    <div className="mt-3 text-xs opacity-80">
                      Tip: You can edit any field using the Edit buttons above
                      before submitting.
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Gentle reminder modal */}
      {showReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative mx-4 w-full max-w-md rounded-2xl border border-white/15 bg-neutral-900/90 p-5 shadow-2xl backdrop-blur-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle style={{ color: NEON }} className="mt-0.5" />
              <div>
                <div className="mb-1 font-semibold">Quick reminder</div>
                <div className="text-sm opacity-90">
                  You skipped several required fields. Would you like to review
                  them before finishing?
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <motion.button
                className="inline-flex items-center rounded-md border border-white/15 bg-black/30 px-3 py-2 text-sm text-white transition hover:bg-black/40 cursor-pointer"
                onClick={handleReminderReview}
                whileHover={{
                  scale: 1.03,
                  boxShadow: "0 0 16px rgba(255,255,255,0.25)",
                }}
                whileTap={{ scale: 0.98 }}
              >
                Review skipped
              </motion.button>
              <motion.button
                className="inline-flex items-center rounded-md px-3 py-2 text-sm text-black transition cursor-pointer"
                style={{
                  backgroundImage: "linear-gradient(90deg, #39FF14, #8CFF66)",
                  boxShadow: "0 0 18px rgba(57,255,20,0.6)",
                }}
                onClick={handleReminderProceed}
                whileHover={{
                  scale: 1.04,
                  boxShadow: "0 0 22px rgba(57,255,20,0.85)",
                }}
                whileTap={{ scale: 0.98 }}
              >
                Continue to review
              </motion.button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .no-scrollbar {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        input[type="text"],
        input[type="number"],
        input[type="date"],
        select,
        textarea {
          outline: none;
        }
      `}</style>
    </div>
  );
}

function StepInput({ step, value, onChange }) {
  const base =
    "w-full rounded-xl border border-white/15 bg-black/30 text-white placeholder:text-white/50 transition focus:outline-none focus:ring-2 focus:ring-[#39FF14]/70 focus:border-transparent backdrop-blur-xl";
  if (step.type === "text") {
    return (
      <input
        type="text"
        placeholder={step.placeholder ?? "Type your answer"}
        className={`${base} px-3 py-2`}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  if (step.type === "textarea") {
    return (
      <textarea
        placeholder={step.placeholder ?? "Type your answer"}
        className={`${base} px-3 py-2 min-h-[90px]`}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  if (step.type === "number") {
    return (
      <input
        type="number"
        inputMode="decimal"
        placeholder={step.placeholder ?? "Enter a number"}
        className={`${base} px-3 py-2`}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  if (step.type === "select") {
    return (
      <select
        className={`${base} px-3 py-2 w-[260px] cursor-pointer`}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="" disabled>
          {"Choose an option"}
        </option>
        {(step.options ?? []).map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }
  if (step.type === "date") {
    return (
      <div className="flex items-center gap-2">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/30 backdrop-blur-xl">
          <CalendarIcon className="h-4 w-4 opacity-80" />
        </div>
        <input
          type="date"
          className={`${base} px-3 py-2 w-[260px] cursor-pointer`}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    );
  }
  return null;
}

function ReviewList({ steps, responses, onEdit }) {
  const groups = steps.reduce((acc, s) => {
    if (s.when && !s.when(responses)) return acc;
    if (!acc[s.section]) acc[s.section] = [];
    acc[s.section].push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      {Object.entries(groups).map(([section, sList]) => (
        <div
          key={section}
          className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl"
        >
          <div
            className="px-4 py-2.5 text-sm font-medium"
            style={{ color: "#d8ffd8" }}
          >
            {section}
          </div>
          <div className="space-y-2 px-4 py-2">
            {sList.map((s) => {
              const val = getAtPath(responses, s.path);
              const display =
                s.type === "date" && val
                  ? new Date(val).toLocaleDateString()
                  : val ?? "";
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 border-b border-white/5 pb-2 last:border-b-0"
                >
                  <div className="min-w-0">
                    <div className="text-xs opacity-70">{s.label}</div>
                    <div className="truncate text-sm">
                      {display !== "" ? (
                        String(display)
                      ) : (
                        <span className="opacity-60">(blank)</span>
                      )}
                    </div>
                  </div>
                  <motion.button
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white transition hover:bg-white/10 cursor-pointer"
                    onClick={() => onEdit(s.id)}
                    aria-label={`Edit ${s.label}`}
                    title={`Edit ${s.label}`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Edit3 className="h-4 w-4" />
                  </motion.button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
