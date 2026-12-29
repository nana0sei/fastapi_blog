"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useProgress } from "react-transition-progress";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserForm } from "@/features/users/components/user-form";

import { LoginForm } from "./login-form";

type AuthMode = "sign-in" | "sign-up";

/** Full-page versions, for direct links and the password reset flow */
const PAGES: Record<AuthMode, string> = {
  "sign-in": "/login",
  "sign-up": "/users/new",
};

const COPY: Record<AuthMode, { title: string; description: string }> = {
  "sign-in": { title: "Sign in", description: "Welcome back to Logs." },
  "sign-up": {
    title: "Create account",
    description: "Join Logs and start sharing your reviews.",
  },
};

const AuthDialogContext = createContext<((mode: AuthMode) => void) | null>(
  null,
);

/** Returns a function that opens the sign-in or sign-up dialog */
export function useAuthDialog() {
  const openAuth = useContext(AuthDialogContext);
  if (!openAuth) {
    throw new Error("useAuthDialog must be used inside AuthDialogProvider");
  }
  return openAuth;
}

/**
 * Holds the one auth dialog. Signing in leaves you on the page you were on,
 * which updates itself through `useCurrentUser`.
 */
export function AuthDialogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const startProgress = useProgress();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("sign-in");

  const openAuth = useCallback(
    (next: AuthMode) => {
      // Already on a full-page form: switch pages instead of stacking a second form on it
      if (Object.values(PAGES).includes(window.location.pathname)) {
        startTransition(() => {
          startProgress();
          router.push(PAGES[next]);
        });
        return;
      }
      setMode(next);
      setOpen(true);
    },
    [router, startProgress],
  );

  const close = () => setOpen(false);

  return (
    <AuthDialogContext.Provider value={openAuth}>
      {children}
      <Dialog
        open={open}
        onOpenChange={(next) => {
          // Closing unmounts the form, and sign-up still has to sign in after its first request
          if (!next && queryClient.isMutating() > 0) return;
          setOpen(next);
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 sm:max-w-md sm:p-8">
          <DialogHeader>
            <DialogTitle className="text-3xl tracking-tight">
              {COPY[mode].title}
            </DialogTitle>
            <DialogDescription className="text-base">
              {COPY[mode].description}
            </DialogDescription>
          </DialogHeader>
          {mode === "sign-in" ? (
            <LoginForm
              onSignedIn={close}
              onSignUp={() => setMode("sign-up")}
              onForgotPassword={close}
            />
          ) : (
            <UserForm
              onSignedUp={close}
              onSignIn={() => setMode("sign-in")}
            />
          )}
        </DialogContent>
      </Dialog>
    </AuthDialogContext.Provider>
  );
}

/** A button that opens the auth dialog; usable from server components */
export function AuthButton({
  mode,
  ...props
}: { mode: AuthMode } & Omit<
  React.ComponentProps<typeof Button>,
  "onClick" | "asChild" | "type"
>) {
  const openAuth = useAuthDialog();
  return <Button type="button" onClick={() => openAuth(mode)} {...props} />;
}
