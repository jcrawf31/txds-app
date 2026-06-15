import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const client = createClient(
  "https://haofevubmgoanhixshvc.supabase.co",
  "sb_publishable_RU1tH-_WGHAH9VUYn_E3Vw_c0w6hSf0"
);

const loginBtn = document.getElementById("loginBtn");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const errorMessage = document.getElementById("errorMessage");
const forgotPasswordLink = document.getElementById("forgotPasswordLink");

// LOGIN HANDLER
loginBtn.addEventListener("click", async () => {
  errorMessage.textContent = "";

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    errorMessage.textContent = "Please enter both email and password.";
    return;
  }

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    errorMessage.textContent = error.message;
    return;
  }

  // Redirect to dashboard
  window.location.href = "dashboard.html";
});

// FORGOT PASSWORD
forgotPasswordLink.addEventListener("click", async () => {
  const email = prompt("Enter your email to reset your password:");

  if (!email) return;

  const { error } = await client.auth.resetPasswordForEmail(email);

  if (error) {
    alert("Error: " + error.message);
  } else {
    alert("Password reset email sent.");
  }
});
