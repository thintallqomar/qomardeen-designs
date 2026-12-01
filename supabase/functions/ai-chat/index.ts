import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handler } from "./handler.ts";

// Atlas: see handler.ts (request), prompt.ts (instructions and facts) and models.ts (Gemini -> Groq -> Claude chain).
serve(handler);
