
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

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBDwjeLqS7JOE1fTAjXM7JD_rE7mi1y3BI",
  authDomain: "reyes-4a94d.firebaseapp.com",
  projectId: "reyes-4a94d",
  storageBucket: "reyes-4a94d.firebasestorage.app",
  messagingSenderId: "1071799872712",
  appId: "1:1071799872712:web:3f947b49a844e0827e89fd",
  measurementId: "G-0JLJF6DSN1"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// GOOGLE PROVIDER
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

// REDIRECT DESTINATION
const SUCCESS_REDIRECT_URL =
  "https://sites.google.com/view/jhon-mark-reyes/home";

// HTML ELEMENTS
const authForm = document.getElementById("authForm");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

let currentMode = "signup";
let isSubmitting = false;

// WAIT FOR FIREBASE PERSISTENCE
const authReady = setPersistence(auth, browserLocalPersistence)
  .catch((error) => {
    console.error("Firebase persistence error:", error);
  });

// DISPLAY MESSAGE
function showMessage(text, type = "error") {
  if (!message) return;

  message.textContent = text;
  message.className = `message ${type}`;
  message.style.display = "block";
}

// CLEAR MESSAGE
function clearMessage() {
  if (!message) return;

  message.textContent = "";
  message.style.display = "none";
}

// LOADING STATE
function setLoading(loading) {
  isSubmitting = loading;

  if (submitBtn) {
    submitBtn.disabled = loading;
    submitBtn.textContent = loading
      ? "PLEASE WAIT..."
      : currentMode === "signup"
        ? "CREATE ACCOUNT"
        : "SIGN IN";
  }

  if (googleBtn) {
    googleBtn.disabled = loading;
  }
}

// SWITCH BETWEEN SIGN UP AND LOGIN
function setMode(mode) {
  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  if (signupTab) {
    signupTab.classList.toggle("active", isSignup);
  }

  if (loginTab) {
    loginTab.classList.toggle("active", !isSignup);
  }

  if (fullNameInput) {
    fullNameInput.parentElement.style.display =
      isSignup ? "" : "none";
    fullNameInput.required = isSignup;
  }

  if (confirmPasswordInput) {
    confirmPasswordInput.parentElement.style.display =
      isSignup ? "" : "none";
    confirmPasswordInput.required = isSignup;
  }

  if (submitBtn) {
    submitBtn.textContent = isSignup
      ? "CREATE ACCOUNT"
      : "SIGN IN";
  }

  if (passwordInput) {
    passwordInput.autocomplete = isSignup
      ? "new-password"
      : "current-password";
  }
}

// REDIRECT AFTER SUCCESSFUL AUTHENTICATION
function redirectAfterSuccess() {
  showMessage("SUCCESS! REDIRECTING...", "success");

  window.setTimeout(() => {
    window.location.replace(SUCCESS_REDIRECT_URL);
  }, 1000);
}

// FRIENDLY FIREBASE ERRORS
function getErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account already exists with this email. Please sign in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must be at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Please allow popups and try again.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase Authentication.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please wait and try again.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}

// EMAIL SIGN UP
async function signUpWithEmail() {
  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!fullName) {
    showMessage("Please enter your full name.");
    return;
  }

  if (password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Your passwords do not match.");
    return;
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  // Profile update should not prevent redirect after account creation.
  try {
    await updateProfile(credential.user, {
      displayName: fullName
    });
  } catch (error) {
    console.error("Profile update error:", error);
  }

  redirectAfterSuccess();
}

// EMAIL LOGIN
async function signInWithEmail() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  await signInWithEmailAndPassword(auth, email, password);

  redirectAfterSuccess();
}

// GOOGLE SIGN IN / SIGN UP
async function signInWithGoogle() {
  await signInWithPopup(auth, googleProvider);

  redirectAfterSuccess();
}

// FORM SUBMISSION
if (authForm) {
  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    clearMessage();
    setLoading(true);

    try {
      await authReady;

      if (currentMode === "signup") {
        await signUpWithEmail();
      } else {
        await signInWithEmail();
      }
    } catch (error) {
      console.error("Authentication error:", error);
      showMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  });
}

// GOOGLE BUTTON
if (googleBtn) {
  googleBtn.addEventListener("click", async () => {
    if (isSubmitting) return;

    clearMessage();
    setLoading(true);

    try {
      await authReady;
      await signInWithGoogle();
    } catch (error) {
      console.error("Google authentication error:", error);
      showMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  });
}

// SIGN UP / LOGIN TABS
if (signupTab) {
  signupTab.addEventListener("click", () => {
    setMode("signup");
  });
}

if (loginTab) {
  loginTab.addEventListener("click", () => {
    setMode("login");
  });
}

// SHOW / HIDE PASSWORD
document.querySelectorAll("[data-target]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(
      button.dataset.target
    );

    if (!target) return;

    const isPassword = target.type === "password";
    target.type = isPassword ? "text" : "password";

    button.textContent = isPassword ? "HIDE" : "SHOW";
  });
});

// INITIAL MODE
setMode("signup");
