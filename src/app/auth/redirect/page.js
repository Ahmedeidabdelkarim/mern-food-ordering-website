"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AuthRedirectPage() {
  const { status } = useSession();
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }

    if (status !== "authenticated") {
      return;
    }

    let cancelled = false;

    async function redirectByRole() {
      try {
        const response = await fetch("/api/user-role");
        if (!response.ok) {
          throw new Error(`Role lookup failed with status ${response.status}`);
        }

        const { admin } = await response.json();
        if (!cancelled) {
          router.replace(admin ? "/menu-items" : "/menu");
        }
      } catch (error) {
        console.error("Post-login role redirect error:", error);
        if (!cancelled) {
          setError("We couldn't determine your account role. Please try again.");
        }
      }
    }

    redirectByRole();

    return () => {
      cancelled = true;
    };
  }, [status, router]);

  if (error) {
    return (
      <div className="text-center my-8 text-red-500">
        <p>{error}</p>
        <Link href="/login" className="underline">
          Return to login
        </Link>
      </div>
    );
  }

  return <div className="text-center my-8 text-gray-500">Checking your account...</div>;
}
