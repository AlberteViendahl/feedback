import { defineApp } from "convex/server";
import { v } from "convex/values";
import auth from "@convex-dev/auth/convex.config.js";
import authEmail from "@convex-dev/auth/components/email/convex.config.js";
import resend from "@convex-dev/resend/convex.config.js";

// The deployment's env variables, read typed as `env.X` from ./_generated/server.
const app = defineApp({
  env: {
    RESEND_API_KEY: v.string(),
    SENDER_EMAIL: v.string(),
    SENDER_NAME: v.optional(v.string()),
    SITE_URL: v.optional(v.string()),
  },
});

app.use(auth);
app.use(authEmail); // Sign-in links and verified email addresses
app.use(resend); // Sends the emails

export default app;
