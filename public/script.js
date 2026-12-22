
const form = document.getElementById("contactForm");

form.addEventListener("submit", async function(event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();
  const result = document.getElementById("formMessage");

  if (!name || !email || !subject || !message) {
    result.textContent = "Please fill in all fields.";
    result.style.color = "red";
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    result.textContent = "Please enter a valid email.";
    result.style.color = "red";
    return;
  }

  result.textContent = "Sending...";
  result.style.color = "blue";

  try {
    const response = await fetch(
      "https://portfolio-task3-fullstack.onrender.com/api/contacts",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to send message.");
    }

    result.textContent = "Thank you! Your message has been sent successfully.";
    result.style.color = "green";
    form.reset();

  } catch (error) {
    console.error(error);
    result.textContent = "Unable to send message. Please try again.";
    result.style.color = "red";
  }
});
