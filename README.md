# Student Management System

Student Management System is a responsive student management dashboard built with HTML5, CSS3, vanilla JavaScript, and browser Local Storage. It has no server, framework, build step, or database dependency.

## Included pages

- `index.html` - live dashboard statistics, enrollment chart, quick actions, and recent students.
- `students.html` - searchable and filterable student directory with CSV export and delete confirmation.
- `add-student.html` - validated student creation form with auto-generated IDs and photo preview/storage.
- `settings.html` - theme, preference, and local-data reset controls.
- `login.html` - administrator and teacher browser authentication.
- `teacher-dashboard.html` - persistent teacher portal after a teacher signs in.
- Students are categorized as University or College records; teachers can filter those education types, mark Present/Absent by date, and review the absent-student list.
- Teachers sign in to the same dashboard workspace as administrators, with access to student records, attendance, and exam-mark entry while admin-only management links remain hidden.
- Exam marks are stored on each student record in the `examMarks` array and appear in student listings.
- Admins assign student usernames and passwords when creating a student. Students sign in through the Login account-type selector to review exam marks, attendance, and class homework.
- Teachers can assign homework by class from the shared dashboard. Homework is stored under `studently_homework` and is visible to matching students.
- `teachers.html` / `add-teacher.html` - admin-only teacher directory and teacher creation.
- `requests.html` / `reports.html` - admin review queues with Approve and Reject actions.

## Run locally

Open `index.html` in a modern browser. For the best experience, serve this folder from any static file server so browser security policies do not interfere with local file previews.

All records are stored under the `studently_students` Local Storage key. The five sample records are created automatically on first load. Photos are stored as browser data URLs and are limited to 2 MB per upload.

## Features

- Responsive dark-blue sidebar and glass-style sticky top bar
- Poppins typography, gradients, cards, table, empty states, and toast notifications
- Create, search, filter, export, and delete student records
- Real-time dashboard counts sourced from the same Local Storage collection
- Light/dark theme preference and reset-data confirmation
- Session-protected pages with sign out. The default administrator account is stored in Local Storage and dashboard access persists until logout.
- Teacher, request, and report records are stored in Local Storage under dedicated keys.
- Attendance records are stored under `studently_attendance` and are shared across teacher and admin views.
- When adding a teacher, the administrator assigns a unique username and password. Teachers can sign in through the account-type selector and remain signed in until logout. Administrators can delete teacher records and revoke their login access; teachers cannot access teacher management.

Authentication is intentionally frontend-only and uses Local Storage/session storage. It is suitable for a static demo, not production security.
