from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AnalyticsView,
    AttendanceView,
    DashboardView,
    InsightsView,
    StudentViewSet,
)

router = DefaultRouter()
router.register(r"students", StudentViewSet, basename="student")

urlpatterns = [
    path("", include(router.urls)),
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("analytics/", AnalyticsView.as_view(), name="analytics"),
    path("insights/", InsightsView.as_view(), name="insights"),
    path("attendance/", AttendanceView.as_view(), name="attendance"),
]
