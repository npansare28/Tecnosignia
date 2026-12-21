"""
URL configuration for StudentSphere backend.
"""
from django.contrib import admin
from django.urls import include, path
from django.http import JsonResponse


def api_health_check(request):
    return JsonResponse({"status": "ok", "service": "StudentSphere API"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", api_health_check, name="api-health"),
    path("api/", include("students.urls")),
]
