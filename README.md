# Self-Reflection Journal Assistant

Private, on-device AI journaling in Chrome. Write about your day, get a kinder rewrite, and receive one thoughtful follow-up question. Optionally translate your refined entry. All processing runs locally in Chrome using built-in AI APIs when available.

## What problem it solves
People often struggle to express their feelings kindly or clearly. This app helps transform raw, self-critical writing into compassionate, constructive language while preserving meaning. It encourages consistent reflection with gentle prompts and optional multilingual support.

## Built-in AI APIs used
Proofreader API for grammar and clarity
Rewriter API for tone transformation
Prompt API for a tailored follow-up question
Translator API for optional multilingual output
Summarizer API for short weekly summaries

## How to run locally
1. Open Google Chrome and enable experimental flags for built-in AI features.
2. Clone this repository and open index.html in Chrome.
3. If APIs are unavailable, the app still functions with graceful fallbacks.

## How to deploy
Use GitHub Pages
Settings → Pages → Deploy from branch → main → root. The site URL will appear in this section.
Or host on any static site host.

## Privacy
All processing is on-device when Chrome built-in AI is available. No data leaves your device.

## License
MIT
