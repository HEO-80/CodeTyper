// src/app/api/auth/[...nextauth]/route.js
import NextAuth            from "next-auth";
import GoogleProvider      from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt              from "bcryptjs";
import { connectDB }       from "@/lib/mongodb";
import User                from "@/lib/models/User";
 
// Busca al usuario de Google y lo crea si aún no existe.
async function findOrCreateGoogleUser({ name, email, image }) {
  const existing = await User.findOne({ email });
  if (existing) return existing;
  try {
    return await User.create({
      name: name || email.split("@")[0],
      email,
      image,
      provider: "google",
    });
  } catch (err) {
    // Otra petición simultánea lo acaba de crear (email duplicado)
    if (err?.code === 11000) return User.findOne({ email });
    throw err;
  }
}

// Los tokens antiguos no guardan el proveedor: el id de Google son solo dígitos
// y el de MongoDB tiene 24 caracteres.
const isGoogleToken = (token) =>
  token.provider ? token.provider === "google" : /^\d{1,23}$/.test(token.sub ?? "");

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
 
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email:    { label: "Email",    type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          await connectDB();
          const user = await User.findOne({ email: credentials.email });
          if (!user || !user.password) return null;
          const valid = await bcrypt.compare(credentials.password, user.password);
          if (!valid) return null;
          return {
            id:    user._id.toString(),
            name:  user.name,
            email: user.email,
            image: user.image,
          };
        } catch (err) {
          console.error("Credentials error:", err);
          return null;
        }
      },
    }),
  ],
 
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          await connectDB();
          await findOrCreateGoogleUser(user);
        } catch (err) {
          console.error("Google signIn DB error:", err);
          // Permitir login aunque falle el guardado en DB: jwt() lo reintenta
        }
      }
      return true;
    },
 
    async jwt({ token, account }) {
      if (account) token.provider = account.provider;
      // Si Mongo falló al iniciar sesión, el token se quedó sin id: se vuelve a
      // intentar en cada petición hasta conseguirlo.
      if (token.email && !token.id) {
        try {
          await connectDB();
          const dbUser = isGoogleToken(token)
            ? await findOrCreateGoogleUser({ name: token.name, email: token.email, image: token.picture })
            : await User.findOne({ email: token.email });
          if (dbUser) token.id = dbUser._id.toString();
        } catch (err) {
          console.error("JWT DB error:", err);
        }
      }
      return token;
    },
 
    async session({ session, token }) {
      if (token?.id) session.user.id = token.id;
      return session;
    },
  },
 
  pages:   { signIn: "/", error: "/" },
  session: { strategy: "jwt" },
  secret:  process.env.NEXTAUTH_SECRET,
};
 
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };