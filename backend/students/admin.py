from django.contrib import admin
from .models import Student


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = (
        "enrollment_id",
        "full_name",
        "department",
        "academic_year",
        "semester",
        "cgpa",
        "attendance_percentage",
        "status",
    )
    list_filter = ("department", "academic_year", "status", "gender")
    search_fields = ("full_name", "email", "enrollment_id", "course")
    ordering = ("-created_at",)
    readonly_fields = ("created_at", "updated_at")
