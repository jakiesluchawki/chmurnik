---
name: build-quality-lesson
description: Create or revise rigorous educational lessons with honest duration, source-backed claims, progressive explanation, worked examples, practice, assessment, and mobile-readable structure. Use whenever adding a lesson, expanding a course module, changing an advertised lesson duration, responding to feedback that a lesson is shallow or misleading, or reviewing whether educational content deserves its stated completion time.
---

# Build Quality Lesson

Create a lesson that earns its duration. Treat a title plus a few summaries as
an outline, not a finished lesson.

## Workflow

1. Read the product audience, existing lesson schema, visual patterns, and
   authoritative sources.
2. Define four to six observable outcomes. Avoid outcomes such as "understand"
   without saying what the learner can explain, calculate, compare, or do.
3. Allocate the advertised duration across:
   - explanatory reading,
   - worked examples or cases,
   - learner practice,
   - assessment and recap.
4. Build at least four chapters. Give each chapter:
   - one narrow question,
   - at least two explanatory paragraphs,
   - a source,
   - one active-recall prompt with a concealed explanatory answer,
   - and, where useful, a worked example, decision table, calculation, or
     misconception.
5. Add one structured practice with an observable completion condition.
6. Add a four-option check using plausible distractors and explanatory
   feedback.
7. Add a concise recap that reconstructs the lesson's reasoning.
8. Run the project tests and the bundled audit script when the project uses
   the Cloud Recognition lesson schema.
9. Inspect the rendered mobile reading rhythm when a browser is available.
10. For long mobile lessons, present one chapter at a time with visible
    progress, previous/next navigation, and a remembered resume position.
11. Pair interactive experiences with reciprocal lesson links or embed them
    in the lesson. Preserve the learner's reading position on return.
12. For beginners, default to one action at a time: name the control, explain
    what to observe, verify the action, then explain the result. Reveal further
    controls progressively. Keep this walkthrough distinct from free exploration
    and assessment; a panel of sliders is not a tutorial.
13. Choose an interaction that teaches the outcome, not a slider for every
    topic. Use authentic comparisons for observation, causal inputs for
    mechanisms, and progressively revealed data for technical diagrams.
    Start with a concrete question and a readable single-level example before
    showing all curves, specialist notation or multiple hazards together.
14. For a map-reading lesson keep the map, key and decision together. Use
    the same point, units, level, model and time for each reading and its
    feedback. Change one dimension at a time in the walkthrough. Check a
    missing value separately from zero. Test the return path to the exact
    layer from which the learner entered.

## Quality Gate

Read [references/lesson-contract.md](references/lesson-contract.md) before
writing or reviewing a lesson. Do not publish while any required gate fails.

Never claim a 20-minute lesson because a topic is important. Duration must
describe the actual learner activity present in the product.

## Source Discipline

- Prefer primary standards, official handbooks, and official product
  documentation.
- Attach sources to the chapter that uses them, not only to the course footer.
- Distinguish classification standards, explanatory textbooks, operational
  guidance, and interface documentation.
- State uncertainty and product limits. Do not turn educational material into
  an operational authorization.
- Practical workshops need an observable decision, useful feedback, and a
  replay path. Use source-backed scenarios, clearly label synthetic reports,
  and reward correct reasoning rather than speed or unsafe risk-taking.
- A direct link may be a learner's first encounter with a task. Ask a
  familiar question, explain unfamiliar terms and units in place, and model
  notation on a different case. Say what to select and how to finish
  without requiring a scored hint just to understand the instructions.
- For visual classification, isolate differences in matched illustrations
  before asking learners to generalize to varied, attributed field examples.
  Label the two kinds of evidence. In a construction task, offer only
  source-backed combinations, test every reachable outcome and distinguish
  "not in this collection" from "impossible in nature".
- Keep that learning order when entering from a glossary, cross-reference or
  search, not just the front door. Test both views of each cue. Point out
  evidence where it is in each frame, never at the same percentages by
  default. Distinguish morphology from a history that needs a time sequence.
- In synthetic diagrams, verify that labels and conclusions agree with the
  plotted data. A level outside the supplied profile is unknown there, not a
  value to invent or clamp to the chart edge.
- Smooth interactive diagrams without moving scientific thresholds. Recompute
  the diagram and its labels from the same intermediate state; distinguish
  illustrative opacity, size and speed from calibrated physical quantities.
  Preserve exact saved inputs and provide a reduced-motion path.
- When a workshop accepts external input, identify and teach its type before
  interpreting values. Test realistic copied inputs without optional headings;
  never silently turn forecasts, possibilities, or missing values into facts.
- Paraphrase; do not copy long source passages.

## Feedback Integration

After user feedback, decide whether it exposes a reusable lesson-quality rule.

- Update this skill proactively when the feedback generalizes to future
  lessons, such as misleading duration, missing examples, weak assessment,
  absent sources, poor mobile reading rhythm, or excessive cognitive load.
- Update only the lesson or project memory when the feedback is specific to
  one fact, one visual, or one temporary implementation defect.
- Do not wait for a separate "update the skill" instruction.
- Keep the skill concise: replace weaker rules instead of appending a diary of
  feedback.

The user's June 16, 2026 feedback established a permanent gate: a lesson that
can be read in seconds must not advertise a duration of many minutes.

## Cloud Recognition Validation

From the repository root run:

```bash
node .codex/skills/build-quality-lesson/scripts/audit-lessons.mjs
```

Fix every reported failure before publishing.
