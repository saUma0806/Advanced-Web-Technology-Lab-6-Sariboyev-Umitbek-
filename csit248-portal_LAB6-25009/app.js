// Enrolment number: <PUT YOUR FULL ENROLMENT NUMBER HERE> - started on 2026-11-26
const MIN_PASSWORD = 7;   // P = 6 + (9 mod 4)
const MAX_NAME = 25;      // M = 20 + 5
const PASS_MARK = 49;     // T = 40 + 9

function grade(marks) {
  if (marks < PASS_MARK) {
    return "Fail";
  }
  if (marks < 75) {
    return "Pass";
  }
  return "Distinction";
}

/* ---------- Page 1: registration ---------- */
const form = document.getElementById("regForm");

if (form) {
  const fields = {
    fullName: document.getElementById("fullName"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    password: document.getElementById("password"),
    confirm: document.getElementById("confirm"),
    city: document.getElementById("city")
  };
  const errorList = document.getElementById("errors");
  const nameCounter = document.getElementById("nameCounter");
  const cityLine = document.getElementById("cityLine");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[0-9]{9}$/;

  // returns an error message for one field, or "" if it is valid
  function checkField(key) {
    const value = fields[key].value.trim();
    if (key === "fullName") {
      if (value === "") { return "Full name is required."; }
      if (value.length > MAX_NAME) { return "Name must be at most " + MAX_NAME + " characters."; }
    }
    if (key === "email") {
      if (value === "") { return "Email is required."; }
      if (!emailPattern.test(value)) { return "Email format is not valid."; }
    }
    if (key === "phone") {
      if (value === "") { return "Phone is required."; }
      if (!phonePattern.test(value)) { return "Phone must be exactly 9 digits."; }
    }
    if (key === "password") {
      if (value === "") { return "Password is required."; }
      if (fields.password.value.length < MIN_PASSWORD) {
        return "Password must be at least " + MIN_PASSWORD + " characters.";
      }
    }
    if (key === "confirm") {
      if (value === "") { return "Please confirm the password."; }
      if (fields.confirm.value !== fields.password.value) { return "Passwords do not match."; }
    }
    if (key === "city") {
      if (value === "") { return "Please choose a city."; }
    }
    return "";
  }

  function validate() {
    const errors = [];
    for (const key of Object.keys(fields)) {
      const message = checkField(key);
      if (message !== "") {
        errors.push(message);
        fields[key].classList.add("invalid");
      } else {
        fields[key].classList.remove("invalid");
      }
    }
    return errors;
  }

  function showErrors(errors) {
    errorList.textContent = "";
    for (const message of errors) {
      const li = document.createElement("li");
      li.textContent = message;
      errorList.appendChild(li);
    }
  }

  for (const key of Object.keys(fields)) {
    fields[key].addEventListener("blur", () => {
      if (checkField(key) !== "") {
        fields[key].classList.add("invalid");
      } else {
        fields[key].classList.remove("invalid");
      }
    });
  }

  fields.fullName.addEventListener("keyup", () => {
    const left = MAX_NAME - fields.fullName.value.length;
    nameCounter.textContent = left + " characters left out of " + MAX_NAME;
  });

  fields.city.addEventListener("change", () => {
    cityLine.textContent = fields.city.value === "" ? "" : "You chose " + fields.city.value;
  });

  form.addEventListener("submit", (event) => {
    const errors = validate();
    showErrors(errors);
    if (errors.length > 0) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    const name = fields.fullName.value.trim();
    if (confirm("Register " + name + "?")) {
      location.href = "board.html?name=" + encodeURIComponent(name);
    }
  });
}

/* ---------- Page 2: marks board ---------- */
const boardBody = document.getElementById("boardBody");

if (boardBody) {
  const welcome = document.getElementById("welcome");
  const loadTime = document.getElementById("loadTime");
  const message = document.getElementById("message");
  const sortSelect = document.getElementById("sortSelect");
  const backBtn = document.getElementById("backBtn");
  let students = [];

  const name = new URLSearchParams(location.search).get("name");
  welcome.textContent = "Welcome, " + (name === null ? "guest" : name);
  loadTime.textContent = "Page loaded at " + new Date().toLocaleTimeString();

  function renderTable(list) {
    boardBody.textContent = "";
    for (const student of list) {
      const tr = document.createElement("tr");
      const values = [student.name, student.marks, student.city, grade(student.marks)];
      for (const value of values) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.appendChild(td);
      }
      boardBody.appendChild(tr);
    }
  }

  function sortAndRender() {
    const copy = [...students];
    if (sortSelect.value === "marks") {
      copy.sort((a, b) => b.marks - a.marks);
    } else {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    }
    renderTable(copy);
  }

  async function loadStudents() {
    try {
      const res = await fetch("students.json");
      if (!res.ok) {
        throw new Error("HTTP " + res.status);
      }
      students = await res.json();
      sortAndRender();
    } catch (err) {
      message.textContent = "Could not load the marks board: " + err.message;
    }
  }

  sortSelect.addEventListener("change", sortAndRender);
  backBtn.addEventListener("click", () => history.back());
  loadStudents();
}

console.log("Enrolment number: <PUT YOUR FULL ENROLMENT NUMBER HERE>");
