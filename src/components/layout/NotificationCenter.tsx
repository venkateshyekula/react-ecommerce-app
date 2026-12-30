import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { useCustomToast } from "../../context/useCustomToast";
import { notificationService } from "../../services/notificationService";
import type {
  AppNotification,
  NotificationAudienceRole,
  NotificationType,
} from "../../types/notification";
import {
  confirmBulkDelete,
  confirmDelete,
} from "../../utils/deleteConfirmationUtils";
import notificationBell from "../../assets/notification_bell.svg";
import "./NotificationCenter.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const ReceiptIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21V3z" />
    <line x1="8.5" y1="8" x2="15.5" y2="8" />
    <line x1="8.5" y1="12" x2="15.5" y2="12" />
    <line x1="8.5" y1="16" x2="12.5" y2="16" />
  </svg>
);

const CreditCardIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2.5" y="5" width="19" height="14" rx="2" />
    <line x1="2.5" y1="10" x2="21.5" y2="10" />
    <line x1="6.5" y1="15" x2="10.5" y2="15" />
  </svg>
);

const RefundIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <polyline points="3 3 3 8 8 8" />
  </svg>
);

const ReturnIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="9 14 4 9 9 4" />
    <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
  </svg>
);

const TagIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
    <circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const HeadsetIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 13a8 8 0 0 1 16 0" />
    <rect x="3" y="13" width="4" height="6" rx="1" />
    <rect x="17" y="13" width="4" height="6" rx="1" />
  </svg>
);

const StarIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="12 2.5 15.1 8.8 22 9.8 17 14.6 18.2 21.5 12 18.2 5.8 21.5 7 14.6 2 9.8 8.9 8.8 12 2.5" />
  </svg>
);

const BoxIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 8.5l-9-5-9 5v7l9 5 9-5v-7z" />
    <polyline points="3.3 8.7 12 13.5 20.7 8.7" />
    <line x1="12" y1="13.5" x2="12" y2="20.5" />
  </svg>
);

const BellIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
    <path d="M13.7 20a2 2 0 0 1-3.4 0" />
  </svg>
);

const BellSlashIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M13.7 20a2 2 0 0 1-3.4 0" />
    <path d="M18.6 13A17.9 17.9 0 0 1 18 8" />
    <path d="M6.3 6.3A6 6 0 0 0 6 8c0 7-3 8-3 8h13" />
    <path d="M18 8a6 6 0 0 0-9.3-5" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);

const TrashIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

const renderNotificationIcon = (category?: NotificationType) => {
  switch (category) {
    case "ORDER":
      return <ReceiptIcon />;
    case "PAYMENT":
      return <CreditCardIcon />;
    case "REFUND":
      return <RefundIcon />;
    case "RETURN":
      return <ReturnIcon />;
    case "PROMOTION":
      return <TagIcon />;
    case "SUPPORT":
      return <HeadsetIcon />;
    case "REVIEW":
      return <StarIcon />;
    case "INVENTORY":
      return <BoxIcon />;
    case "SYSTEM":
    default:
      return <BellIcon />;
  }
};

/* ==========================================================================
   Helpers
   ========================================================================== */

const getSeverityClass = (type: AppNotification["type"]): string => {
  switch (type) {
    case "SUCCESS":
      return "mnc-item-icon--success";
    case "WARNING":
      return "mnc-item-icon--warning";
    case "DANGER":
      return "mnc-item-icon--danger";
    case "INFO":
    default:
      return "mnc-item-icon--info";
  }
};

const getNotificationRoute = (notification: AppNotification): string | null => {
  return notification.route ?? notification.link ?? null;
};

const formatNotificationDate = (value: string): string => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
};

// Matches NotificationAudienceRole in src/types/notification.ts.
// Agent roles (PICKUP_AGENT, DELIVERY_AGENT, LOGISTICS_AGENT, WAREHOUSE_AGENT)
// do not have a shared audienceRole in NotificationAudienceRole yet, so they
// still receive their direct userId notifications safely.
const getCurrentUserRole = (
  role?: string,
): NotificationAudienceRole | undefined => {
  if (
    role === "CUSTOMER" ||
    role === "ADMIN" ||
    role === "SELLER" ||
    role === "SUPPORT"
  ) {
    return role;
  }

  return undefined;
};

/* ==========================================================================
   Component
   ========================================================================== */

const NotificationCenter = () => {
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useCustomToast();
  const navigate = useNavigate();

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const activeLoadControllerRef = useRef<AbortController | null>(null);
  const panelId = useId();

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const unreadCount = useMemo(() => {
    return notifications.filter((notification) => !notification.isRead).length;
  }, [notifications]);

  const personalNotificationsCount = useMemo(() => {
    if (!currentUser) {
      return 0;
    }

    return notifications.filter(
      (notification) => notification.userId === currentUser.id,
    ).length;
  }, [currentUser, notifications]);

  const loadNotifications = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      activeLoadControllerRef.current?.abort();
      activeLoadControllerRef.current = null;
      setNotifications([]);
      setIsLoading(false);
      return;
    }

    activeLoadControllerRef.current?.abort();
    const controller = new AbortController();
    activeLoadControllerRef.current = controller;

    try {
      setIsLoading(true);

      const result = await notificationService.getVisibleNotificationsForUser({
        userId: currentUser.id,
        role: getCurrentUserRole(currentUser.role),
      });

      if (controller.signal.aborted) {
        return;
      }

      setNotifications(result);
    } catch {
      if (controller.signal.aborted) {
        return;
      }

      showToast(
        "Notifications unavailable",
        "Unable to load notifications right now.",
        "danger",
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [currentUser, showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      void loadNotifications();
    } else {
      activeLoadControllerRef.current?.abort();
      activeLoadControllerRef.current = null;
      setNotifications([]);
      setIsOpen(false);
      setIsLoading(false);
    }

    return () => {
      activeLoadControllerRef.current?.abort();
    };
  }, [isAuthenticated, loadNotifications]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleToggle = (): void => {
    const nextOpenState = !isOpen;

    setIsOpen(nextOpenState);

    if (nextOpenState) {
      void loadNotifications();
    }
  };

  const handleNotificationClick = async (
    notification: AppNotification,
  ): Promise<void> => {
    try {
      if (!notification.isRead) {
        const updatedNotification = await notificationService.markAsRead(
          notification.id,
        );

        setNotifications((previousNotifications) =>
          previousNotifications.map((existingNotification) =>
            existingNotification.id === updatedNotification.id
              ? updatedNotification
              : existingNotification,
          ),
        );
      }

      setIsOpen(false);

      const route = getNotificationRoute(notification);

      if (route) {
        navigate(route);
      }
    } catch {
      showToast("Unable to update notification", "Please try again.", "danger");
    }
  };

  const handleMarkAllAsRead = async (): Promise<void> => {
    try {
      await notificationService.markAllAsRead(notifications);

      setNotifications((previousNotifications) =>
        previousNotifications.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      showToast(
        "Notifications updated",
        "All notifications marked as read.",
        "success",
      );
    } catch {
      showToast(
        "Unable to update notifications",
        "Please try again.",
        "danger",
      );
    }
  };

  const handleDeleteNotification = async (
    notificationId: string,
  ): Promise<void> => {
    const confirmed = confirmDelete({
      entityLabel: "Notification",
      entityId: notificationId,
    });

    if (!confirmed) {
      return;
    }

    try {
      await notificationService.deleteNotification(notificationId);

      setNotifications((previousNotifications) =>
        previousNotifications.filter(
          (notification) => notification.id !== notificationId,
        ),
      );

      showToast(
        "Notification deleted",
        "The notification has been removed successfully.",
        "success",
      );
    } catch {
      showToast(
        "Unable to delete notification",
        "Please make sure JSON Server is running and try again.",
        "danger",
      );
    }
  };

  // Deletes only the current user's personal notifications (userId) so shared
  // role-wide (audienceRole) notifications are not wiped for other users.
  const handleClearAll = async (): Promise<void> => {
    if (!currentUser || personalNotificationsCount === 0) {
      return;
    }

    const confirmed = confirmBulkDelete({
      entityLabel: "personal notifications",
      count: personalNotificationsCount,
    });

    if (!confirmed) {
      return;
    }

    try {
      await notificationService.deleteAllByUserId(currentUser.id);

      setNotifications((previousNotifications) =>
        previousNotifications.filter(
          (notification) => notification.userId !== currentUser.id,
        ),
      );

      showToast(
        "Notifications cleared",
        "All personal notifications were removed.",
        "success",
      );
    } catch {
      showToast("Unable to clear notifications", "Please try again.", "danger");
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="mnc-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="mnc-toggle-btn"
        onClick={handleToggle}
        aria-label={isOpen ? "Close notifications" : "Open notifications"}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls={panelId}
      >
        <img
          src={notificationBell}
          alt=""
          aria-hidden="true"
          className="mnc-icon-img"
          width="22"
          height="22"
        />

        {unreadCount > 0 ? (
          <span className="mnc-badge">{unreadCount}</span>
        ) : null}
      </button>

      {isOpen ? (
        <div
          id={panelId}
          role="region"
          aria-label="Notifications"
          className="mnc-dropdown"
        >
          <div className="mnc-dropdown-header">
            <div>
              <h6 className="mnc-title">Notifications</h6>
              <p className="mnc-subtitle">
                {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
              </p>
            </div>

            <button
              type="button"
              className="mnc-action-link"
              disabled={unreadCount === 0 || isLoading}
              onClick={() => void handleMarkAllAsRead()}
            >
              Mark all read
            </button>
          </div>

          <div className="mnc-dropdown-body">
            {isLoading ? (
              <div className="mnc-state mnc-state--loading">
                <div className="mnc-spinner" role="status">
                  <span className="mnc-sr-only">Loading...</span>
                </div>
                <span>Loading notifications...</span>
              </div>
            ) : notifications.length === 0 ? (
              <div className="mnc-state">
                <span className="mnc-empty-icon">
                  <BellSlashIcon />
                </span>
                <p className="mnc-empty-text">No notifications found.</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const route = getNotificationRoute(notification);
                const isPersonal = notification.userId === currentUser?.id;

                return (
                  <div
                    key={notification.id}
                    className={`mnc-item${notification.isRead ? "" : " is-unread"}`}
                  >
                    <button
                      type="button"
                      className="mnc-item-main"
                      onClick={() => void handleNotificationClick(notification)}
                    >
                      <span
                        className={`mnc-item-icon ${getSeverityClass(notification.type)}`}
                      >
                        {renderNotificationIcon(notification.category)}
                      </span>

                      <span className="mnc-item-content">
                        <strong className="mnc-item-title">
                          {notification.title}
                        </strong>

                        <small className="mnc-item-message">
                          {notification.message}
                        </small>

                        <span className="mnc-item-meta">
                          <span className="mnc-time">
                            {formatNotificationDate(notification.createdAt)}
                          </span>

                          {notification.category ? (
                            <span className="mnc-category-badge">
                              {notification.category.replace(/_/g, " ")}
                            </span>
                          ) : null}
                        </span>

                        {route ? (
                          <span className="mnc-sr-only">Opens {route}</span>
                        ) : null}
                      </span>
                    </button>

                    {isPersonal ? (
                      <button
                        type="button"
                        className="mnc-delete-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          void handleDeleteNotification(notification.id);
                        }}
                        aria-label="Delete notification"
                      >
                        <TrashIcon />
                      </button>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>

          {personalNotificationsCount > 0 && !isLoading ? (
            <div className="mnc-dropdown-footer">
              <button
                type="button"
                className="mnc-clear-all-btn"
                onClick={() => void handleClearAll()}
              >
                Clear personal notifications
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default NotificationCenter;