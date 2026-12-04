"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { ManagerDashboard } from "@/components/hotel-pages";
import {
  properties,
  type ActivityItem,
  type HousekeepingTask,
  type PaymentRecord,
  type Reservation,
  type RoomItem,
} from "@/components/hotel-data";
import { apiRequest } from "@/lib/api-client";

function fetchManagerData() {
  return Promise.all([
    apiRequest<Reservation[]>("/api/reservations"),
    apiRequest<RoomItem[]>("/api/rooms"),
    apiRequest<HousekeepingTask[]>("/api/housekeeping"),
    apiRequest<PaymentRecord[]>("/api/payments"),
    apiRequest<ActivityItem[]>("/api/activities"),
  ]);
}

type ManagerData = Awaited<ReturnType<typeof fetchManagerData>>;

export function ManagerApp({ email }: { email: string }) {
  const router = useRouter();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const receiveData = useCallback((data: ManagerData) => {
    const [
      nextReservations,
      nextRooms,
      nextTasks,
      nextPayments,
      nextActivities,
    ] = data;
    setReservations(nextReservations);
    setRooms(nextRooms);
    setTasks(nextTasks);
    setPayments(nextPayments);
    setActivities(nextActivities);
  }, []);

  const loadData = useCallback(async () => {
    try {
      receiveData(await fetchManagerData());
      setError(null);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load the Manager dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, [receiveData]);

  useEffect(() => {
    let active = true;
    fetchManagerData()
      .then((data) => {
        if (!active) return;
        receiveData(data);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load the Manager dashboard.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [receiveData]);

  const signOut = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } catch (signOutError) {
      setError(
        signOutError instanceof Error
          ? signOutError.message
          : "Could not sign out.",
      );
    }
  };

  const retryLoad = () => {
    setLoading(true);
    setError(null);
    void loadData();
  };

  return (
    <div className="manager-route-shell">
      <header className="manager-route-header">
        <Link className="brand manager-route-brand" href="/" aria-label="Cortevas home">
          <span className="brand-mark">C</span>
          <span>
            <strong>CORTEVAS</strong>
            <small>MANAGEMENT</small>
          </span>
        </Link>
        <div className="manager-route-account">
          <span className="avatar manager-avatar" aria-hidden="true">M</span>
          <span className="manager-route-identity">
            <strong>{email}</strong>
            <small>Manager · Read-only</small>
          </span>
          <button
            aria-label="Sign out"
            className="icon-button"
            onClick={() => void signOut()}
            title="Sign out"
            type="button"
          >
            <Icon name="logout" size={17} />
          </button>
        </div>
      </header>

      <main className="manager-route-content">
        {loading ? (
          <div className="auth-loading" role="status">
            Loading Manager dashboard…
          </div>
        ) : error ? (
          <section className="panel manager-route-error" role="alert">
            <h1>Could not load Manager dashboard</h1>
            <p>{error}</p>
            <div className="dialog-actions">
              <button
                className="button button-secondary"
                onClick={() => void signOut()}
                type="button"
              >
                Sign out
              </button>
              <button
                className="button button-primary"
                onClick={retryLoad}
                type="button"
              >
                Try again
              </button>
            </div>
          </section>
        ) : (
          <ManagerDashboard
            activities={activities}
            payments={payments}
            property={properties[0]}
            reservations={reservations}
            rooms={rooms}
            tasks={tasks}
          />
        )}
      </main>
    </div>
  );
}
