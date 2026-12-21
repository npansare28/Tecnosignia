from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Student
from .serializers import StudentDetailSerializer, StudentSerializer
from .services import (
    build_analytics_data,
    build_attendance_data,
    build_dashboard_data,
    build_student_insights,
)


class StudentViewSet(viewsets.ModelViewSet):
    """
    Complete CRUD REST API for managing Student records.
    Supports searching, filtering, sorting, and pagination.
    """

    queryset = Student.objects.all()
    serializer_class = StudentSerializer

    ALLOWED_ORDERINGS = {
        "full_name": "full_name",
        "-full_name": "-full_name",
        "admission_date": "admission_date",
        "-admission_date": "-admission_date",
        "cgpa": "cgpa",
        "-cgpa": "-cgpa",
        "attendance_percentage": "attendance_percentage",
        "-attendance_percentage": "-attendance_percentage",
        "created_at": "created_at",
        "-created_at": "-created_at",
    }

    def get_serializer_class(self):
        if self.action == "retrieve":
            return StudentDetailSerializer
        return StudentSerializer

    def get_queryset(self):
        qs = Student.objects.all()
        params = self.request.query_params

        search = params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(full_name__icontains=search)
                | Q(email__icontains=search)
                | Q(enrollment_id__icontains=search)
                | Q(course__icontains=search)
                | Q(department__icontains=search)
            )

        department = params.get("department", "").strip()
        if department and department.lower() != "all":
            qs = qs.filter(department__iexact=department)

        academic_year = params.get("academic_year", "").strip()
        if academic_year and academic_year.lower() != "all":
            try:
                qs = qs.filter(academic_year=int(academic_year))
            except ValueError:
                pass

        student_status = params.get("status", "").strip()
        if student_status and student_status.lower() != "all":
            qs = qs.filter(status__iexact=student_status)

        ordering = params.get("ordering", "-created_at").strip()
        order_field = self.ALLOWED_ORDERINGS.get(ordering, "-created_at")
        return qs.order_by(order_field, "id")

    @action(detail=False, methods=["get"], url_path="filters")
    def filter_options(self, request):
        """Return distinct departments, academic years, and statuses from DB."""
        departments = list(
            Student.objects.values_list("department", flat=True)
            .distinct()
            .order_by("department")
        )
        return Response(
            {
                "departments": departments,
                "academic_years": [1, 2, 3, 4],
                "statuses": [choice[0] for choice in Student.Status.choices],
                "genders": [choice[0] for choice in Student.Gender.choices],
            }
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        name = instance.full_name
        enrollment_id = instance.enrollment_id
        self.perform_destroy(instance)
        return Response(
            {
                "message": f"Student {name} ({enrollment_id}) deleted successfully.",
            },
            status=status.HTTP_200_OK,
        )


class DashboardView(APIView):
    """GET /api/dashboard/ — Real-time institutional overview metrics and charts."""

    def get(self, request):
        return Response(build_dashboard_data())


class AnalyticsView(APIView):
    """GET /api/analytics/ — Department, CGPA, and attendance analytics."""

    def get(self, request):
        return Response(build_analytics_data())


class InsightsView(APIView):
    """GET /api/insights/ — Rule-based Student Intelligence Engine results."""

    def get(self, request):
        return Response(build_student_insights())


class AttendanceView(APIView):
    """GET /api/attendance/ — Attendance breakdown and <75% risk monitoring."""

    def get(self, request):
        search = request.query_params.get("search", "").strip()
        department = request.query_params.get("department", "").strip()
        status_filter = request.query_params.get("bracket", "").strip()
        return Response(
            build_attendance_data(
                search=search,
                department=department,
                status_filter=status_filter,
            )
        )
