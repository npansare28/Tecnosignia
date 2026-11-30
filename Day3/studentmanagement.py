class Student:
    def __init__(self, roll_no, name, marks):
        self.roll_no = roll_no
        self.name = name
        self.marks = marks

    def display(self):
        print("\nRoll No:", self.roll_no)
        print("Name:", self.name)
        print("Marks:", self.marks)
        print("---------------------------")


class StudentManagement:

    def __init__(self):
        self.students = []

    # Add Student
    def add_student(self):
        roll = int(input("Enter Roll Number: "))

        # Check duplicate roll number
        for student in self.students:
            if student.roll_no == roll:
                print("Roll Number already exists!")
                return

        name = input("Enter Name: ")
        marks = float(input("Enter Marks: "))

        student = Student(roll, name, marks)
        self.students.append(student)

        print("Student added successfully!")

    # View All Students
    def view_students(self):
        if not self.students:
            print("No students found.")
            return

        print("\n===== STUDENT RECORDS =====")

        for student in self.students:
            student.display()

    # Search Student
    def search_student(self):
        roll = int(input("Enter Roll Number: "))

        for student in self.students:
            if student.roll_no == roll:
                print("\nStudent Found!")
                student.display()
                return

        print("Student not found!")

    # Update Student
    def update_student(self):
        roll = int(input("Enter Roll Number to Update: "))

        for student in self.students:
            if student.roll_no == roll:

                print("\n1. Update Name")
                print("2. Update Marks")

                choice = input("Enter your choice: ")

                if choice == "1":
                    student.name = input("Enter New Name: ")
                    print("Name updated successfully!")

                elif choice == "2":
                    student.marks = float(input("Enter New Marks: "))
                    print("Marks updated successfully!")

                else:
                    print("Invalid choice!")

                return

        print("Student not found!")

    # Delete Student
    def delete_student(self):
        roll = int(input("Enter Roll Number to Delete: "))

        for student in self.students:
            if student.roll_no == roll:
                self.students.remove(student)
                print("Student deleted successfully!")
                return

        print("Student not found!")

    # Calculate Average Marks
    def calculate_average(self):
        if not self.students:
            print("No student records available.")
            return

        total = sum(student.marks for student in self.students)
        average = total / len(self.students)

        print("Average Marks:", round(average, 2))

    # Display Topper
    def display_topper(self):
        if not self.students:
            print("No student records available.")
            return

        topper = max(self.students, key=lambda s: s.marks)

        print("\n===== TOPPER DETAILS =====")
        topper.display()


# Main Program
app = StudentManagement()

while True:

    print("\n========== STUDENT MANAGEMENT SYSTEM ==========")
    print("1. Add Student")
    print("2. View All Students")
    print("3. Search Student")
    print("4. Update Student")
    print("5. Delete Student")
    print("6. Calculate Average Marks")
    print("7. Display Topper")
    print("8. Exit")

    choice = input("\nEnter your choice: ")

    if choice == "1":
        app.add_student()

    elif choice == "2":
        app.view_students()

    elif choice == "3":
        app.search_student()

    elif choice == "4":
        app.update_student()

    elif choice == "5":
        app.delete_student()

    elif choice == "6":
        app.calculate_average()

    elif choice == "7":
        app.display_topper()

    elif choice == "8":
        print("Thank you for using Student Management System!")
        break

    else:
        print("Invalid choice! Please try again.")