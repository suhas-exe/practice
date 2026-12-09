const STORAGE_KEY = "sms_students_v1";

// Seed initial students matching your existing table
const defaultStudents = [
  { id: 101, name: "Rahul", email: "rahul@example.com", phone: "9876543210", course: "Java", password: "pass101" },
  { id: 102, name: "Priya", email: "priya@example.com", phone: "9876543211", course: "Python", password: "pass102" },
  { id: 103, name: "Arun", email: "arun@example.com", phone: "9876543212", course: "HTML", password: "pass103" }
];

function getStudents() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStudents));
    return [...defaultStudents];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [...defaultStudents];
  }
}

function saveStudents(students) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function getNextId(students) {
  if (students.length === 0) return 101;
  return Math.max(...students.map((s) => Number(s.id) || 100)) + 1;
}

function renderStudentsTable(filterText = "") {
  const table = document.querySelector("#students table");
  if (!table) return;

  const query = filterText.trim().toLowerCase();
  const students = getStudents().filter((s) => {
    if (!query) return true;
    return (
      String(s.id).toLowerCase().includes(query) ||
      s.name.toLowerCase().includes(query) ||
      (s.course && s.course.toLowerCase().includes(query))
    );
  });

  // Rebuild table rows cleanly
  table.innerHTML = `
    <tr>
      <th>ID</th>
      <th>Name</th>
      <th>Course</th>
      <th>Action</th>
    </tr>
  `;

  if (students.length === 0) {
    table.innerHTML += `
      <tr>
        <td colspan="4">No matching student records found.</td>
      </tr>
    `;
    return;
  }

  students.forEach((student) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(student.id)}</td>
      <td>${escapeHtml(student.name)}</td>
      <td>${escapeHtml(student.course || "General")}</td>
      <td><button type="button" data-delete-id="${escapeHtml(student.id)}">Delete</button></td>
    `;
    table.appendChild(row);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function addSearchBar() {
  const studentsContainer = document.querySelector("#students .container");
  const table = studentsContainer?.querySelector("table");
  if (!studentsContainer || !table || document.getElementById("student-search")) return;

  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.id = "student-search";
  searchInput.placeholder = "Search by ID, Name, or Course...";
  searchInput.addEventListener("input", (e) => renderStudentsTable(e.target.value));

  studentsContainer.insertBefore(searchInput, table);
}

function handleRegistration() {
  const registerSection = document.getElementById("register");
  const form = registerSection?.querySelector("form");
  if (!form) return;

  const [nameInput, emailInput, phoneInput, courseInput, passwordInput] = form.querySelectorAll("input");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const phone = phoneInput.value.trim();
    const course = courseInput.value.trim() || "General";
    const password = passwordInput.value;

    if (!name || !email || !password) {
      alert("Please fill in Full Name, Email, and Password.");
      return;
    }

    const students = getStudents();
    const duplicate = students.some((s) => s.email.toLowerCase() === email);
    if (duplicate) {
      alert("A student with this email is already registered.");
      return;
    }

    const newStudent = {
      id: getNextId(students),
      name,
      email,
      phone,
      course,
      password
    };

    students.push(newStudent);
    saveStudents(students);
    renderStudentsTable(document.getElementById("student-search")?.value || "");

    form.reset();
    alert(`Registered ${newStudent.name} (ID: ${newStudent.id}).`);
    window.location.hash = "#students";
  });
}

function handleLogin() {
  const loginSection = document.getElementById("login");
  const form = loginSection?.querySelector("form");
  if (!form) return;

  const [emailInput, passwordInput] = form.querySelectorAll("input");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const students = getStudents();

    const match = students.find(
      (s) => s.email.toLowerCase() === email && s.password === password
    );

    if (!match) {
      alert("Invalid email or password.");
      return;
    }

    sessionStorage.setItem("sms_logged_in_student", JSON.stringify({
      id: match.id,
      name: match.name,
      course: match.course
    }));

    form.reset();
    alert(`Welcome back, ${match.name}!`);
    window.location.hash = "#students";
  });
}

function handleDeleteStudent() {
  const table = document.querySelector("#students table");
  if (!table) return;

  table.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-delete-id]");
    if (!btn) return;

    const idToDelete = Number(btn.getAttribute("data-delete-id"));
    const students = getStudents();
    const target = students.find((s) => Number(s.id) === idToDelete);
    if (!target) return;

    if (!confirm(`Delete student ${target.name} (ID: ${target.id})?`)) return;

    const updated = students.filter((s) => Number(s.id) !== idToDelete);
    saveStudents(updated);
    renderStudentsTable(document.getElementById("student-search")?.value || "");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  addSearchBar();
  renderStudentsTable();
  handleRegistration();
  handleLogin();
  handleDeleteStudent();
});