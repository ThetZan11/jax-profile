"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, PasswordInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchMe, loginOwner } from "@/lib/api";

export function LoginScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const meQuery = useQuery({
    queryKey: ["auth-me"],
    queryFn: fetchMe,
    retry: false,
    staleTime: 0,
  });

  useEffect(() => {
    if (meQuery.data) {
      router.replace("/dashboard");
    }
  }, [meQuery.data, router]);

  const login = useMutation({
    mutationFn: () => loginOwner({ email, password }),
    onSuccess: async (result) => {
      queryClient.setQueryData(["auth-me"], result.user);
      toast.success("Welcome back! Opening your dashboard.");
      router.replace("/dashboard");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Invalid email or password",
      );
    },
  });

  if (meQuery.isPending || meQuery.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-baloo text-muted-foreground">
        Checking session...
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-background font-baloo text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-20 dark:opacity-15"
        style={{
          background:
            "radial-gradient(circle at 18% 20%, var(--sunset-top), transparent 55%), radial-gradient(circle at 82% 80%, var(--sunset-bottom), transparent 55%)",
        }}
      />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>
        <ThemeToggle
          showLabel
          className="border border-border bg-card hover:bg-accent"
        />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
              <Sparkles className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl">
              Jax Studio Dashboard<span className="text-primary">.</span>
            </CardTitle>
            <CardDescription>
              Sign in as the portfolio owner to manage all content, projects,
              theme, and messages.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                login.mutate();
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="login-email">Owner Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yeyintzayyar2022@gmail.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <PasswordInput
                  id="login-password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>

              <Button
                type="submit"
                disabled={login.isPending}
                className="h-11 w-full rounded-xl text-base"
              >
                <Lock className="h-4 w-4" />
                {login.isPending ? "Signing in..." : "Sign in to Dashboard"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
