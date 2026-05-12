import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import { createAdminClient } from '@/lib/supabase/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) return null

        const supabase = createAdminClient()
        const { data: authUser, error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        })

        if (error || !authUser.user) return null

        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.user.id)
          .single()

        if (!profile || !profile.is_active) return null

        return {
          id: profile.id,
          email: authUser.user.email!,
          name: profile.name,
          image: profile.avatar_url,
          role: profile.role,
          phone: profile.phone,
          points: profile.points,
          membership_level: profile.membership_level,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = (user as any).role
        token.phone = (user as any).phone
        token.points = (user as any).points
        token.membership_level = (user as any).membership_level
      }
      if (trigger === 'update' && session) {
        token.name = session.name
        token.phone = session.phone
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
        ;(session.user as any).role = token.role
        ;(session.user as any).phone = token.phone
        ;(session.user as any).points = token.points
        ;(session.user as any).membership_level = token.membership_level
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: { strategy: 'jwt' },
  secret: process.env.AUTH_SECRET,
})
