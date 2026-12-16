import type { Metadata } from "next";
import { Suspense } from "react";
import { Snow, TopBar } from "@/components/ui";
import { LoginCard } from "../login/LoginCard";

export const metadata: Metadata = { title: "Sign up · Secret Santa" };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <>
      <Snow />
      <main className="page page-narrow">
        <TopBar nav={[{ href: "/login", label: "Sign in" }]} />
        <div className="auth">
          <Suspense>
            <SignupBody searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function SignupBody({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const { as } = await searchParams;
  return <LoginCard initial={as === "staff" ? "staff" : "admin"} action="register" />;
}
