"use strict";

class Student {
  #grades;
  #attendance;

  constructor(name, grades, attendance) {
    const cleanName = String(name ?? "").trim();
    if (!cleanName) throw new Error("يرجى إدخال اسم الطالب.");
    this.name = cleanName;
    this.grades = grades;
    this.attendance = attendance;
  }

  get grades() { return [...this.#grades]; }
  set grades(values) {
    if (!Array.isArray(values) || values.length !== 3) {
      throw new Error("يرجى إدخال درجات المواد الثلاث.");
    }
    const checked = values.map((value, index) => {
      if (value === "" || value === null || value === undefined || String(value).trim() === "") {
        throw new Error(`درجة المادة ${index + 1} مطلوبة.`);
      }
      const grade = Number(value);
      if (!Number.isFinite(grade) || grade < 0 || grade > 100) {
        throw new Error(`درجة المادة ${index + 1} يجب أن تكون بين 0 و100.`);
      }
      return grade;
    });
    this.#grades = checked;
  }

  get attendance() { return this.#attendance; }
  set attendance(value) {
    if (value === "" || value === null || value === undefined || String(value).trim() === "") {
      throw new Error("نسبة الحضور مطلوبة.");
    }
    const percentage = Number(value);
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      throw new Error("نسبة الحضور يجب أن تكون بين 0 و100.");
    }
    this.#attendance = percentage;
  }

  get average() {
    return this.#grades.reduce((total, grade) => total + grade, 0) / this.#grades.length;
  }
}

const studentsList = [];
const form = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const gradeInputs = [1, 2, 3].map(number => document.getElementById(`grade${number}`));
const attendanceInput = document.getElementById("attendance");
const errorBox = document.getElementById("errorBox");
const successBox = document.getElementById("successBox");
const studentsDisplay = document.getElementById("studentsList");
const studentCount = document.getElementById("studentCount");
const mercyButton = document.getElementById("mercyButton");
const mercyReport = document.getElementById("mercyReport");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderStudents() {
  studentCount.textContent = `${studentsList.length} ${studentsList.length === 1 ? "طالب" : "طلاب"}`;
  if (studentsList.length === 0) {
    studentsDisplay.innerHTML = '<tr><td class="empty-cell" colspan="7">لم تتم إضافة طلاب بعد.</td></tr>';
    return;
  }
  studentsDisplay.innerHTML = studentsList.map((student, index) => `
    <tr>
      <td>${index + 1}</td><td class="fw-semibold">${escapeHTML(student.name)}</td>
      ${student.grades.map(grade => `<td>${grade}</td>`).join("")}
      <td>${student.attendance}%</td><td><span class="badge text-bg-light">${student.average.toFixed(2)}</span></td>
    </tr>`).join("");
}

form.addEventListener("submit", event => {
  event.preventDefault();
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
  successBox.textContent = "";
  successBox.classList.add("d-none");

  try {
    const student = new Student(nameInput.value, gradeInputs.map(input => input.value), attendanceInput.value);
    studentsList.push(student);
    renderStudents();
    form.reset();
    successBox.textContent = `تمت إضافة الطالب ${student.name} بنجاح.`;
    successBox.classList.remove("d-none");
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove("d-none");
  }
});

mercyButton.addEventListener("click", () => {
  const strugglingStudents = studentsList.filter(student => student.average >= 40 && student.average <= 49);
  const adjustedStudents = strugglingStudents.map(student => ({
    name: student.name,
    adjustedAverage: student.average + 5
  }));

  if (adjustedStudents.length === 0) {
    mercyReport.innerHTML = '<p class="text-secondary mb-0">عدد الطلاب المتعثرين: 0. لا يوجد طلاب متوسطهم بين 40 و49.</p>';
    return;
  }

  const adjustedTotal = adjustedStudents.reduce((total, student) => total + student.adjustedAverage, 0);
  const adjustedAverage = adjustedTotal / adjustedStudents.length;
  const names = adjustedStudents.map(student =>
    `<li><span class="fw-semibold">${escapeHTML(student.name)}</span> — المتوسط بعد الرأفة: ${student.adjustedAverage.toFixed(2)}</li>`
  ).join("");

  mercyReport.innerHTML = `
    <p class="fw-bold mb-2">عدد الطلاب المتعثرين: ${adjustedStudents.length}</p>
    <ul>${names}</ul>
    <p class="mb-0">المتوسط العام بعد الرأفة: <strong class="text-primary">${adjustedAverage.toFixed(2)}</strong></p>`;
});
