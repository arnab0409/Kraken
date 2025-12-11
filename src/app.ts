import { Hono } from "hono";
import { serve } from '@hono/node-server';
import futureRouter from "./routes/FuterRouter";


const app = new Hono();

app.route("/api/",futureRouter);

app.get('/test', (c) => {
    return c.json({ status: "ok", message: "Hono is working!" });
})

serve({
    port: 3000,
    fetch: app.fetch,
});

console.log('🚀 Server started on http://localhost:3000');
