import { APIError, betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";

export const auth = betterAuth({
  emailAndPassword: { enabled: true },
  advanced: { database: { joins: true } },
  database: prismaAdapter(prisma, {
    provider: "postgresql", // or "mysql", "sqlite", ...etc
  }),
  user: {
    additionalFields: {
      firstname: { type: "string", required: true },
      lastname: { type: "string", required: false },
      phone: { type: "string", required: true, unique: true },
      role: {
        type: ["user"],
        required: false,
        input: false,
        defaultValue: "user",
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const existingPhone = await prisma.user.findUnique({
            where: { phone: user.phone as string },
          });

          if (existingPhone) {
            throw new APIError("CONFLICT", {
              message:
                "Ce numéro de téléphone est déjà utilisé par un(e) autre utilisateur(rice)",
              code: "PHONE_ALREADY_EXISTS",
            });
          }
          return { data: user };
        },
      },
    },
  },
  plugins: [nextCookies()],
});
