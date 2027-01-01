
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  BellRing,
  CalendarDays,
  Check,
  CheckCheck,
  Clock,
  Heart,
  Wallet,
  Sparkles,
  Trash2,
  ArrowRight,
  CircleAlert,
  PackageCheck,
} from "lucide-react";
import "./Notifications.css";
import { readStorage, writeStorage } from "../utils/storage";

const STORAGE_KEY = "stylesync-notification-state";

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (dateKey) =>
  new Date(`${dateKey}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatPrice = (amount) =>
  `₹${(Number(amount) || 0).toLocaleString("en-IN")}`;

function Notifications() {
  const [calendarPlans] = useState(() => {
    const saved = readStorage("stylesync-outfit-calendar", {});
    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};
  });

  const [outfits] = useState(() => {
    const saved = readStorage("stylesync-outfits", []);
    return Array.isArray(saved) ? saved : [];
  });

  const [wishlist] = useState(() => {
    const saved = readStorage("stylesync-wishlist", []);
    return Array.isArray(saved) ? saved : [];
  });

  const [purchases] = useState(() => {
    const saved = readStorage("stylesync-purchases", []);
    return Array.isArray(saved) ? saved : [];
  });

  const [monthlyBudget] = useState(() =>
    Number(readStorage("stylesync-monthly-budget", 5000)) || 5000
  );

  const [notificationState, setNotificationState] = useState(() => {
    const saved = readStorage(STORAGE_KEY, {});
    const validState =
      saved && typeof saved === "object" && !Array.isArray(saved)
        ? saved
        : {};

    return {
      readIds: Array.isArray(validState.readIds) ? validState.readIds : [],
      dismissedIds: Array.isArray(validState.dismissedIds)
        ? validState.dismissedIds
        : [],
    };
  });

  const [activeTab, setActiveTab] = useState("All");

  useEffect(() => {
    writeStorage(STORAGE_KEY, notificationState);
  }, [notificationState]);

  const notifications = useMemo(() => {
    const result = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayKey = getDateKey(today);
    const currentMonth = todayKey.slice(0, 7);

    const getOutfit = (id) =>
      outfits.find(
        (outfit) => String(outfit.id) === String(id)
      );

    // Upcoming outfit reminders.
    Object.entries(calendarPlans).forEach(([dateKey, outfitId]) => {
      if (dateKey < todayKey) return;

      const planDate = new Date(`${dateKey}T12:00:00`);
      const daysAway = Math.round(
        (planDate.getTime() - today.getTime()) / 86400000
      );

      if (daysAway > 7) return;

      const outfit = getOutfit(outfitId);
      if (!outfit) return;

      const isToday = daysAway === 0;
      const isTomorrow = daysAway === 1;

      result.push({
        id: `outfit-${dateKey}-${outfitId}`,
        type: "outfit",
        category: "Outfit reminder",
        title: isToday
          ? "Your outfit is planned for today"
          : isTomorrow
            ? "Get ready for tomorrow"
            : "An outfit is coming up",
        description: `${outfit.name} is scheduled for ${formatDate(dateKey)}.`,
        dateLabel: formatDate(dateKey),
        icon: CalendarDays,
        link: "/outfit-calendar",
        linkLabel: "View calendar",
        timestamp: planDate.getTime(),
        priority: daysAway <= 1 ? "High" : "Medium",
      });
    });

    // High-priority wishlist reminders.
    wishlist
      .filter(
        (item) =>
          item.priority === "High" &&
          item.status !== "Acquired" &&
          !item.movedToWardrobe
      )
      .forEach((item) => {
        result.push({
          id: `wishlist-${item.id}`,
          type: "wishlist",
          category: "Shopping reminder",
          title: "A high-priority piece is waiting",
          description: `${item.name} is on your high-priority wishlist${
            item.price ? `, estimated at ${formatPrice(item.price)}` : ""
          }.`,
          dateLabel: item.createdAt
            ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })
            : "Wishlist",
          icon: Heart,
          link: "/wishlist",
          linkLabel: "View wishlist",
          timestamp: new Date(item.createdAt || 0).getTime(),
          priority: "High",
        });
      });

    // Monthly budget alerts.
    const monthlySpent = purchases
      .filter(
        (purchase) =>
          purchase.date?.slice(0, 7) === currentMonth
      )
      .reduce(
        (total, purchase) =>
          total + (Number(purchase.amount) || 0),
        0
      );

    const budgetPercentage =
      monthlyBudget > 0
        ? (monthlySpent / monthlyBudget) * 100
        : 0;

    if (monthlySpent > monthlyBudget) {
      result.push({
        id: `budget-over-${currentMonth}`,
        type: "budget",
        category: "Budget alert",
        title: "You've exceeded your monthly budget",
        description: `You've spent ${formatPrice(monthlySpent)} against a budget of ${formatPrice(monthlyBudget)}.`,
        dateLabel: "This month",
        icon: CircleAlert,
        link: "/budget-tracker",
        linkLabel: "Review spending",
        timestamp: Date.now(),
        priority: "High",
      });
    } else if (budgetPercentage >= 80) {
      result.push({
        id: `budget-warning-${currentMonth}`,
        type: "budget",
        category: "Budget reminder",
        title: "You're getting close to your budget",
        description: `${Math.round(budgetPercentage)}% of your monthly budget has been used.`,
        dateLabel: "This month",
        icon: Wallet,
        link: "/budget-tracker",
        linkLabel: "View budget",
        timestamp: Date.now(),
        priority: "Medium",
      });
    }

    // Wishlist items moved into the wardrobe.
    wishlist
      .filter((item) => item.movedToWardrobe)
      .forEach((item) => {
        result.push({
          id: `wardrobe-${item.id}`,
          type: "wardrobe",
          category: "Wardrobe update",
          title: "A new piece joined your wardrobe",
          description: `${item.name} has been added to your digital wardrobe.`,
          dateLabel: "Wardrobe",
          icon: PackageCheck,
          link: "/dashboard",
          linkLabel: "Explore wardrobe",
          timestamp: new Date(item.createdAt || 0).getTime(),
          priority: "Low",
        });
      });

    return result
      .filter(
        (item) => !notificationState.dismissedIds.includes(item.id)
      )
      .sort((a, b) => {
        const priority = {
          High: 1,
          Medium: 2,
          Low: 3,
        };

        return (
          priority[a.priority] - priority[b.priority] ||
          b.timestamp - a.timestamp
        );
      });
  }, [
    calendarPlans,
    outfits,
    wishlist,
    purchases,
    monthlyBudget,
    notificationState.dismissedIds,
  ]);

  // Update the unread notification count.
  useEffect(() => {
    const count = notifications.filter(
      (item) => !notificationState.readIds.includes(item.id)
    ).length;

    writeStorage("stylesync-unread-notification-count", count);

    window.dispatchEvent(
      new Event("stylesync-notification-count-change")
    );
  }, [notifications, notificationState.readIds]);

  const unreadCount = notifications.filter(
    (item) => !notificationState.readIds.includes(item.id)
  ).length;

  const visibleNotifications =
    activeTab === "Unread"
      ? notifications.filter(
          (item) => !notificationState.readIds.includes(item.id)
        )
      : notifications;

  const markAsRead = (id) => {
    setNotificationState((previous) => ({
      ...previous,
      readIds: previous.readIds.includes(id)
        ? previous.readIds
        : [...previous.readIds, id],
    }));
  };

  const markAllAsRead = () => {
    setNotificationState((previous) => ({
      ...previous,
      readIds: [
        ...new Set([
          ...previous.readIds,
          ...notifications.map((item) => item.id),
        ]),
      ],
    }));
  };

  const dismissNotification = (id) => {
    setNotificationState((previous) => ({
      ...previous,
      dismissedIds: [
        ...previous.dismissedIds,
        id,
      ],
    }));
  };

  const clearAll = () => {
    setNotificationState((previous) => ({
      ...previous,
      dismissedIds: [
        ...new Set([
          ...previous.dismissedIds,
          ...notifications.map((item) => item.id),
        ]),
      ],
    }));
  };

  const typeClass = (type) => `notification-icon ${type}`;

  return (
    <div className="notifications-page">
      <header className="notifications-header">
        <Link to="/dashboard" className="notifications-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <Link to="/" className="notifications-brand">
          StyleSync<span>.</span>
        </Link>

        <span className="notifications-header-label">
          <Sparkles size={15} />
          YOUR STYLE UPDATES
        </span>
      </header>

      <main className="notifications-main">
        <section className="notifications-hero">
          <div>
            <span className="notifications-eyebrow">
              <BellRing size={15} />
              YOUR PERSONAL NOTIFICATION CENTER
            </span>

            <h1>
              Stay in the <span>loop.</span>
            </h1>

            <p>
              Your outfit plans, shopping reminders, and wardrobe
              updates — all in one place.
            </p>
          </div>

          <div className="notifications-hero-art">
            <div className="notifications-hero-circle">
              <Bell size={52} />
              {unreadCount > 0 && (
                <span className="notifications-hero-count">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>
            <Sparkles className="notifications-sparkle" size={25} />
          </div>
        </section>

        <section className="notifications-summary">
          <article className="notification-summary-card">
            <span className="notification-summary-icon">
              <Bell size={19} />
            </span>
            <div>
              <strong>{notifications.length}</strong>
              <span>Total notifications</span>
            </div>
          </article>

          <article className="notification-summary-card">
            <span className="notification-summary-icon">
              <Clock size={19} />
            </span>
            <div>
              <strong>{unreadCount}</strong>
              <span>Unread updates</span>
            </div>
          </article>

          <article className="notification-summary-card">
            <span className="notification-summary-icon">
              <CheckCheck size={19} />
            </span>
            <div>
              <strong>{notifications.length - unreadCount}</strong>
              <span>Read updates</span>
            </div>
          </article>
        </section>

        <section className="notifications-content">
          <div className="notifications-section-heading">
            <div>
              <span className="notifications-eyebrow">
                YOUR ACTIVITY
              </span>
              <h2>Notifications</h2>
              <p>Updates created from your StyleSync activity.</p>
            </div>

            <div className="notification-actions">
              <button
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
              >
                <CheckCheck size={16} />
                Mark all read
              </button>

              <button
                onClick={clearAll}
                disabled={notifications.length === 0}
              >
                <Trash2 size={16} />
                Clear all
              </button>
            </div>
          </div>

          <div className="notifications-tabs">
            {["All", "Unread"].map((tab) => (
              <button
                key={tab}
                className={
                  activeTab === tab
                    ? "notification-tab active"
                    : "notification-tab"
                }
                onClick={() => setActiveTab(tab)}
              >
                {tab}
                {tab === "Unread" && unreadCount > 0 && (
                  <span>{unreadCount}</span>
                )}
              </button>
            ))}
          </div>

          {visibleNotifications.length > 0 ? (
            <div className="notification-list">
              {visibleNotifications.map((notification) => {
                const Icon = notification.icon;
                const isRead = notificationState.readIds.includes(
                  notification.id
                );

                return (
                  <article
                    key={notification.id}
                    className={`notification-card ${
                      isRead ? "is-read" : "is-unread"
                    }`}
                  >
                    <div className={typeClass(notification.type)}>
                      <Icon size={21} />
                    </div>

                    <div className="notification-card-content">
                      <div className="notification-card-meta">
                        <span>{notification.category}</span>
                        <span>{notification.dateLabel}</span>
                      </div>

                      <h3>{notification.title}</h3>
                      <p>{notification.description}</p>

                      <div className="notification-card-footer">
                        <Link
                          to={notification.link}
                          onClick={() => markAsRead(notification.id)}
                        >
                          {notification.linkLabel}
                          <ArrowRight size={14} />
                        </Link>

                        {!isRead && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                          >
                            <Check size={15} />
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="notification-card-side">
                      {!isRead && (
                        <span className="notification-unread-dot" />
                      )}
                      <button
                        onClick={() =>
                          dismissNotification(notification.id)
                        }
                        aria-label="Dismiss notification"
                        title="Dismiss"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="notifications-empty">
              <div className="notifications-empty-icon">
                <Bell size={35} />
              </div>
              <h3>
                {activeTab === "Unread"
                  ? "You're all caught up!"
                  : "It's quiet in here."}
              </h3>
              <p>
                {activeTab === "Unread"
                  ? "You've read all your current updates. Nice!"
                  : "Your outfit plans and shopping activity will show up here."}
              </p>
              <Link to="/outfit-calendar">
                Explore your calendar
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </section>

        <section className="notifications-footer-note">
          <span>
            <Sparkles size={21} />
          </span>
          <div>
            <strong>A little reminder goes a long way.</strong>
            <p>
              Notifications are generated from the information saved
              in your StyleSync account on this device.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Notifications;

