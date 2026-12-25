
const API_BASE = window.location.hostname === "localhost"
  ? "http://localhost:3000"
  : "https://portfolio-task3-fullstack.onrender.com";

// Contact Form
const form = document.getElementById("contactForm");

if (form) {
  form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();
    const result = document.getElementById("formMessage");

    if (!name || !email || !subject || !message) {
      result.textContent = "Please fill in all fields.";
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      result.textContent = "Thank you! Your message has been sent successfully.";
      form.reset();
    } catch (error) {
      result.textContent = error.message || "Unable to send message.";
    }
  });
}

// Helper function for authentication requests
async function authRequest(endpoint, method, body) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

// Sign Up
document.getElementById("registerForm")?.addEventListener("submit", async function(event) {
  event.preventDefault();

  const result = document.getElementById("registerMessage");

  try {
    const data = await authRequest("/api/register", "POST", {
      name: document.getElementById("registerName").value.trim(),
      email: document.getElementById("registerEmail").value.trim(),
      password: document.getElementById("registerPassword").value
    });

    result.textContent = data.message;
    this.reset();
  } catch (error) {
    result.textContent = error.message;
  }
});

// Login
document.getElementById("loginForm")?.addEventListener("submit", async function(event) {
  event.preventDefault();

  const result = document.getElementById("loginMessage");

  try {
    const data = await authRequest("/api/login", "POST", {
      email: document.getElementById("loginEmail").value.trim(),
      password: document.getElementById("loginPassword").value
    });

    result.textContent = `Welcome, ${data.user.name}! Login successful.`;
    this.reset();
  } catch (error) {
    result.textContent = error.message;
  }
});

// Forgot Password
document.getElementById("forgotForm")?.addEventListener("submit", async function(event) {
  event.preventDefault();

  const result = document.getElementById("forgotMessage");

  try {
    const data = await authRequest("/api/forgot-password", "POST", {
      email: document.getElementById("forgotEmail").value.trim()
    });

    result.textContent = data.message;

    if (data.resetToken) {
      document.getElementById("resetEmail").value =
        document.getElementById("forgotEmail").value.trim();

      document.getElementById("resetToken").value = data.resetToken;
      result.textContent += " Development reset token filled in below.";
    }
  } catch (error) {
    result.textContent = error.message;
  }
});
// Auto-fill reset form from email link
// Auto-fill and show reset form from email link
const resetParams = new URLSearchParams(window.location.search);
const emailFromLink = resetParams.get("email");
const tokenFromLink = resetParams.get("resetToken");

if (emailFromLink && tokenFromLink) {
  document.getElementById("resetEmail").value = emailFromLink;
  document.getElementById("resetToken").value = tokenFromLink;

  const resetForm = document.getElementById("resetForm");
  resetForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  document.getElementById("auth").scrollIntoView({
    behavior: "smooth"
  });
}

// Reset Password
document.getElementById("resetForm")?.addEventListener("submit", async function(event) {
  event.preventDefault();

  const result = document.getElementById("resetMessage");

  try {
    const data = await authRequest("/api/reset-password", "POST", {
      email: document.getElementById("resetEmail").value.trim(),
      token: document.getElementById("resetToken").value.trim(),
      newPassword: document.getElementById("newPassword").value
    });

    result.textContent = data.message;
    this.reset();
  } catch (error) {
    result.textContent = error.message;
  }
});

// View Protected Profile
document.getElementById("profileButton")?.addEventListener("click", async function() {
  const result = document.getElementById("profileMessage");

  try {
    const data = await authRequest("/api/profile", "GET");

    result.textContent =
      `Logged in as: ${data.user.name} (${data.user.email})`;
  } catch (error) {
    result.textContent = error.message;
  }
});

// Logout
document.getElementById("logoutButton")?.addEventListener("click", async function() {
  const result = document.getElementById("profileMessage");

  try {
    const data = await authRequest("/api/logout", "POST");
    result.textContent = data.message;
  } catch (error) {
    result.textContent = error.message;
  }
});

// ================= TASK 5 PROJECT CRUD =================

let projectCurrentPage = 1;
const projectLimit = 5;

const projectForm = document.getElementById("projectForm");
const projectList = document.getElementById("projectList");
const projectMessage = document.getElementById("projectMessage");
const projectLoading = document.getElementById("projectLoading");
const projectSearch = document.getElementById("projectSearch");
const projectFilter = document.getElementById("projectFilter");

async function loadProjects() {
  if (!projectList) return;

  projectLoading.textContent = "Loading projects...";
  projectList.innerHTML = "";

  try {
    const params = new URLSearchParams({
      page: projectCurrentPage,
      limit: projectLimit,
      search: projectSearch?.value.trim() || "",
      category: projectFilter?.value || ""
    });

    const response = await fetch(
      `${API_BASE}/api/projects?${params}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to load projects.");
    }

    projectLoading.textContent = "";

    if (result.data.length === 0) {
      projectList.textContent = "No projects found.";
    }

    result.data.forEach(project => {
      const card = document.createElement("div");
      card.className = "card";

      const title = document.createElement("h3");
      title.textContent = project.title;

      const description = document.createElement("p");
      description.textContent = project.description;

      const technology = document.createElement("p");
      technology.textContent = "Technology: " + project.technology;

      const category = document.createElement("p");
      category.textContent = "Category: " + (project.category || "Other");

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "btn";
      editButton.textContent = "Edit";
      editButton.addEventListener("click", () => editProject(project));

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => deleteProject(project.id));

      card.append(title, description, technology, category);

      if (project.project_url) {
        const link = document.createElement("a");
        link.href = project.project_url;
        link.textContent = "View Project";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.appendChild(link);
      }

      card.append(editButton, deleteButton);
      projectList.appendChild(card);
    });

    const pagination = result.pagination;

    document.getElementById("pageInfo").textContent =
      `Page ${pagination.currentPage} of ${pagination.totalPages}`;

    document.getElementById("previousPage").disabled =
      pagination.currentPage <= 1;

    document.getElementById("nextPage").disabled =
      pagination.currentPage >= pagination.totalPages;

  } catch (error) {
    projectLoading.textContent = error.message || "Something went wrong.";
  }
}

// CREATE / UPDATE PROJECT
projectForm?.addEventListener("submit", async function(event) {
  event.preventDefault();

  const id = document.getElementById("projectId").value;

  const project = {
    title: document.getElementById("projectTitle").value.trim(),
    description: document.getElementById("projectDescription").value.trim(),
    technology: document.getElementById("projectTechnology").value.trim(),
    category: document.getElementById("projectCategory").value.trim(),
    project_url: document.getElementById("projectUrl").value.trim()
  };

  projectMessage.textContent = "Saving project...";

  try {
    const response = await fetch(
      id ? `${API_BASE}/api/projects/${id}` : `${API_BASE}/api/projects`,
      {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(project)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to save project.");
    }

    projectMessage.textContent = result.message;
    projectForm.reset();
    document.getElementById("projectId").value = "";
    document.getElementById("projectSubmit").textContent = "Add Project";

    projectCurrentPage = 1;
    await loadProjects();

  } catch (error) {
    projectMessage.textContent = error.message;
  }
});

// EDIT PROJECT
function editProject(project) {
  document.getElementById("projectId").value = project.id;
  document.getElementById("projectTitle").value = project.title;
  document.getElementById("projectDescription").value = project.description;
  document.getElementById("projectTechnology").value = project.technology;
  document.getElementById("projectCategory").value = project.category || "";
  document.getElementById("projectUrl").value = project.project_url || "";

  document.getElementById("projectSubmit").textContent = "Update Project";
  projectMessage.textContent = "Editing project...";
  projectForm.scrollIntoView({ behavior: "smooth" });
}

// CANCEL EDIT
document.getElementById("cancelEdit")?.addEventListener("click", function() {
  projectForm?.reset();
  document.getElementById("projectId").value = "";
  document.getElementById("projectSubmit").textContent = "Add Project";
  projectMessage.textContent = "";
});

// DELETE PROJECT
async function deleteProject(id) {
  if (!confirm("Are you sure you want to delete this project?")) return;

  projectMessage.textContent = "Deleting project...";

  try {
    const response = await fetch(`${API_BASE}/api/projects/${id}`, {
      method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to delete project.");
    }

    projectMessage.textContent = result.message;
    await loadProjects();

  } catch (error) {
    projectMessage.textContent = error.message;
  }
}

// SEARCH
let projectSearchTimer;

projectSearch?.addEventListener("input", function() {
  clearTimeout(projectSearchTimer);

  projectSearchTimer = setTimeout(() => {
    projectCurrentPage = 1;
    loadProjects();
  }, 400);
});

// CATEGORY FILTER
projectFilter?.addEventListener("change", function() {
  projectCurrentPage = 1;
  loadProjects();
});

// PAGINATION
document.getElementById("previousPage")?.addEventListener("click", function() {
  if (projectCurrentPage > 1) {
    projectCurrentPage--;
    loadProjects();
  }
});

document.getElementById("nextPage")?.addEventListener("click", function() {
  projectCurrentPage++;
  loadProjects();
});

// INITIAL LOAD
loadProjects();

// ================= END TASK 5 =================

