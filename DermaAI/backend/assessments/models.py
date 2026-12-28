from django.conf import settings
from django.db import models

class Assessment(models.Model):
    BODY_AREAS = [
        ("face", "Face"), ("scalp", "Scalp"), ("neck", "Neck"),
        ("chest", "Chest"), ("back", "Back"), ("arms", "Arms"),
        ("hands", "Hands"), ("legs", "Legs"), ("feet", "Feet"), ("other", "Other"),
    ]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="assessments")
    body_area = models.CharField(max_length=20, choices=BODY_AREAS)
    symptoms = models.TextField()
    duration = models.CharField(max_length=100, blank=True)
    itchiness = models.BooleanField(default=False)
    pain = models.BooleanField(default=False)
    fever = models.BooleanField(default=False)
    spreading = models.BooleanField(default=False)
    image = models.ImageField(upload_to="skin_assessments/%Y/%m/", blank=True, null=True)
    guidance = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Assessment {self.id} - {self.user.username}"
