"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import type { NotificationItem } from "@/components/hotel-data";

export function NotificationsBell({
  notifications,
  readOnly = false,
  onMarkOneRead,
  onMarkAllRead,
  onClearRead,
}: {
  notifications: NotificationItem[];
  readOnly?: boolean;
  onMarkOneRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  onClearRead?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const readCount = notifications.length - unreadCount;

  return (
    <div className="notification-wrapper" ref={wrapperRef}>
      <button
        aria-expanded={open}
        aria-label="Notifications"
        className="icon-button"
        onClick={() => setOpen((prev) => !prev)}
        type="button"
      >
        <Icon name="bell" size={18} />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </button>

      {open && (
        <div
          aria-label="Notifications"
          className="notifications-popover"
          role="region"
        >
          <div className="notifications-header">
            <span className="notifications-title">
              <strong>Notifications</strong>
              {unreadCount > 0 && (
                <span className="notif-unread-pill">{unreadCount}</span>
              )}
            </span>

            {!readOnly && (
              <div className="notifications-actions">
                {unreadCount > 0 && onMarkAllRead && (
                  <button
                    className="text-button"
                    onClick={onMarkAllRead}
                    type="button"
                  >
                    Mark all read
                  </button>
                )}
                {readCount > 0 && onClearRead && (
                  <button
                    className="notif-clear-btn"
                    onClick={onClearRead}
                    type="button"
                  >
                    Clear read
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="notifications-list">
            {notifications.length === 0 ? (
              <div className="notifications-empty">
                <span className="notifications-empty-icon">
                  <Icon name="check" size={16} />
                </span>
                <strong>All caught up</strong>
                <span>No notifications right now.</span>
              </div>
            ) : (
              notifications.map((n) =>
                !readOnly && n.unread && onMarkOneRead ? (
                  <button
                    className="notification-item unread"
                    key={n.id}
                    onClick={() => onMarkOneRead(n.id)}
                    title="Mark as read"
                    type="button"
                  >
                    <span className="notification-dot" />
                    <span className="notification-copy">
                      <span className="notification-top">
                        <strong>{n.title}</strong>
                        <small>{n.time}</small>
                      </span>
                      <span className="notification-detail">{n.detail}</span>
                    </span>
                  </button>
                ) : (
                  <div
                    className={`notification-item ${n.unread ? "unread" : ""}`}
                    key={n.id}
                  >
                    <span className="notification-dot" />
                    <div className="notification-copy">
                      <div className="notification-top">
                        <strong>{n.title}</strong>
                        <small>{n.time}</small>
                      </div>
                      <p className="notification-detail">{n.detail}</p>
                    </div>
                  </div>
                ),
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
