from collections import defaultdict
from decimal import Decimal
from django.db.models import Avg, Count, Max, Min, Q
from django.db.models.functions import TruncMonth
from .models import Student


ATTENDANCE_WARNING_THRESHOLD = Decimal("75.00")
EXCELLENT_ATTENDANCE_THRESHOLD = Decimal("90.00")
ACADEMIC_RISK_CGPA_THRESHOLD = Decimal("5.00")
IMPROVEMENT_UPPER_CGPA_THRESHOLD = Decimal("7.00")
EXCELLENT_CGPA_THRESHOLD = Decimal("8.00")


def serialize_student_brief(student):
    """Lightweight student dictionary shared by dashboard, analytics, and insights."""
    return {
        "id": student.id,
        "full_name": student.full_name,
        "email": student.email,
        "enrollment_id": student.enrollment_id,
        "department": student.department,
        "course": student.course,
        "academic_year": student.academic_year,
        "semester": student.semester,
        "cgpa": float(student.cgpa),
        "attendance_percentage": float(student.attendance_percentage),
        "status": student.status,
        "profile_image_url": student.profile_image_url,
        "admission_date": student.admission_date.isoformat(),
    }


def evaluate_student_intelligence(student):
    """
    Rule-based Student Intelligence Engine for a single Student record.

    Rules:
    1. Attendance < 75%: Attendance warning.
    2. CGPA < 5.0: Academic performance warning.
    3. Attendance > 90% and CGPA > 8.0: Excellent performer.
    4. 5.0 <= CGPA <= 7.0: Needs academic improvement.
    """
    attendance = Decimal(str(student.attendance_percentage))
    cgpa = Decimal(str(student.cgpa))

    signals = []
    categories = []
    priority_score = 0

    if attendance < ATTENDANCE_WARNING_THRESHOLD:
        categories.append("attendance_alert")
        priority_score += 3
        signals.append(
            {
                "code": "ATTENDANCE_WARNING",
                "category": "attendance_alert",
                "label": "Attendance Alert",
                "severity": "high",
                "message": (
                    f"Attendance is {float(attendance):.1f}%, below the 75.0% "
                    "minimum institutional requirement."
                ),
                "recommendation": "Initiate attendance counseling and notify academic advisor.",
            }
        )

    if cgpa < ACADEMIC_RISK_CGPA_THRESHOLD:
        categories.append("academic_risk")
        priority_score += 4
        signals.append(
            {
                "code": "ACADEMIC_RISK",
                "category": "academic_risk",
                "label": "Academic Risk",
                "severity": "critical",
                "message": (
                    f"CGPA is {float(cgpa):.2f}, below the 5.00 satisfactory "
                    "academic standing threshold."
                ),
                "recommendation": "Assign faculty mentor and structured academic recovery plan.",
            }
        )
    elif ACADEMIC_RISK_CGPA_THRESHOLD <= cgpa <= IMPROVEMENT_UPPER_CGPA_THRESHOLD:
        categories.append("needs_improvement")
        priority_score += 1
        signals.append(
            {
                "code": "NEEDS_IMPROVEMENT",
                "category": "needs_improvement",
                "label": "Needs Improvement",
                "severity": "medium",
                "message": (
                    f"CGPA is {float(cgpa):.2f} (5.00–7.00 range), indicating room "
                    "for targeted academic improvement."
                ),
                "recommendation": "Recommend peer tutoring and mid-semester progress reviews.",
            }
        )

    if (
        attendance > EXCELLENT_ATTENDANCE_THRESHOLD
        and cgpa > EXCELLENT_CGPA_THRESHOLD
    ):
        categories.append("excellent_performer")
        signals.append(
            {
                "code": "EXCELLENT_PERFORMER",
                "category": "excellent_performer",
                "label": "Excellent Performer",
                "severity": "positive",
                "message": (
                    f"Maintains {float(cgpa):.2f} CGPA with {float(attendance):.1f}% "
                    "attendance (>90% attendance and >8.0 CGPA)."
                ),
                "recommendation": "Consider for Dean's List, research fellowships, or peer mentoring.",
            }
        )

    if priority_score >= 4:
        attention_level = "Critical"
    elif priority_score >= 3:
        attention_level = "High"
    elif priority_score >= 1:
        attention_level = "Moderate"
    elif "excellent_performer" in categories:
        attention_level = "Exemplary"
    else:
        attention_level = "On Track"

    return {
        "categories": categories,
        "signals": signals,
        "requires_attention": priority_score > 0,
        "priority_score": priority_score,
        "attention_level": attention_level,
    }


def build_student_insights(queryset=None):
    """Evaluate all student records with the rule-based Student Intelligence Engine."""
    students = list(queryset if queryset is not None else Student.objects.all())

    excellent_performers = []
    attendance_alerts = []
    academic_risk = []
    needs_improvement = []
    students_needing_attention = []

    for student in students:
        analysis = evaluate_student_intelligence(student)
        entry = {
            **serialize_student_brief(student),
            "signals": analysis["signals"],
            "categories": analysis["categories"],
            "attention_level": analysis["attention_level"],
            "priority_score": analysis["priority_score"],
        }

        if "excellent_performer" in analysis["categories"]:
            excellent_performers.append(entry)
        if "attendance_alert" in analysis["categories"]:
            attendance_alerts.append(entry)
        if "academic_risk" in analysis["categories"]:
            academic_risk.append(entry)
        if "needs_improvement" in analysis["categories"]:
            needs_improvement.append(entry)
        if analysis["requires_attention"]:
            students_needing_attention.append(entry)

    excellent_performers.sort(
        key=lambda item: (-item["cgpa"], -item["attendance_percentage"])
    )
    attendance_alerts.sort(key=lambda item: item["attendance_percentage"])
    academic_risk.sort(key=lambda item: item["cgpa"])
    needs_improvement.sort(key=lambda item: item["cgpa"])
    students_needing_attention.sort(
        key=lambda item: (
            -item["priority_score"],
            item["attendance_percentage"],
            item["cgpa"],
        )
    )

    return {
        "engine_type": "Rule-Based Student Intelligence Engine",
        "rules": [
            {
                "id": "attendance_alert",
                "title": "Attendance Warning",
                "condition": "Attendance < 75%",
                "severity": "high",
                "description": "Flags students falling below the 75% minimum attendance threshold.",
            },
            {
                "id": "academic_risk",
                "title": "Academic Performance Warning",
                "condition": "CGPA < 5.0",
                "severity": "critical",
                "description": "Identifies students below the 5.0 CGPA academic standing floor.",
            },
            {
                "id": "excellent_performer",
                "title": "Excellent Performer",
                "condition": "Attendance > 90% and CGPA > 8.0",
                "severity": "positive",
                "description": "Recognizes consistently high-achieving and highly engaged students.",
            },
            {
                "id": "needs_improvement",
                "title": "Needs Academic Improvement",
                "condition": "5.0 <= CGPA <= 7.0",
                "severity": "medium",
                "description": "Highlights students in the mid-tier CGPA band who benefit from academic coaching.",
            },
        ],
        "summary": {
            "total_analyzed": len(students),
            "excellent_performers_count": len(excellent_performers),
            "attendance_alerts_count": len(attendance_alerts),
            "academic_risk_count": len(academic_risk),
            "needs_improvement_count": len(needs_improvement),
            "students_needing_attention_count": len(students_needing_attention),
        },
        "excellent_performers": excellent_performers,
        "attendance_alerts": attendance_alerts,
        "academic_risk": academic_risk,
        "needs_improvement": needs_improvement,
        "students_needing_attention": students_needing_attention,
    }


def _get_department_stats(queryset):
    rows = (
        queryset.values("department")
        .annotate(
            count=Count("id"),
            active_count=Count("id", filter=Q(status=Student.Status.ACTIVE)),
            avg_cgpa=Avg("cgpa"),
            avg_attendance=Avg("attendance_percentage"),
            below_75_count=Count(
                "id", filter=Q(attendance_percentage__lt=ATTENDANCE_WARNING_THRESHOLD)
            ),
        )
        .order_by("-count", "department")
    )
    total = queryset.count() or 1
    result = []
    for row in rows:
        result.append(
            {
                "department": row["department"],
                "count": row["count"],
                "active_count": row["active_count"],
                "share_percentage": round((row["count"] / total) * 100, 1),
                "avg_cgpa": round(float(row["avg_cgpa"] or 0), 2),
                "avg_attendance": round(float(row["avg_attendance"] or 0), 1),
                "below_75_count": row["below_75_count"],
            }
        )
    return result


def _get_performance_distribution(queryset):
    total = queryset.count()
    bands = [
        ("9.0 - 10.0", "Exceptional", queryset.filter(cgpa__gte=Decimal("9.00")).count()),
        (
            "8.0 - 8.99",
            "Excellent",
            queryset.filter(cgpa__gte=Decimal("8.00"), cgpa__lt=Decimal("9.00")).count(),
        ),
        (
            "7.0 - 7.99",
            "Good",
            queryset.filter(cgpa__gte=Decimal("7.00"), cgpa__lt=Decimal("8.00")).count(),
        ),
        (
            "5.0 - 6.99",
            "Needs Improvement",
            queryset.filter(cgpa__gte=Decimal("5.00"), cgpa__lt=Decimal("7.00")).count(),
        ),
        (
            "Below 5.0",
            "Academic Risk",
            queryset.filter(cgpa__lt=Decimal("5.00")).count(),
        ),
    ]
    return [
        {
            "range": label_range,
            "label": category,
            "count": count,
            "percentage": round((count / total) * 100, 1) if total else 0.0,
        }
        for label_range, category, count in bands
    ]


def _get_attendance_overview(queryset):
    total = queryset.count()
    optimal = queryset.filter(
        attendance_percentage__gte=EXCELLENT_ATTENDANCE_THRESHOLD
    ).count()
    satisfactory = queryset.filter(
        attendance_percentage__gte=ATTENDANCE_WARNING_THRESHOLD,
        attendance_percentage__lt=EXCELLENT_ATTENDANCE_THRESHOLD,
    ).count()
    below_threshold = queryset.filter(
        attendance_percentage__lt=ATTENDANCE_WARNING_THRESHOLD
    ).count()

    return {
        "total": total,
        "optimal_count": optimal,
        "satisfactory_count": satisfactory,
        "below_threshold_count": below_threshold,
        "compliance_rate": (
            round(((optimal + satisfactory) / total) * 100, 1) if total else 0.0
        ),
        "brackets": [
            {
                "name": "Optimal (>=90%)",
                "short_name": ">=90%",
                "count": optimal,
                "percentage": round((optimal / total) * 100, 1) if total else 0.0,
            },
            {
                "name": "Satisfactory (75-89%)",
                "short_name": "75-89%",
                "count": satisfactory,
                "percentage": round((satisfactory / total) * 100, 1) if total else 0.0,
            },
            {
                "name": "Below 75% Alert",
                "short_name": "<75%",
                "count": below_threshold,
                "percentage": (
                    round((below_threshold / total) * 100, 1) if total else 0.0
                ),
            },
        ],
    }


def _get_enrollment_growth(queryset):
    """Aggregate enrollments by admission_date month with cumulative totals."""
    monthly_rows = (
        queryset.annotate(month=TruncMonth("admission_date"))
        .values("month")
        .annotate(new_enrollments=Count("id"))
        .order_by("month")
    )

    series = []
    cumulative = 0
    for row in monthly_rows:
        month_dt = row["month"]
        if month_dt is None:
            continue
        cumulative += row["new_enrollments"]
        series.append(
            {
                "period": month_dt.strftime("%Y-%m"),
                "label": month_dt.strftime("%b %Y"),
                "new_enrollments": row["new_enrollments"],
                "total_students": cumulative,
            }
        )
    return series


def build_dashboard_data():
    """Compile all real-time dashboard statistics and charts from the database."""
    qs = Student.objects.all()
    aggregates = qs.aggregate(
        total=Count("id"),
        active=Count("id", filter=Q(status=Student.Status.ACTIVE)),
        inactive=Count("id", filter=Q(status=Student.Status.INACTIVE)),
        probation=Count("id", filter=Q(status=Student.Status.PROBATION)),
        graduated=Count("id", filter=Q(status=Student.Status.GRADUATED)),
        avg_attendance=Avg("attendance_percentage"),
        avg_cgpa=Avg("cgpa"),
    )

    insights = build_student_insights(qs)
    recent_students = [
        {
            **serialize_student_brief(student),
            "attention_level": evaluate_student_intelligence(student)[
                "attention_level"
            ],
        }
        for student in qs.order_by("-created_at", "-id")[:5]
    ]

    return {
        "stats": {
            "total_students": aggregates["total"] or 0,
            "active_students": aggregates["active"] or 0,
            "inactive_students": aggregates["inactive"] or 0,
            "probation_students": aggregates["probation"] or 0,
            "graduated_students": aggregates["graduated"] or 0,
            "average_attendance": round(float(aggregates["avg_attendance"] or 0), 1),
            "average_cgpa": round(float(aggregates["avg_cgpa"] or 0), 2),
            "attention_required_count": insights["summary"][
                "students_needing_attention_count"
            ],
            "excellent_performers_count": insights["summary"][
                "excellent_performers_count"
            ],
        },
        "enrollment_growth": _get_enrollment_growth(qs),
        "department_distribution": _get_department_stats(qs),
        "performance_distribution": _get_performance_distribution(qs),
        "attendance_overview": _get_attendance_overview(qs),
        "recently_added_students": recent_students,
        "students_requiring_attention": insights["students_needing_attention"][:6],
        "student_insights": insights,
    }


def build_analytics_data():
    """Compile comprehensive academic analytics from live database records."""
    qs = Student.objects.all()
    agg = qs.aggregate(
        total=Count("id"),
        active=Count("id", filter=Q(status=Student.Status.ACTIVE)),
        avg_cgpa=Avg("cgpa"),
        avg_attendance=Avg("attendance_percentage"),
        highest_cgpa=Max("cgpa"),
        lowest_cgpa=Min("cgpa"),
    )

    year_rows = (
        qs.values("academic_year")
        .annotate(
            count=Count("id"),
            avg_cgpa=Avg("cgpa"),
            avg_attendance=Avg("attendance_percentage"),
        )
        .order_by("academic_year")
    )
    year_distribution = [
        {
            "academic_year": row["academic_year"],
            "label": f"Year {row['academic_year']}",
            "count": row["count"],
            "avg_cgpa": round(float(row["avg_cgpa"] or 0), 2),
            "avg_attendance": round(float(row["avg_attendance"] or 0), 1),
        }
        for row in year_rows
    ]

    top_students = [
        {
            **serialize_student_brief(student),
            "signals": evaluate_student_intelligence(student)["signals"],
        }
        for student in qs.order_by("-cgpa", "-attendance_percentage")[:6]
    ]

    scatter_points = [
        {
            "id": s.id,
            "full_name": s.full_name,
            "enrollment_id": s.enrollment_id,
            "department": s.department,
            "cgpa": float(s.cgpa),
            "attendance_percentage": float(s.attendance_percentage),
            "status": s.status,
        }
        for s in qs.order_by("full_name")
    ]

    insights = build_student_insights(qs)

    return {
        "overview": {
            "total_students": agg["total"] or 0,
            "active_students": agg["active"] or 0,
            "average_cgpa": round(float(agg["avg_cgpa"] or 0), 2),
            "average_attendance": round(float(agg["avg_attendance"] or 0), 1),
            "highest_cgpa": round(float(agg["highest_cgpa"] or 0), 2),
            "lowest_cgpa": round(float(agg["lowest_cgpa"] or 0), 2),
        },
        "department_distribution": _get_department_stats(qs),
        "performance_distribution": _get_performance_distribution(qs),
        "attendance_analysis": _get_attendance_overview(qs),
        "year_wise_distribution": year_distribution,
        "scatter_points": scatter_points,
        "top_performing_students": top_students,
        "students_requiring_attention": insights["students_needing_attention"],
        "insights_summary": insights["summary"],
    }


def build_attendance_data(search="", department="", status_filter=""):
    """Compile attendance management overview and filtered student attendance records."""
    all_qs = Student.objects.all()
    overview = _get_attendance_overview(all_qs)
    avg_att = all_qs.aggregate(avg=Avg("attendance_percentage"))["avg"] or 0

    filtered_qs = all_qs
    if search:
        filtered_qs = filtered_qs.filter(
            Q(full_name__icontains=search)
            | Q(enrollment_id__icontains=search)
            | Q(department__icontains=search)
        )
    if department:
        filtered_qs = filtered_qs.filter(department__iexact=department)
    if status_filter == "below_75":
        filtered_qs = filtered_qs.filter(
            attendance_percentage__lt=ATTENDANCE_WARNING_THRESHOLD
        )
    elif status_filter == "satisfactory":
        filtered_qs = filtered_qs.filter(
            attendance_percentage__gte=ATTENDANCE_WARNING_THRESHOLD,
            attendance_percentage__lt=EXCELLENT_ATTENDANCE_THRESHOLD,
        )
    elif status_filter == "optimal":
        filtered_qs = filtered_qs.filter(
            attendance_percentage__gte=EXCELLENT_ATTENDANCE_THRESHOLD
        )

    def _attendance_tag(att_val):
        if att_val >= 90:
            return "Optimal"
        if att_val >= 75:
            return "Satisfactory"
        return "At Risk (<75%)"

    students_list = [
        {
            **serialize_student_brief(s),
            "attendance_status": _attendance_tag(float(s.attendance_percentage)),
            "is_below_threshold": s.attendance_percentage < ATTENDANCE_WARNING_THRESHOLD,
        }
        for s in filtered_qs.order_by("attendance_percentage", "full_name")
    ]

    below_75_list = [
        {
            **serialize_student_brief(s),
            "attendance_status": "At Risk (<75%)",
            "deficit": round(float(ATTENDANCE_WARNING_THRESHOLD - s.attendance_percentage), 1),
        }
        for s in all_qs.filter(
            attendance_percentage__lt=ATTENDANCE_WARNING_THRESHOLD
        ).order_by("attendance_percentage")
    ]

    return {
        "summary": {
            "total_students": overview["total"],
            "average_attendance": round(float(avg_att), 1),
            "optimal_count": overview["optimal_count"],
            "satisfactory_count": overview["satisfactory_count"],
            "below_75_count": overview["below_threshold_count"],
            "compliance_rate": overview["compliance_rate"],
        },
        "brackets": overview["brackets"],
        "department_attendance": _get_department_stats(all_qs),
        "students_below_75": below_75_list,
        "students": students_list,
    }


def get_student_benchmarks(student):
    """Compute real database benchmarks for an individual student profile."""
    dept_qs = Student.objects.filter(department=student.department)
    inst_qs = Student.objects.all()

    dept_agg = dept_qs.aggregate(
        avg_cgpa=Avg("cgpa"),
        avg_attendance=Avg("attendance_percentage"),
        count=Count("id"),
    )
    inst_agg = inst_qs.aggregate(
        avg_cgpa=Avg("cgpa"),
        avg_attendance=Avg("attendance_percentage"),
        count=Count("id"),
    )

    dept_rank = (
        dept_qs.filter(cgpa__gt=student.cgpa).count() + 1
    )

    return {
        "department_avg_cgpa": round(float(dept_agg["avg_cgpa"] or 0), 2),
        "department_avg_attendance": round(float(dept_agg["avg_attendance"] or 0), 1),
        "department_student_count": dept_agg["count"] or 0,
        "department_cgpa_rank": dept_rank,
        "institution_avg_cgpa": round(float(inst_agg["avg_cgpa"] or 0), 2),
        "institution_avg_attendance": round(float(inst_agg["avg_attendance"] or 0), 1),
        "institution_student_count": inst_agg["count"] or 0,
    }
