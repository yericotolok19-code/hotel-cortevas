import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { AdminApp } from "@/components/admin-app";
import { getStaffSession } from "@/lib/auth";

export default function AdminPage() {
  return (
    <Suspense fallback={<main className="auth-loading">Checking admin session…</main>}>
      <AdminEntry />
    </Suspense>
  );
}

async function AdminEntry() {
  await io();
  const session = await getStaffSession();
  if (!session) redirect("/");
  if (session.role === "manager") redirect("/manager");
  if (session.role !== "admin") redirect("/");

  return <AdminApp email={session.email} />;
}
