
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
