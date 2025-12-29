import React, { useState } from "react";
import { supabase } from "./supabaseClient";
import "./Login.css";

function Login() {
  const [loading, setLoading] = useState(false);
  const [identifier, setIdentifier] = useState(""); // email or phone
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("identifier"); // identifier, auth-choice, password, otp-verify, signup
  const [authMethod, setAuthMethod] = useState(""); // password or otp
  const [isNewUser, setIsNewUser] = useState(false);
  const [message, setMessage] = useState("");

  // Check if identifier is email or phone
  const isEmail = (value) => {
    return value.includes("@");
  };

  const isPhone = (value) => {
    return /^\d{10}$/.test(value);
  };

  const formatIdentifier = () => {
    if (isEmail(identifier)) {
      return { type: "email", value: identifier };
    } else if (isPhone(identifier)) {
      return { type: "phone", value: `+91${identifier}` };
    }
    return null;
  };

  // Step 1: Submit email/phone to check if user exists
  const handleIdentifierSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formatted = formatIdentifier();
    if (!formatted) {
      setMessage("Please enter a valid email or 10-digit phone number");
      setLoading(false);
      return;
    }

    // For simplicity, we'll assume user exists and let them choose auth method
    // In production, you'd check with Supabase if user exists
    setStep("auth-choice");
    setLoading(false);
  };

  // Step 2a: Sign in with password
  const handlePasswordSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formatted = formatIdentifier();

    if (formatted.type === "email") {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formatted.value,
        password: password,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Successfully signed in!");
      }
    } else if (formatted.type === "phone") {
      // For phone with password, we need to store passwords separately
      // Since Supabase phone auth is primarily OTP-based,
      // we'll use a workaround: sign up with phone and password together
      const { data, error } = await supabase.auth.signInWithPassword({
        phone: formatted.value,
        password: password,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Successfully signed in!");
      }
    }
    setLoading(false);
  };

  // Step 2b: Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formatted = formatIdentifier();

    if (formatted.type === "email") {
      const { data, error } = await supabase.auth.signInWithOtp({
        email: formatted.value,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setStep("otp-verify");
        setMessage("OTP sent to your email!");
      }
    } else if (formatted.type === "phone") {
      const { data, error } = await supabase.auth.signInWithOtp({
        phone: formatted.value,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setStep("otp-verify");
        setMessage("OTP sent to your phone!");
      }
    }
    setLoading(false);
  };

  // Step 3: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formatted = formatIdentifier();

    const verifyOptions = {
      token: otp,
      type: formatted.type === "email" ? "email" : "sms",
    };

    if (formatted.type === "email") {
      verifyOptions.email = formatted.value;
    } else {
      verifyOptions.phone = formatted.value;
    }

    const { data, error } = await supabase.auth.verifyOtp(verifyOptions);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Successfully verified!");
    }
    setLoading(false);
  };

  // Sign up new user
  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formatted = formatIdentifier();

    if (formatted.type === "email") {
      const { data, error } = await supabase.auth.signUp({
        email: formatted.value,
        password: password,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Account created! Check your email for verification.");
      }
    } else if (formatted.type === "phone") {
      // Sign up with phone and password
      const { data, error } = await supabase.auth.signUp({
        phone: formatted.value,
        password: password,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Account created! OTP sent for verification.");
        setStep("otp-verify");
      }
    }
    setLoading(false);
  };

  const handleChangeIdentifier = () => {
    setStep("identifier");
    setIdentifier("");
    setPassword("");
    setOtp("");
    setMessage("");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Step 1: Enter Email or Phone */}
        {step === "identifier" && (
          <>
            <h1>Sign In</h1>
            <form onSubmit={handleIdentifierSubmit}>
              <div className="form-group">
                <label>Email or Mobile Number</label>
                <input
                  type="text"
                  placeholder="Enter email or 10-digit phone"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
                <small style={{ color: "#666", fontSize: "0.85rem" }}>
                  Email: example@email.com or Phone: 10 digits (9876543210)
                </small>
              </div>

              <button type="submit" disabled={loading} className="submit-btn">
                {loading ? "Please wait..." : "Continue"}
              </button>
            </form>
          </>
        )}

        {/* Step 2: Choose Authentication Method */}
        {step === "auth-choice" && (
          <>
            <h1>Sign In</h1>
            <div className="identifier-display">
              <p style={{ color: "#666", marginBottom: "1rem" }}>
                Signing in as: <strong>{identifier}</strong>
                <button
                  onClick={handleChangeIdentifier}
                  style={{
                    marginLeft: "10px",
                    background: "none",
                    border: "none",
                    color: "#667eea",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Change
                </button>
              </p>
            </div>

            <div className="auth-options">
              <button
                onClick={() => {
                  setAuthMethod("password");
                  setStep("password");
                }}
                className="submit-btn"
                style={{ marginBottom: "1rem" }}
              >
                Sign in with Password
              </button>

              <button
                onClick={() => {
                  setAuthMethod("otp");
                  handleSendOtp(new Event("submit"));
                }}
                className="submit-btn"
                style={{ background: "#f0f0f0", color: "#333" }}
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Get OTP"}
              </button>
            </div>

            <div className="mode-switcher" style={{ marginTop: "1.5rem" }}>
              <p>
                New user?{" "}
                <button
                  onClick={() => {
                    setIsNewUser(true);
                    setStep("signup");
                  }}
                >
                  Create Account
                </button>
              </p>
            </div>
          </>
        )}

        {/* Step 3a: Enter Password */}
        {step === "password" && (
          <>
            <h1>Enter Password</h1>
            <div className="identifier-display">
              <p style={{ color: "#666", marginBottom: "1rem" }}>
                <strong>{identifier}</strong>
                <button
                  onClick={handleChangeIdentifier}
                  style={{
                    marginLeft: "10px",
                    background: "none",
                    border: "none",
                    color: "#667eea",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Change
                </button>
              </p>
            </div>

            <form onSubmit={handlePasswordSignIn}>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="submit-btn">
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mode-switcher">
              <p>
                <button onClick={() => setStep("auth-choice")}>
                  ← Back to options
                </button>
              </p>
              <p>
                Forgot password?{" "}
                <button
                  onClick={() => {
                    handleSendOtp(new Event("submit"));
                  }}
                >
                  Reset with OTP
                </button>
              </p>
            </div>
          </>
        )}

        {/* Step 3b: Verify OTP */}
        {step === "otp-verify" && (
          <>
            <h1>Verify OTP</h1>
            <div className="identifier-display">
              <p style={{ color: "#666", marginBottom: "1rem" }}>
                OTP sent to: <strong>{identifier}</strong>
                <button
                  onClick={handleChangeIdentifier}
                  style={{
                    marginLeft: "10px",
                    background: "none",
                    border: "none",
                    color: "#667eea",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Change
                </button>
              </p>
            </div>

            <form onSubmit={handleVerifyOtp}>
              <div className="form-group">
                <label>Enter OTP</label>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  maxLength="6"
                />
              </div>

              <button type="submit" disabled={loading} className="submit-btn">
                {loading ? "Verifying..." : "Verify & Sign In"}
              </button>
            </form>

            <div className="mode-switcher">
              <p>
                <button onClick={() => setStep("auth-choice")}>
                  ← Back to options
                </button>
              </p>
              <p>
                Didn't receive OTP?{" "}
                <button
                  onClick={(e) => {
                    handleSendOtp(new Event("submit"));
                  }}
                  disabled={loading}
                >
                  Resend OTP
                </button>
              </p>
            </div>
          </>
        )}

        {/* Sign Up Step */}
        {step === "signup" && (
          <>
            <h1>Create Account</h1>
            <div className="identifier-display">
              <p style={{ color: "#666", marginBottom: "1rem" }}>
                <strong>{identifier}</strong>
                <button
                  onClick={handleChangeIdentifier}
                  style={{
                    marginLeft: "10px",
                    background: "none",
                    border: "none",
                    color: "#667eea",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Change
                </button>
              </p>
            </div>

            <form onSubmit={handleSignUp}>
              <div className="form-group">
                <label>Create Password</label>
                <input
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength="6"
                />
                <small style={{ color: "#666", fontSize: "0.85rem" }}>
                  Password must be at least 6 characters
                </small>
              </div>

              <button type="submit" disabled={loading} className="submit-btn">
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <div className="mode-switcher">
              <p>
                Already have an account?{" "}
                <button onClick={() => setStep("auth-choice")}>Sign In</button>
              </p>
            </div>
          </>
        )}

        {message && (
          <p className="message" style={{ marginTop: "1rem" }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default Login;
