import { X } from "lucide-react";
import { useNotification } from "../contexts/NotificationContext";

const NotificationSystem = () => {
  const { notifications, removeNotification } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div className="notifications">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`notification ${notification.type} ${notification.persistent ? "persistent" : ""}`}
        >
          <div className="notification-content">
            <span className="notification-message">{notification.message}</span>

            {notification.action && (
              <button
                className="notification-action"
                onClick={() => {
                  notification.action();
                  removeNotification(notification.id);
                }}
              >
                {notification.actionText}
              </button>
            )}
          </div>

          <button
            className="notification-close"
            onClick={() => removeNotification(notification.id)}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationSystem;
