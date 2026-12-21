from decimal import Decimal
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


class Student(models.Model):
    """Core student entity storing personal, academic, and performance data."""

    class Gender(models.TextChoices):
        MALE = "Male", "Male"
        FEMALE = "Female", "Female"
        NON_BINARY = "Non-Binary", "Non-Binary"
        PREFER_NOT_TO_SAY = "Prefer not to say", "Prefer not to say"

    class Status(models.TextChoices):
        ACTIVE = "Active", "Active"
        INACTIVE = "Inactive", "Inactive"
        PROBATION = "Probation", "Probation"
        GRADUATED = "Graduated", "Graduated"

    # Personal Information
    full_name = models.CharField(max_length=150, db_index=True)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=20)
    date_of_birth = models.DateField()
    gender = models.CharField(max_length=24, choices=Gender.choices)
    profile_image_url = models.URLField(max_length=500, blank=True, default="")

    # Academic Information
    enrollment_id = models.CharField(max_length=32, unique=True, db_index=True)
    department = models.CharField(max_length=100, db_index=True)
    course = models.CharField(max_length=120)
    academic_year = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(4)],
        db_index=True,
    )
    semester = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(8)],
    )
    admission_date = models.DateField(db_index=True)

    # Performance & Status Information
    cgpa = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        validators=[
            MinValueValidator(Decimal("0.00")),
            MaxValueValidator(Decimal("10.00")),
        ],
    )
    attendance_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[
            MinValueValidator(Decimal("0.00")),
            MaxValueValidator(Decimal("100.00")),
        ],
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "full_name"]
        verbose_name = "Student"
        verbose_name_plural = "Students"

    def clean(self):
        super().clean()
        errors = {}
        today = timezone.localdate()

        if self.date_of_birth and self.date_of_birth >= today:
            errors["date_of_birth"] = "Date of birth must be in the past."

        if self.date_of_birth and self.admission_date:
            if self.admission_date <= self.date_of_birth:
                errors["admission_date"] = "Admission date must be after date of birth."

        if errors:
            raise ValidationError(errors)

    def save(self, *args, **kwargs):
        if self.enrollment_id:
            self.enrollment_id = self.enrollment_id.strip().upper()
        if self.email:
            self.email = self.email.strip().lower()
        if self.full_name:
            self.full_name = " ".join(self.full_name.strip().split())
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.full_name} ({self.enrollment_id})"
