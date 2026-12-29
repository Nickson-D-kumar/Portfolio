# Mini Nick on Netlify

1. Create a Gemini API key at https://aistudio.google.com/apikey using a Free Tier project with billing disabled.
2. In Netlify project configuration, add GEMINI_API_KEY as a secret environment variable available to Functions in Production. Never commit the key.
3. Redeploy main. Ask "Where does Nickson study?" and look for the Gemini label. Greetings run locally.
4. The function uses Gemini 3.1 Flash-Lite. It sends public portfolio facts and up to four questions. Google may use free-tier data for product improvement. Avoid private information. No paid provider fallback is configured.

Opening index.html directly uses local search. Missing credentials, quota failures and service errors also fall back to local answers. Use Netlify dev for local function testing with credentials in the local environment only.

After replacing the PDF, update resume.json with verified resume notes. Run node build.mjs after editing the page or notes. Commit the regenerated knowledge.js for offline previews. Run node --test tests/ask.test.mjs to verify the server contract without a live key.
