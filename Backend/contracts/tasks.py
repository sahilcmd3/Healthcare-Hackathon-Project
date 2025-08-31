# Local tasks - no background processing for now
# This file can be expanded later when adding background task functionality

def send_reminder_email(subject, message, recipient_list):
    """
    Placeholder for email reminder functionality
    Can be implemented with Django's email backend when needed
    """
    print(f"Email reminder: {subject} to {recipient_list}")
    return True

def send_notification(title, message):
    """
    Placeholder for notification functionality
    Can be implemented when notification system is needed
    """
    print(f"Notification: {title} - {message}")
    return True