from datetime import date
from decimal import Decimal
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from students.models import Student
from students.services import evaluate_student_intelligence


class StudentSphereAPITests(APITestCase):
    def setUp(self):
        self.excellent_student = Student.objects.create(
            full_name="Aarav Mehta",
            email="aarav@test.edu",
            phone_number="+1-555-1100",
            date_of_birth=date(2003, 5, 10),
            gender="Male",
            enrollment_id="SS-TEST-001",
            department="Computer Science",
            course="B.Tech CS",
            academic_year=3,
            semester=5,
            admission_date=date(2024, 8, 15),
            cgpa=Decimal("9.10"),
            attendance_percentage=Decimal("95.00"),
            status="Active",
        )
        self.risk_student = Student.objects.create(
            full_name="Marcus Vance",
            email="marcus@test.edu",
            phone_number="+1-555-1101",
            date_of_birth=date(2004, 3, 18),
            gender="Male",
            enrollment_id="SS-TEST-002",
            department="Electrical Engineering",
            course="B.Tech EE",
            academic_year=2,
            semester=4,
            admission_date=date(2025, 1, 10),
            cgpa=Decimal("4.50"),
            attendance_percentage=Decimal("68.00"),
            status="Probation",
        )
        self.improvement_student = Student.objects.create(
            full_name="Noah Patel",
            email="noah@test.edu",
            phone_number="+1-555-1102",
            date_of_birth=date(2004, 9, 2),
            gender="Male",
            enrollment_id="SS-TEST-003",
            department="Computer Science",
            course="B.Tech AI",
            academic_year=2,
            semester=3,
            admission_date=date(2025, 8, 20),
            cgpa=Decimal("6.40"),
            attendance_percentage=Decimal("82.00"),
            status="Active",
        )

    def test_list_students_and_pagination(self):
        response = self.client.get(reverse("student-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 3)
        self.assertEqual(len(response.data["results"]), 3)

    def test_create_student_valid(self):
        payload = {
            "full_name": "Elena Rostova",
            "email": "elena@test.edu",
            "phone_number": "+1-555-1199",
            "date_of_birth": "2005-01-12",
            "gender": "Female",
            "enrollment_id": "ss-test-004",
            "department": "Data Science",
            "course": "B.Sc Data Science",
            "academic_year": 2,
            "semester": 3,
            "admission_date": "2025-09-01",
            "cgpa": "8.75",
            "attendance_percentage": "91.50",
            "status": "Active",
        }
        response = self.client.post(reverse("student-list"), payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["enrollment_id"], "SS-TEST-004")
        self.assertEqual(Student.objects.count(), 4)

    def test_create_student_duplicate_enrollment_id_rejected(self):
        payload = {
            "full_name": "Duplicate User",
            "email": "unique@test.edu",
            "phone_number": "+1-555-1200",
            "date_of_birth": "2005-01-12",
            "gender": "Female",
            "enrollment_id": "ss-test-001",
            "department": "Data Science",
            "course": "B.Sc Data Science",
            "academic_year": 1,
            "semester": 1,
            "admission_date": "2025-09-01",
            "cgpa": "7.50",
            "attendance_percentage": "85.00",
            "status": "Active",
        }
        response = self.client.post(reverse("student-list"), payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("enrollment_id", response.data["errors"])

    def test_create_student_invalid_email_and_ranges_rejected(self):
        payload = {
            "full_name": "Bad Input",
            "email": "not-an-email",
            "phone_number": "123",
            "date_of_birth": "2035-01-01",
            "gender": "Male",
            "enrollment_id": "SS-BAD-1",
            "department": "Computer Science",
            "course": "B.Tech CS",
            "academic_year": 1,
            "semester": 1,
            "admission_date": "2024-01-01",
            "cgpa": "12.50",
            "attendance_percentage": "110.00",
            "status": "Active",
        }
        response = self.client.post(reverse("student-list"), payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("email", response.data["errors"])
        self.assertIn("cgpa", response.data["errors"])
        self.assertIn("attendance_percentage", response.data["errors"])

    def test_retrieve_update_delete_student(self):
        detail_url = reverse("student-detail", args=[self.improvement_student.id])
        get_resp = self.client.get(detail_url)
        self.assertEqual(get_resp.status_code, status.HTTP_200_OK)
        self.assertIn("benchmarks", get_resp.data)

        patch_resp = self.client.patch(
            detail_url,
            {"cgpa": "8.60", "attendance_percentage": "93.00"},
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertIn(
            "excellent_performer",
            patch_resp.data["intelligence"]["categories"],
        )

        del_resp = self.client.delete(detail_url)
        self.assertEqual(del_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(Student.objects.count(), 2)

    def test_search_filter_and_sort(self):
        url = reverse("student-list")
        resp_search = self.client.get(url, {"search": "Aarav"})
        self.assertEqual(resp_search.data["count"], 1)

        resp_dept = self.client.get(url, {"department": "Computer Science"})
        self.assertEqual(resp_dept.data["count"], 2)

        resp_status = self.client.get(url, {"status": "Probation"})
        self.assertEqual(resp_status.data["count"], 1)

        resp_sort = self.client.get(url, {"ordering": "full_name"})
        names = [item["full_name"] for item in resp_sort.data["results"]]
        self.assertEqual(names, sorted(names))

    def test_intelligence_engine_rules(self):
        exc = evaluate_student_intelligence(self.excellent_student)
        self.assertIn("excellent_performer", exc["categories"])
        self.assertFalse(exc["requires_attention"])

        risk = evaluate_student_intelligence(self.risk_student)
        self.assertIn("attendance_alert", risk["categories"])
        self.assertIn("academic_risk", risk["categories"])
        self.assertTrue(risk["requires_attention"])
        self.assertEqual(risk["attention_level"], "Critical")

        imp = evaluate_student_intelligence(self.improvement_student)
        self.assertIn("needs_improvement", imp["categories"])
        self.assertTrue(imp["requires_attention"])

    def test_dashboard_analytics_insights_attendance_endpoints(self):
        dash = self.client.get(reverse("dashboard"))
        self.assertEqual(dash.status_code, status.HTTP_200_OK)
        self.assertEqual(dash.data["stats"]["total_students"], 3)
        self.assertEqual(dash.data["stats"]["active_students"], 2)

        analytics = self.client.get(reverse("analytics"))
        self.assertEqual(analytics.status_code, status.HTTP_200_OK)
        self.assertEqual(analytics.data["overview"]["total_students"], 3)

        insights = self.client.get(reverse("insights"))
        self.assertEqual(insights.status_code, status.HTTP_200_OK)
        self.assertEqual(insights.data["summary"]["excellent_performers_count"], 1)
        self.assertEqual(insights.data["summary"]["attendance_alerts_count"], 1)
        self.assertEqual(insights.data["summary"]["academic_risk_count"], 1)
        self.assertEqual(insights.data["summary"]["needs_improvement_count"], 1)

        attendance = self.client.get(reverse("attendance"))
        self.assertEqual(attendance.status_code, status.HTTP_200_OK)
        self.assertEqual(attendance.data["summary"]["below_75_count"], 1)
