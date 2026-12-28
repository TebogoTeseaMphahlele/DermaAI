from django.urls import path
from .views import AssessmentListCreateView, AssessmentDetailView, WeatherView, AdminOverviewView

urlpatterns = [
    path("assessments/", AssessmentListCreateView.as_view(), name="assessment-list-create"),
    path("assessments/<int:pk>/", AssessmentDetailView.as_view(), name="assessment-detail"),
    path("weather/", WeatherView.as_view(), name="weather"),
    path("admin-overview/", AdminOverviewView.as_view(), name="admin-overview"),
]
