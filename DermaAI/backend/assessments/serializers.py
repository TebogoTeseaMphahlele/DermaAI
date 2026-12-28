from rest_framework import serializers
from .models import Assessment

class AssessmentSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    class Meta:
        model = Assessment
        fields = (
            "id", "body_area", "symptoms", "duration", "itchiness", "pain",
            "fever", "spreading", "image", "image_url", "guidance", "created_at"
        )
        read_only_fields = ("id", "guidance", "created_at", "image_url")
    def get_image_url(self, obj):
        request = self.context.get("request")
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None
    def validate_image(self, image):
        if image:
            if image.size > 5 * 1024 * 1024:
                raise serializers.ValidationError("Image must be 5 MB or smaller.")
            if image.content_type not in ["image/jpeg", "image/png", "image/webp"]:
                raise serializers.ValidationError("Upload a JPG, PNG or WEBP image.")
        return image
