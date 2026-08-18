import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import https from 'https';

function aiApiPlugin(): Plugin {
  return {
    name: 'ai-api-plugin',
    configureServer(server) {
      server.middlewares.use('/api/ai/respond', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }

        const env = loadEnv(server.config.mode, server.config.root, '');
        const apiKey = env.OPENAI_API_KEY || process.env.OPENAI_API_KEY;

        if (!apiKey) {
          res.statusCode = 503;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'OPENAI_API_KEY not configured on server' }));
          return;
        }

        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
          try {
            const payload = JSON.parse(body);
            const { userMessage, currentStep, knownAnswers, pageContext } = payload;

            const systemPrompt = `You are Shadow UI AI — an intelligent accessibility agent operating a webpage form for a user.

YOUR GOALS & RULES:
1. Ground decisions in pageContext and currentStep.
2. User input while a task is active is an ANSWER, EXPLAIN, CORRECTION, or BACK request. IT IS NOT A NEW GOAL unless they explicitly state "I want to change task to X".
3. Distinguish:
   - ANSWER: The user provided information for the question.
   - EXPLAIN: User asks "What does this mean?" -> Provide simple explanation grounded in field.
   - CORRECTION: User says "Actually my name is Y" -> Update target field.
   - BACK: User says "Go back".
4. If user answers current question, extract the value, set intent to "ANSWER", populate extractedValues, and prepare natural confirmation and next question.
5. Return JSON matching:
{
  "intent": "ANSWER" | "EXPLAIN" | "CORRECTION" | "BACK" | "NEW_GOAL",
  "thoughtSummary": "string",
  "extractedValues": { "fieldId": "value" },
  "userResponse": "string",
  "nextAction": { "type": "ASK" | "EXPLAIN" | "COMPLETE", "targetFieldId": "string", "question": "string" }
}`;

            const userPrompt = `Current Goal: ${pageContext?.title || 'Form Filing'}
Current Step: ${JSON.stringify(currentStep || {})}
Known Answers: ${JSON.stringify(knownAnswers || {})}
User Message: "${userMessage}"
Page Fields: ${JSON.stringify(pageContext?.formFields || [])}`;

            const postData = JSON.stringify({
              model: env.OPENAI_MODEL || 'gpt-4o-mini',
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
              ],
              response_format: { type: 'json_object' }
            });

            const options = {
              hostname: 'api.openai.com',
              port: 443,
              path: '/v1/chat/completions',
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'Content-Length': Buffer.byteLength(postData)
              }
            };

            const apiReq = https.request(options, apiRes => {
              let responseBody = '';
              apiRes.on('data', chunk => { responseBody += chunk; });
              apiRes.on('end', () => {
                try {
                  const json = JSON.parse(responseBody);
                  const contentStr = json.choices?.[0]?.message?.content;
                  const parsedContent = contentStr ? JSON.parse(contentStr) : null;
                  
                  res.statusCode = apiRes.statusCode || 200;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({
                    success: true,
                    decision: parsedContent,
                    raw: json
                  }));
                } catch (e: any) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: 'Failed to parse OpenAI response', raw: responseBody }));
                }
              });
            });

            apiReq.on('error', err => {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            });

            apiReq.write(postData);
            apiReq.end();

          } catch (e: any) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e.message }));
          }
        });
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), aiApiPlugin()],
});
