import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import HotelApp from "@/components/hotel-app";
import { getStaffSession } from "@/lib/auth";

export default function Home() {
  return (
    <Suspense fallback={<main className="auth-loading">Checking your session…</main>}>
      <StaffEntry />
    </Suspense>
  );
}

async function StaffEntry() {
  await io();
  const session = await getStaffSession();
  if (session?.role === "manager") redirect("/manager");
  if (session?.role === "admin") redirect("/admin");

  return <HotelApp />;
}
