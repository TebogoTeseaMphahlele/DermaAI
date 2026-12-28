import requests
from django.conf import settings
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Assessment
from .serializers import AssessmentSerializer
from .services import create_safe_guidance

class AssessmentListCreateView(generics.ListCreateAPIView):
    serializer_class = AssessmentSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        return Assessment.objects.filter(user=self.request.user)
    def get_serializer_context(self):
        return {"request": self.request}
    def perform_create(self, serializer):
        guidance = create_safe_guidance(serializer.validated_data)
        serializer.save(user=self.request.user, guidance=guidance)

class AssessmentDetailView(generics.RetrieveAPIView):
    serializer_class = AssessmentSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        return Assessment.objects.filter(user=self.request.user)
    def get_serializer_context(self):
        return {"request": self.request}

class WeatherView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        try:
            lat = float(request.query_params.get("latitude"))
            lon = float(request.query_params.get("longitude"))
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                return Response({"error": "Coordinates are out of range."}, status=400)
            response = requests.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lat, "longitude": lon,
                    "current": "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code",
                    "daily": "uv_index_max",
                    "timezone": "auto",
                },
                timeout=8,
            )
            response.raise_for_status()
            data = response.json()
            return Response({
                "current": data.get("current", {}),
                "uv_index_max": (data.get("daily", {}).get("uv_index_max") or [None])[0],
                "timezone": data.get("timezone"),
                "source": "Open-Meteo",
            })
        except (TypeError, ValueError):
            return Response({"error": "Provide valid latitude and longitude."}, status=400)
        except requests.RequestException:
            return Response({"error": "Weather service is temporarily unavailable."}, status=502)


class AdminOverviewView(APIView):
    """Staff-only overview without exposing patient photographs or symptom text."""
    permission_classes = [IsAuthenticated]
    def get(self, request):
        if not request.user.is_staff:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Administrator access is required.")
        from django.contrib.auth import get_user_model
        User = get_user_model()
        return Response({
            "users": User.objects.count(),
            "assessments": Assessment.objects.count(),
            "urgent_assessments": Assessment.objects.filter(guidance__urgency="urgent").count(),
            "prompt_assessments": Assessment.objects.filter(guidance__urgency="prompt").count(),
            "recent_assessments": [{"id": a.id, "username": a.user.username, "urgency": a.guidance.get("urgency", "routine"), "created_at": a.created_at, "body_area": a.body_area} for a in Assessment.objects.select_related("user")[:10]],
        })
