import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { ManagerApp } from "@/components/manager-app";
import { getStaffSession } from "@/lib/auth";

export default function ManagerPage() {
  return (
    <Suspense fallback={<main className="auth-loading">Checking your session…</main>}>
      <ManagerEntry />
    </Suspense>
  );
}

async function ManagerEntry() {
  await io();
  const session = await getStaffSession();
  if (!session) redirect("/");
  if (session.role === "admin") redirect("/admin");
  if (session.role !== "manager") redirect("/");

  return <ManagerApp email={session.email} />;
}
