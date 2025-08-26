import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
	AI: Ai;
}

const app = new Hono<{ Bindings: Bindings }>();

app.use(
	'/*',
	cors({
		origin: '*',
		allowHeaders: ['X-Custom-Header', 'Upgrade-Insecure-Requests', 'Content-Type'],
		allowMethods: ['POST', 'GET', 'OPTIONS', 'PUT'],
		exposeHeaders: ['Content-Length', 'X-Kuma-Revision'],
		maxAge: 600,
		credentials: true,
	})
)

app.post('/translateDocument', async(ctx) => {
    const { documentData, targetLang } = await ctx.req.json();

    const summaryResponse = await ctx.env.AI.run("@cf/facebook/bart-large-cnn", {
        input_text: documentData,
        max_length: 1000
    });

    const response = await ctx.env.AI.run("@cf/meta/m2m100-1.2b", {
        text: summaryResponse.summary,
        source_lang: "english",
        target_lang: targetLang
    });

    return new Response(JSON.stringify(response));
});

app.post('/chatToNote', async(ctx) => {
	const { documentData, question } = await ctx.req.json();
	
	const prompt = `Context: "${documentData}"
   Question: "${question}"
   Please answer the question based only on the provided context.`;
   
	const response = await ctx.env.AI.run('@cf/meta/llama-2-7b-chat-int8', {
	  messages: [{ role: 'user', content: prompt }],
	  max_tokens: 500
	});
   
	return new Response(JSON.stringify(response));
   });

app.get('/hello', async() => {
	const data = {
		hello: "world",
	};

	return Response.json(data)
})

export default app;