# Email utilities for local development
# This can be implemented with Django's email backend when needed

def send_email(subject, message, recipient_list):
    """
    Placeholder for email functionality
    For local development, just print the email details
    """
    print(f"Email would be sent:")
    print(f"Subject: {subject}")
    print(f"Message: {message}")
    print(f"Recipients: {recipient_list}")
    return {"status": "simulated"}