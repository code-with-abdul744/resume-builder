/* =========================================================
   ResumeCraft - script.js
   1. Settings and sample data
   2. Page elements
   3. Saving and loading (localStorage)
   4. Small helper functions
   5. Form entries (education, projects, experience)
   6. Resume preview
   7. Template and color theme
   8. Validation
   9. Buttons (download, clear, hero form)
   10. Start the app
   ========================================================= */


/* ---------- 1. Settings and sample data ---------- */

const STORAGE_KEY = "resumeBuilderData";

// Fields that are a single input or textarea (the id is also the data key)
const SIMPLE_FIELDS = [
  "fullName", "jobTitle", "email", "phone", "city",
  "summary", "skills", "certifications", "achievements"
];

// Fields inside each repeatable entry (used to build the form boxes)
const ENTRY_FIELDS = {
  education: [
    { key: "degree", label: "Degree / course", placeholder: "Bachelor of Computer Applications" },
    { key: "school", label: "College / school", placeholder: "Future University, Bareilly" },
    { key: "year", label: "Years", placeholder: "2023 - 2026" }
  ],
  projects: [
    { key: "title", label: "Project name", placeholder: "Personal Portfolio Website" },
    { key: "tech", label: "Technologies used", placeholder: "HTML, CSS, JavaScript" },
    { key: "details", label: "What did you build?", placeholder: "One or two lines about the project.", multiline: true }
  ],
  experience: [
    { key: "role", label: "Role", placeholder: "Web Development Intern" },
    { key: "company", label: "Company", placeholder: "BrightByte Solutions, Lucknow" },
    { key: "duration", label: "Duration", placeholder: "Jun 2025 - Aug 2025" },
    { key: "details", label: "What did you do?", placeholder: "Your main tasks and results.", multiline: true }
  ]
};

const SAMPLE_DATA = {
  fullName: "Neha Verma",
  jobTitle: "Junior Web Developer",
  email: "neha.verma@example.com",
  phone: "9876543210",
  city: "Lucknow, Uttar Pradesh",
  summary: "BCA student with hands-on practice in HTML, CSS and JavaScript. I enjoy turning simple ideas into clean, working web pages and I am looking for an entry-level developer role where I can learn from a team.",
  skills: "HTML, CSS, JavaScript, Git and GitHub, Responsive Design, C++ Basics",
  certifications: "Web Development Foundations (online course)\nPython for Beginners (online course)",
  achievements: "Built five small web projects and uploaded them on GitHub\nRepresented the college in an inter-college coding quiz",
  education: [
    { degree: "Bachelor of Computer Applications (BCA)", school: "Future University, Bareilly", year: "2023 - 2026" },
    { degree: "Intermediate (12th), Science", school: "City Inter College, Lucknow", year: "2021 - 2023" }
  ],
  projects: [
    { title: "Personal Portfolio Website", tech: "HTML, CSS, JavaScript", details: "Responsive portfolio with a project gallery and a contact form that checks the input." },
    { title: "To-Do List App", tech: "HTML, CSS, JavaScript", details: "Add, complete and delete tasks. Tasks are saved in the browser with localStorage." }
  ],
  experience: [
    { role: "Web Development Intern", company: "BrightByte Solutions, Lucknow", duration: "Jun 2025 - Aug 2025", details: "Fixed layout bugs on the company website and built two landing pages from design files." }
  ],
  template: "classic",
  color: "#3a6746"
};

function createEmptyData() {
  return {
    fullName: "", jobTitle: "", email: "", phone: "", city: "",
    summary: "", skills: "", certifications: "", achievements: "",
    education: [{}], projects: [{}], experience: [{}],
    template: "classic",
    color: "#3a6746"
  };
}


/* ---------- 2. Page elements ---------- */

const resumeForm = document.getElementById("resumeForm");
const resumePreview = document.getElementById("resumePreview");
const statusMessage = document.getElementById("statusMessage");
const heroForm = document.getElementById("heroForm");
const heroNameInput = document.getElementById("heroNameInput");
const builderSection = document.getElementById("builder");

const entryLists = {
  education: document.getElementById("educationList"),
  projects: document.getElementById("projectsList"),
  experience: document.getElementById("experienceList")
};


/* ---------- 3. Saving and loading (localStorage) ---------- */

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
  } catch (error) {
    // Storage can be blocked (private mode). The app still works without saving.
  }
}

function loadData() {
  try {
    const savedText = localStorage.getItem(STORAGE_KEY);
    if (savedText) {
      return { ...createEmptyData(), ...JSON.parse(savedText) };
    }
  } catch (error) {
    // Saved data was unreadable, so we fall back to the sample below.
  }
  return JSON.parse(JSON.stringify(SAMPLE_DATA));
}

let resumeData = loadData();


/* ---------- 4. Small helper functions ---------- */

// Stops user text from being read as HTML
function escapeHtml(text) {
  const replacements = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (character) => replacements[character]);
}

function splitLines(text) {
  return text.split("\n").map((line) => line.trim()).filter(Boolean);
}

function splitByComma(text) {
  return text.split(",").map((part) => part.trim()).filter(Boolean);
}

function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = "status-message " + (type || "");
}

function scrollToBuilder() {
  builderSection.scrollIntoView({ behavior: "smooth" });
}


/* ---------- 5. Form entries (education, projects, experience) ---------- */

function fillSimpleFields() {
  SIMPLE_FIELDS.forEach((fieldId) => {
    document.getElementById(fieldId).value = resumeData[fieldId];
  });
}

function createEntryHtml(section, index, entry) {
  const fieldsHtml = ENTRY_FIELDS[section].map((field) => {
    const value = escapeHtml(entry[field.key] || "");
    const attributes = `data-section="${section}" data-index="${index}" data-field="${field.key}"`;
    const inputHtml = field.multiline
      ? `<textarea rows="2" ${attributes} placeholder="${field.placeholder}">${value}</textarea>`
      : `<input type="text" ${attributes} value="${value}" placeholder="${field.placeholder}">`;
    return `<label class="field"><span>${field.label}</span>${inputHtml}</label>`;
  }).join("");

  return `
    <div class="entry-box">
      ${fieldsHtml}
      <button type="button" class="remove-button" data-remove-section="${section}" data-remove-index="${index}">Remove</button>
    </div>`;
}

function renderEntryList(section) {
  entryLists[section].innerHTML = resumeData[section]
    .map((entry, index) => createEntryHtml(section, index, entry))
    .join("");
}

function renderAllEntryLists() {
  Object.keys(entryLists).forEach(renderEntryList);
}

function addEntry(section) {
  resumeData[section].push({});
  renderEntryList(section);
  updatePreview();
}

function removeEntry(section, index) {
  resumeData[section].splice(index, 1);
  renderEntryList(section);
  updatePreview();
}

// One listener handles typing in every field of the form
resumeForm.addEventListener("input", (event) => {
  const field = event.target;

  if (field.dataset.section) {
    resumeData[field.dataset.section][field.dataset.index][field.dataset.field] = field.value;
  } else if (SIMPLE_FIELDS.includes(field.id)) {
    resumeData[field.id] = field.value;
    validateField(field.id);
  }
  updatePreview();
});

// One listener handles the "Add" and "Remove" buttons
resumeForm.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-section]");
  const removeButton = event.target.closest("[data-remove-section]");

  if (addButton) {
    addEntry(addButton.dataset.addSection);
  }
  if (removeButton) {
    removeEntry(removeButton.dataset.removeSection, Number(removeButton.dataset.removeIndex));
  }
});


/* ---------- 6. Resume preview ---------- */

function buildSection(title, bodyHtml) {
  if (!bodyHtml) {
    return "";
  }
  return `<section class="resume-section"><h3>${title}</h3>${bodyHtml}</section>`;
}

function buildListHtml(lines) {
  if (lines.length === 0) {
    return "";
  }
  const itemsHtml = lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
  return `<ul class="resume-list">${itemsHtml}</ul>`;
}

function buildEducationHtml() {
  return resumeData.education
    .filter((item) => item.degree || item.school)
    .map((item) => `
      <div class="resume-item">
        <div class="resume-item-top"><strong>${escapeHtml(item.degree || "")}</strong><span>${escapeHtml(item.year || "")}</span></div>
        <div>${escapeHtml(item.school || "")}</div>
      </div>`)
    .join("");
}

function buildProjectsHtml() {
  return resumeData.projects
    .filter((item) => item.title)
    .map((item) => `
      <div class="resume-item">
        <div class="resume-item-top"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.tech || "")}</span></div>
        <div>${escapeHtml(item.details || "")}</div>
      </div>`)
    .join("");
}

function buildExperienceHtml() {
  return resumeData.experience
    .filter((item) => item.role || item.company)
    .map((item) => `
      <div class="resume-item">
        <div class="resume-item-top"><strong>${escapeHtml(item.role || "")}</strong><span>${escapeHtml(item.duration || "")}</span></div>
        <div><em>${escapeHtml(item.company || "")}</em></div>
        <div>${escapeHtml(item.details || "")}</div>
      </div>`)
    .join("");
}

function buildSkillsHtml() {
  return splitByComma(resumeData.skills)
    .map((skill) => `<span class="skill-chip">${escapeHtml(skill)}</span>`)
    .join("");
}

function updatePreview() {
  const contactParts = [resumeData.email, resumeData.phone, resumeData.city]
    .filter(Boolean)
    .map(escapeHtml);

  resumePreview.innerHTML = `
    <header class="resume-header">
      <h2>${escapeHtml(resumeData.fullName) || "Your Name"}</h2>
      <p class="resume-role">${escapeHtml(resumeData.jobTitle)}</p>
      <p class="resume-contact">${contactParts.join(" &nbsp;|&nbsp; ")}</p>
    </header>
    ${buildSection("Career Objective", resumeData.summary ? `<p>${escapeHtml(resumeData.summary)}</p>` : "")}
    ${buildSection("Education", buildEducationHtml())}
    ${buildSection("Skills", buildSkillsHtml())}
    ${buildSection("Projects", buildProjectsHtml())}
    ${buildSection("Experience", buildExperienceHtml())}
    ${buildSection("Certifications", buildListHtml(splitLines(resumeData.certifications)))}
    ${buildSection("Achievements", buildListHtml(splitLines(resumeData.achievements)))}`;

  resumePreview.className = `resume template-${resumeData.template}`;
  resumePreview.style.setProperty("--resume-color", resumeData.color);
  saveData();
}


/* ---------- 7. Template and color theme ---------- */

function highlightActiveChoices() {
  document.querySelectorAll("#templateButtons [data-template]").forEach((button) => {
    button.classList.toggle("active", button.dataset.template === resumeData.template);
  });
  document.querySelectorAll("#colorSwatches [data-color]").forEach((swatch) => {
    swatch.classList.toggle("active", swatch.dataset.color === resumeData.color);
  });
}

document.addEventListener("click", (event) => {
  const templateButton = event.target.closest("[data-template]");
  const colorSwatch = event.target.closest("[data-color]");

  if (templateButton) {
    resumeData.template = templateButton.dataset.template;
    // Buttons in the "Templates" cards also take the visitor to the builder
    if (templateButton.closest("#templates")) {
      scrollToBuilder();
    }
  }
  if (colorSwatch) {
    resumeData.color = colorSwatch.dataset.color;
  }
  if (templateButton || colorSwatch) {
    highlightActiveChoices();
    updatePreview();
  }
});


/* ---------- 8. Validation ---------- */

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 12;
}

// Shows an error under one field. Returns true when the field is fine.
function validateField(fieldId) {
  const errorBox = document.getElementById(fieldId + "Error");
  if (!errorBox) {
    return true;
  }

  const value = resumeData[fieldId].trim();
  let message = "";

  if (fieldId === "fullName" && value === "") {
    message = "Please enter your name.";
  }
  if (fieldId === "email" && !isValidEmail(value)) {
    message = "Enter a valid email, like name@example.com.";
  }
  if (fieldId === "phone" && !isValidPhone(value)) {
    message = "Enter a valid phone number, like 9876543210.";
  }

  errorBox.textContent = message;
  return message === "";
}

function validateRequiredFields() {
  const results = ["fullName", "email", "phone"].map((fieldId) => validateField(fieldId));
  return results.every(Boolean);
}


/* ---------- 9. Buttons (download, clear, hero form) ---------- */

function downloadPdf() {
  if (!validateRequiredFields()) {
    showStatus("Please fix the highlighted fields first.", "error");
    return;
  }
  showStatus("Choose 'Save as PDF' in the print window.", "success");
  window.print();
}

function clearAll() {
  if (!confirm("Clear all fields? This cannot be undone.")) {
    return;
  }
  // Keep the chosen template and color
  resumeData = { ...createEmptyData(), template: resumeData.template, color: resumeData.color };

  fillSimpleFields();
  renderAllEntryLists();
  document.querySelectorAll(".field .error").forEach((errorBox) => { errorBox.textContent = ""; });
  updatePreview();
  showStatus("All fields cleared.", "success");
}

document.getElementById("downloadButton").addEventListener("click", downloadPdf);
document.getElementById("clearButton").addEventListener("click", clearAll);

heroForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const typedName = heroNameInput.value.trim();

  if (typedName) {
    resumeData.fullName = typedName;
    fillSimpleFields();
    validateField("fullName");
    updatePreview();
  }
  scrollToBuilder();
  document.getElementById("fullName").focus({ preventScroll: true });
});


/* ---------- 10. Start the app ---------- */

function startApp() {
  fillSimpleFields();
  renderAllEntryLists();
  highlightActiveChoices();
  updatePreview();
}

startApp();
