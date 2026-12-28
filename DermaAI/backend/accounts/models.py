from django.conf import settings
from django.db import models

class UserProfile(models.Model):
    SKIN_TONES = [
        ("", "Prefer not to say"), ("fair", "Fair"), ("light", "Light"),
        ("medium", "Medium"), ("olive", "Olive"), ("brown", "Brown"), ("deep", "Deep"),
    ]
    SKIN_TYPES = [
        ("", "Not specified"), ("normal", "Normal"), ("dry", "Dry"),
        ("oily", "Oily"), ("combination", "Combination"), ("sensitive", "Sensitive"),
    ]
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    age = models.PositiveSmallIntegerField(null=True, blank=True)
    skin_tone = models.CharField(max_length=20, choices=SKIN_TONES, blank=True)
    skin_type = models.CharField(max_length=20, choices=SKIN_TYPES, blank=True)
    city = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, default="South Africa")
    emergency_contact_name = models.CharField(max_length=120, blank=True)
    emergency_contact_phone = models.CharField(max_length=40, blank=True)
    emergency_contact_relationship = models.CharField(max_length=80, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profile: {self.user.username}"
