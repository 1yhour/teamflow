"use client";

import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

import { getAuthErrorMessage } from "../errors";

interface AuthResult {
  error: string | null;
}

interface SignUpResult extends AuthResult {
  emailConfirmationRequired: boolean;
}

interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

export type OAuthProvider = "google" | "github";

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signInWithOAuth: (
    provider: OAuthProvider,
    nextPath?: string,
  ) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<SignUpResult>;
  signOut: () => Promise<AuthResult>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const NOT_CONFIGURED_ERROR =
  "Authentication is unavailable until Supabase environment variables are configured.";

export function AuthProvider({ children }: { children: ReactNode }) {
  const isConfigured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(isConfigured);

  useEffect(() => {
    if (!isConfigured) {
      return;
    }

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [isConfigured]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (!isConfigured) {
        return { error: NOT_CONFIGURED_ERROR };
      }

      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      return { error: error ? getAuthErrorMessage(error) : null };
    },
    [isConfigured],
  );

  const signInWithOAuth = useCallback(
    async (
      provider: OAuthProvider,
      nextPath?: string,
    ): Promise<AuthResult> => {
      if (!isConfigured) {
        return { error: NOT_CONFIGURED_ERROR };
      }

      const supabase = createClient();
      const redirectTo = new URL("/auth/callback", window.location.origin);

      if (nextPath) {
        redirectTo.searchParams.set("next", nextPath);
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: redirectTo.toString() },
      });

      return { error: error ? getAuthErrorMessage(error) : null };
    },
    [isConfigured],
  );

  const signUp = useCallback(
    async ({
      fullName,
      email,
      password,
    }: SignUpInput): Promise<SignUpResult> => {
      if (!isConfigured) {
        return {
          error: NOT_CONFIGURED_ERROR,
          emailConfirmationRequired: false,
        };
      }

      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        return {
          error: getAuthErrorMessage(error),
          emailConfirmationRequired: false,
        };
      }

      // With email confirmation enabled, Supabase intentionally does not
      // reveal whether an address is already registered: it returns a fake
      // user with no identities instead of an error.
      if (data.user?.identities?.length === 0) {
        return {
          error:
            "An account with this email already exists. Try signing in instead.",
          emailConfirmationRequired: false,
        };
      }

      return {
        error: null,
        emailConfirmationRequired: !data.session,
      };
    },
    [isConfigured],
  );

  const signOut = useCallback(async (): Promise<AuthResult> => {
    if (!isConfigured) {
      return { error: NOT_CONFIGURED_ERROR };
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });

    return { error: error ? getAuthErrorMessage(error) : null };
  }, [isConfigured]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isConfigured,
      signIn,
      signInWithOAuth,
      signUp,
      signOut,
    }),
    [
      user,
      isLoading,
      isConfigured,
      signIn,
      signInWithOAuth,
      signUp,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
