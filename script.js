
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* =====================================
   FIREBASE CONFIGURATION
===================================== */

const firebaseConfig = {
  apiKey: "AIzaSyBDwjeLqS7JOE1fTAjXM7JD_rE7mi1y3BI",
  authDomain: "reyes-4a94d.firebaseapp.com",
  projectId: "reyes-4a94d",
  storageBucket: "reyes-4a94d.firebasestorage.app",
  messagingSenderId: "1071799872712",
  appId: "1:1071799872712:web:3f947b49a844e0827e89fd",
  measurementId: "G-0JLJF6DSN1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =====================================
   REDIRECT AFTER SUCCESSFUL AUTH
===================================== */

// IMPORTANT: Replace with your actual ORÉA landing page.

const SUCCESS_REDIRECT_URL =
  "https://YOUR-LANDING-PAGE-URL";

/* =====================================
   GET HTML ELEMENTS
===================================== */

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const heading = document.getElementById("heading");
const description = document.getElementById("description");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

let currentMode = "signup";
let busy = false;

/* =====================================
   FIREBASE PERSISTENCE
===================================== */

try {
  await setPersistence(auth, browserLocalPersistence);
} catch (error) {
  console.error("Persistence error:", error);
  showMessage("Unable to initialize authentication. Please reload.");
}

/* =====================================
   MESSAGE HANDLER
===================================== */

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = "message " + type;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

/* =====================================
   LOADING HANDLER
===================================== */

function setLoading(state, text = "") {
  busy = state;

  submitBtn.disabled = state;
  googleBtn.disabled = state;
  signupTab.disabled = state;
  loginTab.disabled = state;

  submitBtn.textContent = state
    ? text
    : currentMode === "signup"
      ? "CREATE MY ACCOUNT ↗"
      : "SIGN IN ↗";

  googleBtn.innerHTML = state
    ? "PLEASE WAIT..."
    : '<span class="google-icon">G</span> CONTINUE WITH GOOGLE';
}

/* =====================================
   SUCCESSFUL REDIRECT
===================================== */

function redirectAfterSuccess() {

  showMessage(
    "Authentication successful! Welcome to ORÉA. Redirecting...",
    "success"
  );

  // Redirect ONLY after Firebase confirms success.

  window.setTimeout(() => {
    window.location.replace(SUCCESS_REDIRECT_URL);
  }, 1000);
}

/* =====================================
   SWITCH SIGNUP / LOGIN
===================================== */

function setMode(mode) {

  if (busy) return;

  currentMode = mode;

  clearMessage();

  const isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  loginTab.classList.toggle("active", !isSignup);

  nameField.style.display = isSignup ? "block" : "none";
  confirmField.style.display = isSignup ? "block" : "none";

  fullName.required = isSignup;
  confirmPassword.required = isSignup;

  password.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  confirmPassword.value = "";

  if (isSignup) {

    heading.innerHTML = "Become<br>part of <em>ORÉA.</em>";

    description.textContent =
      "An expression of individuality begins here. Join our world and discover beauty beyond the ordinary.";

    submitBtn.textContent = "CREATE MY ACCOUNT ↗";

  } else {

    heading.innerHTML = "Welcome<br>back to <em>ORÉA.</em>";

    description.textContent =
      "Your world of individuality awaits. Sign in to continue your ORÉA experience.";

    submitBtn.textContent = "SIGN IN ↗";
  }
}

signupTab.addEventListener("click", () => {
  setMode("signup");
});

loginTab.addEventListener("click", () => {
  setMode("login");
});

/* =====================================
   SHOW / HIDE PASSWORD
===================================== */

document.querySelectorAll(".toggle-password").forEach(button => {

  button.addEventListener("click", () => {

    const target = document.getElementById(
      button.dataset.target
    );

    const showing = target.type === "text";

    target.type = showing ? "password" : "text";

    button.textContent = showing ? "SHOW" : "HIDE";
  });

});

/* =====================================
   EMAIL SIGNUP AND LOGIN
===================================== */

authForm.addEventListener("submit", async event => {

  event.preventDefault();

  if (busy) return;

  clearMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;
  const name = fullName.value.trim();

  if (!userEmail || !userPassword) {
    showMessage("Please complete your email and password.");
    return;
  }

  if (currentMode === "signup") {

    if (!name) {
      showMessage("Please enter your full name.");
      return;
    }

    if (userPassword.length < 6) {
      showMessage("Password must contain at least 6 characters.");
      return;
    }

    if (userPassword !== confirmPassword.value) {
      showMessage("Your passwords do not match.");
      return;
    }
  }

  try {

    if (currentMode === "signup") {

      setLoading(true, "CREATING YOUR ACCOUNT...");

      // Create Firebase account

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          userEmail,
          userPassword
        );

      // Save user's display name

      await updateProfile(userCredential.user, {
        displayName: name
      });

      // Redirect after successful registration

      redirectAfterSuccess();

    } else {

      setLoading(true, "SIGNING YOU IN...");

      // Sign in existing user

      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      // Redirect after successful login

      redirectAfterSuccess();
    }

  } catch (error) {

    console.error("Email authentication error:", error);

    showMessage(getFriendlyError(error.code));

    setLoading(false);
  }

});

/* =====================================
   GOOGLE SIGNUP / SIGNIN
===================================== */

googleBtn.addEventListener("click", async () => {

  if (busy) return;

  clearMessage();

  try {

    setLoading(true, "CONNECTING TO GOOGLE...");

    // Firebase creates a new account for a first-time
    // Google user or signs in an existing Google user.

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    console.log(
      "Google authentication successful:",
      result.user.email
    );

    // Redirect only after Google authentication succeeds.

    redirectAfterSuccess();

  } catch (error) {

    console.error("Google authentication error:", error);

    showMessage(getFriendlyError(error.code));

    setLoading(false);
  }

});

/* =====================================
   FRIENDLY FIREBASE ERROR MESSAGES
===================================== */

function getFriendlyError(code) {

  const errors = {

    "auth/email-already-in-use":
      "This email already has an account. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password is too weak. Use at least 6 characters.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google sign-in popup.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase."

  };

  return errors[code] ||
    "Something went wrong. Please try again.";
}
