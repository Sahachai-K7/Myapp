import { Elysia, t } from "elysia";
import { swagger } from "@elysiajs/swagger";
import { jwt } from "@elysiajs/jwt";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET)
  throw new Error("JWT_SECRET is not set in environment variables");

const app = new Elysia();

app
  .use(
    jwt({
      name: "jwt",
      secret: JWT_SECRET,
    }),
  )
  .use(swagger())
  // jwtsign
  .get("/sign/:name", async ({ jwt, params: { name }, cookie: { auth } }) => {
    const value = await jwt.sign({ name });

    auth.set({
      value,
      httpOnly: true,
      maxAge: 7 * 86400,
      path: "/profile",
    });

    return `Sign in as ${value}`;
  })
  .get(
    "/profile",
    async ({ jwt, status, cookie: { auth } }) => {
      const profile = await jwt.verify(auth.value);
      if (!profile) return status(401, "Unauthorized");
      return `Hello ${profile.name}`;
    },
    {
      cookie: t.Cookie({
        auth: t.String(),
      }),
    },
  )
  //ลองทำ สมัคร
  .post("/signup", () => {})
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
