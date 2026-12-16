"use client";

import { signOut } from "@/lib/api";

export function SignOutButton() {
  return (
    <button type="button" className="signout-btn" onClick={signOut}>
      Sign out
    </button>
  );
}
