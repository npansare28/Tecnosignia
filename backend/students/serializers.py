import re
from decimal import Decimal
from django.utils import timezone
from rest_framework import serializers
from .models import Student
from .services import evaluate_student_intelligence, get_student_benchmarks


class StudentSerializer(serializers.ModelSerializer):
    """Serializer for Student CRUD with validation and rule-based intelligence tags."""

    intelligence = serializers.SerializerMethodField(read_only=True)
    cgpa = serializers.DecimalField(
        max_digits=4,
        decimal_places=2,
        min_value=Decimal("0.00"),
        max_value=Decimal("10.00"),
    )
    attendance_percentage = serializers.DecimalField(
        max_digits=5,
        decimal_places=2,
        min_value=Decimal("0.00"),
        max_value=Decimal("100.00"),
    )
    academic_year = serializers.IntegerField(min_value=1, max_value=4)
    semester = serializers.IntegerField(min_value=1, max_value=8)

    class Meta:
        model = Student
        fields = [
            "id",
            "full_name",
            "email",
            "phone_number",
            "date_of_birth",
            "gender",
            "profile_image_url",
            "enrollment_id",
            "department",
            "course",
            "academic_year",
            "semester",
            "admission_date",
            "cgpa",
            "attendance_percentage",
            "status",
            "intelligence",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "intelligence", "created_at", "updated_at"]

    def get_intelligence(self, obj):
        return evaluate_student_intelligence(obj)

    def validate_full_name(self, value):
        cleaned = " ".join(value.strip().split())
        if len(cleaned) < 2:
            raise serializers.ValidationError("Full name must be at least 2 characters.")
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        qs = Student.objects.filter(email__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                "A student with this email address already exists."
            )
        return cleaned

    def validate_enrollment_id(self, value):
        cleaned = value.strip().upper()
        if not re.match(r"^[A-Z0-9\-_]+$", cleaned):
            raise serializers.ValidationError(
                "Enrollment ID may only contain letters, numbers, hyphens, and underscores."
            )
        qs = Student.objects.filter(enrollment_id__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                f"Enrollment ID '{cleaned}' is already assigned to another student."
            )
        return cleaned

    def validate_phone_number(self, value):
        cleaned = value.strip()
        digits = re.sub(r"\D", "", cleaned)
        if len(digits) < 7 or len(digits) > 15:
            raise serializers.ValidationError(
                "Enter a valid phone number containing 7 to 15 digits."
            )
        return cleaned

    def validate_department(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Department is required.")
        return cleaned

    def validate_course(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Course is required.")
        return cleaned

    def validate_date_of_birth(self, value):
        if value >= timezone.localdate():
            raise serializers.ValidationError("Date of birth must be in the past.")
        return value

    def validate(self, attrs):
        dob = attrs.get("date_of_birth") or (
            self.instance.date_of_birth if self.instance else None
        )
        admission = attrs.get("admission_date") or (
            self.instance.admission_date if self.instance else None
        )
        if dob and admission and admission <= dob:
            raise serializers.ValidationError(
                {"admission_date": "Admission date must be after date of birth."}
            )
        return attrs


class StudentDetailSerializer(StudentSerializer):
    """Extended serializer for single student profile view with live DB benchmarks."""

    benchmarks = serializers.SerializerMethodField(read_only=True)

    class Meta(StudentSerializer.Meta):
        fields = StudentSerializer.Meta.fields + ["benchmarks"]

    def get_benchmarks(self, obj):
        return get_student_benchmarks(obj)
