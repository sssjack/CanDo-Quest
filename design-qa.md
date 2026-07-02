# CanDo Quest Design QA

final result: passed

## Scope

- Source reference: Figma/product design brief plus user screenshots of the desktop dashboard and portfolio icon placeholders.
- Implementation checked: dashboard, mission room, input stream, portfolio, desktop and mobile responsive layouts.

## Visual Checks

- Replaced plain color-block placeholders with semantic Lucide-based content icons: mail request, story reading, listening, travel route, product intro, activity reading, AI coach, teacher view.
- Desktop dashboard uses the intended workbench structure: ability map at left, task and feedback at top, input stream visible below.
- Mobile dashboard collapses to a single-column flow with menu navigation, readable task map, and no clipped primary text.
- Mission room keeps the task loop visible: input, attempt, feedback, organize.
- AI feedback now opens as a single-column correction report below the writing area with the right-side coach rail removed.
- Correction report focuses only on wrong phrases, wrong words, wrong sentence patterns, and correct examples.
- Enhanced report adds priority labels, chat naturalness, one-sentence natural rewrite, error pattern summary, next-reply suggestions, and one micro exercise.
- Mission library contains 200 online discussion tasks for the goal of chatting fluently with foreign internet friends.
- History archive adds a timeline for submitted answers and a detailed AI grading record for each saved attempt.
- Portfolio uses concrete evidence icons and keeps teacher-facing and growth summary sections clear.

## Responsive Checks

- 1365 x 900: no horizontal overflow.
- 390 x 844: no horizontal overflow.
- 1440 x 1000 local correction flow: no right-side coach panel, three correction blocks visible, and no model essay or translation modules.
- 390 x 1050 local correction flow: no horizontal overflow and report modules stack into a single column.
- 1440 x 1100 enhanced report flow: priority labels, naturalness, rewrite, patterns, next replies, and micro exercise visible.
- 1440 x 1000 history archive: saved record, answer draft, AI grading summary, corrections, translations, and model essay visible.
- 390 x 1050 history archive: no horizontal overflow and archive modules stack into a single column.
- Checked dashboard, input stream, portfolio, live AI feedback, and history archive views with browser automation.

## Build

- `npm run build` passed.

## AI Feedback

- The mission room submits learner drafts to the server-side `/cando-quest/api/feedback` proxy.
- The proxy uses the server-only PixelForge DeepSeek/OpenAI-compatible configuration; no AI key is bundled into the browser app.
- Feedback schema now asks for phrase corrections, word corrections, and sentence pattern corrections only.
- Local QA screenshots: `qa/correction-report-desktop.png` and `qa/correction-report-mobile.png`.
- Enhanced local QA screenshots: `qa/enhanced-ai-report-desktop.png` and `qa/enhanced-ai-report-mobile.png`.
- Enhanced deployed QA screenshots: `qa/live-enhanced-ai-report-desktop.png` and `qa/live-enhanced-ai-report-mobile.png`.
- Deployed QA screenshots: `qa/live-correction-report-desktop.png` and `qa/live-correction-report-mobile.png`.
- Final deployed screenshots: `qa/final-feedback-redesign-desktop.png` and `qa/final-feedback-redesign-mobile.png`.

## History Archive

- Successful AI feedback submissions are saved to local browser storage as history records.
- Each record stores mission metadata, learner draft, word count, completion score, and correction fields.
- Local QA screenshots: `qa/history-archive-desktop.png` and `qa/history-archive-mobile.png`.
- Deployed QA screenshots: `qa/live-history-archive-desktop.png` and `qa/live-history-archive-mobile.png`.
