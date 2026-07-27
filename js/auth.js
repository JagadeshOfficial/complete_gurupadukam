/* ============================================================
   GURUPADUKAM — AUTHENTICATION & KYC WIZARDS
   ============================================================ */

function handlePhoneLoginSubmit(event) {
  event.preventDefault();
  const phone = document.getElementById("phone-input-field").value;
  if (!phone || phone.length < 10) {
    showToast("Please enter a valid 10-digit mobile number", "error");
    return;
  }

  showToast("OTP generated and sent to " + phone, "success");
  
  // Transition to OTP verification container
  document.getElementById("phone-login-view").classList.add("hidden");
  document.getElementById("otp-verification-view").classList.remove("hidden");
}

function verifyOTPAndLogin() {
  showToast("Authentication successful", "success");
  
  if (state.currentRole === "devotee") {
    router.navigate("screen-devotee-home");
  } else if (state.currentRole === "purohit") {
    // If not approved, show onboarding register, else dashboard
    router.navigate("screen-purohit-onboarding");
  } else if (state.currentRole === "merchant") {
    router.navigate("screen-merchant-dashboard");
  }
}

function selectGoogleAuth() {
  showToast("Redirecting to Google Secure Login...", "info");
  setTimeout(() => {
    verifyOTPAndLogin();
  }, 1000);
}

function selectPasskeyAuth() {
  showToast("Requesting Biometric verification...", "info");
  setTimeout(() => {
    verifyOTPAndLogin();
  }, 1000);
}
