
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

/* =================================
   FIREBASE CONFIGURATION
================================= */

// Replace these values with your ORÉA Firebase config.

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =================================
   REDIRECT CONFIGURATION
================================= */

// Change this to your actual ORÉA landing page URL.

const SUCCESS_REDIRECT_URL =
  "https://YOUR-LANDING-PAGE-URL";

/* =================================
   ELEMENTS
================================= */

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

/* =================================
   FIREBASE PERSISTENCE
================================= */

await setPersistence(auth, browserLocalPersistence);

/* =================================
   MESSAGE FUNCTION
================================= */

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = "message " + type;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

/* =================================
   LOADING STATE
================================= */

function setLoading(state, text = "") {
  busy = state;

  submitBtn.disabled = state;
  googleBtn.disabled = state;

  submitBtn.textContent = state
    ? text
    : currentMode === "signup"
      ? "CREATE MY ACCOUNT ↗"
      : "SIGN IN ↗";

  googleBtn.textContent = state
    ? "PLEASE WAIT..."
    : "G  CONTINUE WITH GOOGLE";
}

/* =================================
   SUCCESS REDIRECT
================================= */

function redirectAfterSuccess() {
  showMessage("Welcome to ORÉA. Redirecting...", "success");

  setTimeout(() => {
    window.location.assign(SUCCESS_REDIRECT_URL);
  }, 900);
}

/* =================================
   SWITCH SIGNUP / LOGIN
================================= */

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

signupTab.addEventListener("click", () => setMode("signup"));
loginTab.addEventListener("click", () => setMode("login"));

/* =================================
   SHOW / HIDE PASSWORD
================================= */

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

/* =================================
   EMAIL AUTHENTICATION
================================= */

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (busy) return;

  clearMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;
  const name = fullName.value.trim();

  if (!userEmail || !userPassword) {
    showMessage("Please complete all required fields.");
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
    setLoading(
      true,
      currentMode === "signup"
        ? "CREATING ACCOUNT..."
        : "SIGNING IN..."
    );

    if (currentMode === "signup") {

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          userEmail,
          userPassword
        );

      await updateProfile(userCredential.user, {
        displayName: name
      });

      redirectAfterSuccess();

    } else {

      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      redirectAfterSuccess();
    }

  } catch (error) {
    console.error("Authentication error:", error);

    showMessage(getFriendlyError(error.code));

    setLoading(false);
  }
});

/* =================================
   GOOGLE AUTHENTICATION
================================= */

googleBtn.addEventListener("click", async () => {

  if (busy) return;

  clearMessage();

  try {

    setLoading(true, "CONNECTING TO GOOGLE...");

    await signInWithPopup(auth, googleProvider);

    redirectAfterSuccess();

  } catch (error) {

    console.error("Google authentication error:", error);

    showMessage(getFriendlyError(error.code));

    setLoading(false);
  }
});

/* =================================
   FRIENDLY ERROR MESSAGES
================================= */

function getFriendlyError(code) {

  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in instead.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Please choose a stronger password.",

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
      "This domain is not authorized in Firebase.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection."
  };

  return errors[code] ||
    "Something went wrong. Please try again.";
}
