import Notification from "../model/NotificationModel.js";

// Utility function to create a notification (to be used in other controllers)
export const createNotification = async (message, type = "OTHER") => {
  try {
    const newNotification = new Notification({
      message,
      type,
    });
    await newNotification.save();
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
};

// GET all notifications (sorted by latest)
export const getAllNotifications = async (req, res) => {
  try {
    // Fetch latest 50 notifications
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch notifications", error: error.message });
  }
};

// Mark a specific notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );
    
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).json({ message: "Failed to mark as read", error: error.message });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    res.status(200).json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Failed to mark all as read", error: error.message });
  }
};

// Clear (Delete) all notifications
export const clearAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({});
    res.status(200).json({ message: "All notifications cleared successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to clear notifications", error: error.message });
  }
};
