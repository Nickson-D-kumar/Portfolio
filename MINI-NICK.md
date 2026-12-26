# Mini Nick on Netlify

Use the repository root for the Netlify base directory. The included netlify.toml builds with node build.mjs, publishes dist and deploys netlify/functions/ask.mjs at /api/mini-nick. Use Node 22 or newer. No package install is needed.

1. Create a project key with Responses API write access at https://platform.openai.com/api-keys and check API billing.
2. In Netlify, open Project configuration → Environment variables → Add a variable. Set OPENAI_API_KEY to the secret key for Functions in Production. If individual scopes are unavailable, use All scopes. Mark the value secret. Never paste it into GitHub, HTML, JavaScript, netlify.toml or chat.
3. Redeploy the site from main after saving. The default model is gpt-5.4-mini. NICK_MODEL is optional and must support the Responses API.
4. Ask “Where does Nickson study?” on the deployed site. The label should say “OpenAI · Résumé & portfolio”. Check that the page stays in place. “Go to education” should navigate.

The chatbot sends up to four visitor questions and the public knowledge base to OpenAI, with store set to false. The site keeps question history in page memory only. Avoid sharing private information. API usage incurs charges. Set project budget alerts and check the rate limit in Netlify deploy logs. The function requests 12 calls per IP per domain each minute. This is not a spending cap.

Opening index.html directly uses local search. Missing credentials, quota failures and service errors also fall back to local answers. Use Netlify dev for local function testing with credentials in the local environment only.

After replacing the PDF, update resume.json with verified résumé notes. Run node build.mjs after editing the page or notes. Commit the regenerated knowledge.js for offline previews. Run node --test tests/ask.test.mjs to verify the server contract without a live key.
