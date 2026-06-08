package com.bugtracker.service;

import com.bugtracker.entity.Notification;
import com.bugtracker.entity.User;

import java.util.List;

public interface NotificationService {
    Notification sendNotification(User recipient, String message);
    List<Notification> getNotificationsForUser(Long userId);
    void markAsRead(Long notificationId);
    void markAllAsRead(Long userId);
}
