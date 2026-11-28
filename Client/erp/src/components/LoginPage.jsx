import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import mitLogo from "../assets/mitlogo.png";
import indanLogo from "../assets/indan.png";
import "./LoginPage.css";

const LoginPage = ({ onLogin, loading }) => {
  const [isAdmin, setIsAdmin] = useState(true);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // 🔒 Ensure page is strictly non-scrollable
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      Swal.fire({
        title: "Required Fields",
        text: "Please enter both username and password.",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }
    if (onLogin) {
      onLogin({ identifier, password, isAdmin, rememberMe });
    }
  };

  const handleHelp = (e) => {
    e.preventDefault();
    Swal.fire({
      title: "MahakalInfra IT Support",
      html: `
        <div style="text-align: left; font-size: 14px; color: #475569; line-height: 1.6;">
          <p><strong>System:</strong> MahakalInfra ERP Portal</p>
          <p><strong>Helpdesk:</strong> support@mahakalinfra.com</p>
          <p><strong>Phone:</strong> +91 98765 43210</p>
          <p style="margin-top: 10px; font-size: 12px; color: #64748b;">
            For account activation or credential assistance, please contact your project administrator.
          </p>
        </div>
      `,
      icon: "info",
      confirmButtonColor: "#2563eb",
      confirmButtonText: "Got it",
    });
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    Swal.fire({
      title: "Password Reset",
      text: "Please contact your ERP System Administrator to reset your password.",
      icon: "info",
      confirmButtonColor: "#2563eb",
      confirmButtonText: "OK",
    });
  };

  return (
    <div className="login-page-wrapper">
      {/* 🎬 Fullscreen Background Video (Muted, Loop, Autoplay) */}
      <video
        autoPlay
        loop
        muted
        playsInline
        poster={`${import.meta.env.BASE_URL}bg.png`}
        className="login-bg-video"
      >
        <source src={`${import.meta.env.BASE_URL}intro.mp4`} type="video/mp4" />
        <img
          src={`${import.meta.env.BASE_URL}bg.png`}
          alt="Highway Background"
          className="login-bg-video"
        />
      </video>

      {/* Cinematic Contrast Overlay */}
      <div className="login-bg-overlay" />

      {/* Main Container Fixed to Viewport (Never Scrollable) */}
      <div className="login-layout-container">

        {/* Top Header Row (Brand on Left) */}
        <header className="login-header-row">
          <div className="brand-badge-box">
            <div className="brand-badge-logo">
              <img src={mitLogo} alt="MahakalInfra Logo" />
            </div>
            <div className="brand-badge-divider" />
            <div className="brand-badge-text">
              <h1>MahakalInfra</h1>
              <h2>Esolution Pvt. Ltd.</h2>
            </div>
          </div>
        </header>

        {/* Middle Section: Left Hero Text + Right Login Card */}
        <main className="login-main-section">

          {/* Left Hero Text (Clean & Scenic) */}
          <div className="login-left-hero">
            <div className="hero-pill-tag">
              <span className="hero-pill-dot" />
              Smart Infrastructure ERP
            </div>
            <h1 className="hero-big-heading">
              Smart Highway &amp;
              <br />
              <span className="hero-heading-gradient">
                Infrastructure ERP
              </span>
            </h1>
            <div className="hero-accent-strip" />
            <p className="hero-desc-text">
              Unified resource planning for intelligent toll automation, highway projects, workforce management, and operations.
            </p>
          </div>

          {/* Right Column: Exact Structure Login Card */}
          <div className="login-card-container">
            <div className="login-card-box">

              {/* Top Row: Need Help Link */}
              <div className="login-card-top-action">
                <a href="#!" className="need-help-link" onClick={handleHelp}>
                  <span>Need Help?</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-circle-question-mark help-icon"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                    <path d="M12 17h.01"></path>
                  </svg>
                </a>
              </div>

              {/* Middle Content */}
              <div className="login-card-middle-content">
                {/* Brand Logo with Premium Elevated Shadow */}
                <div className="trafiksol-logo-wrapper">
                  <div className="company-logo-badge">
                    <img
                      alt="MahakalInfra Esolution Pvt. Ltd."
                      className="trafiksol-real-logo"
                      src={mitLogo}
                    />
                  </div>
                </div>

                {/* Welcome Headings */}
                <div className="login-welcome-block">
                  <h3 className="welcome-pre-text">Welcome to</h3>
                  <h2 className="welcome-title">
                    MahakalInfra <span className="highlight-blue">ERP SYSTEM</span>
                  </h2>
                  <p className="welcome-desc">
                    Resource Planning &amp; Infrastructure Management
                  </p>
                  <div className="welcome-accent-line" />
                </div>

                {/* Segmented Dual Login Switcher (Admin / Employee) */}
                <div className="login-role-switch">
                  <button
                    type="button"
                    onClick={() => setIsAdmin(true)}
                    className={`role-switch-btn ${isAdmin ? "active" : ""}`}
                  >
                    Admin Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAdmin(false)}
                    className={`role-switch-btn ${!isAdmin ? "active" : ""}`}
                  >
                    Employee Login
                  </button>
                </div>

                {/* Login Form */}
                <form className="login-form" onSubmit={handleSubmit}>
                  {/* Username Input */}
                  <div className="login-input-group">
                    <label className="login-input-label">
                      {isAdmin ? "Admin Username / Email" : "Employee ID / Username"}
                    </label>
                    <div className="login-input-wrapper">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-user input-leading-icon"
                        aria-hidden="true"
                      >
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      <input
                        required
                        placeholder={
                          isAdmin
                            ? "Enter username or email"
                            : "Enter employee username"
                        }
                        className="login-text-input"
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="login-input-group">
                    <label className="login-input-label">Password</label>
                    <div className="login-input-wrapper">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-lock input-leading-icon"
                        aria-hidden="true"
                      >
                        <rect
                          width="18"
                          height="11"
                          x="3"
                          y="11"
                          rx="2"
                          ry="2"
                        ></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                      <input
                        required
                        placeholder="Enter password"
                        className="login-text-input"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        title={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-eye-off"
                            aria-hidden="true"
                          >
                            <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"></path>
                            <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"></path>
                            <path d="M17.479 17.499A10.75 10.75 0 0 1 2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.167-4.593"></path>
                            <line x1="2" x2="22" y1="2" y2="22"></line>
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-eye"
                            aria-hidden="true"
                          >
                            <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Options: Remember Me & Forgot Password */}
                  <div className="login-options-row">
                    <label className="remember-me-label">
                      <input
                        className="custom-checkbox"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span>Remember me</span>
                    </label>
                    <button
                      type="button"
                      className="forgot-password-link"
                      onClick={handleForgotPassword}
                    >
                      Forgot Password?
                    </button>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="login-submit-btn"
                    disabled={loading}
                  >
                    <span>
                      {loading
                        ? "Signing in..."
                        : isAdmin
                          ? "Sign In as Admin"
                          : "Sign In as Employee"}
                    </span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-arrow-right submit-arrow-icon"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14"></path>
                      <path d="m12 5 7 7-7 7"></path>
                    </svg>
                  </button>
                </form>
              </div>

              {/* Bottom Security Notice */}
              <div className="login-card-bottom-section">
                <div className="card-bottom-divider"></div>
                <div className="login-security-notice">
                  <p>For authorized personnel only.</p>
                  <p>Unauthorised access is strictly prohibited.</p>
                </div>
              </div>

              {/* Watermark Road Markings Overlay */}
              <div className="card-watermark-overlay">
                <svg
                  viewBox="0 0 320 280"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="watermark-road-svg"
                >
                  <path
                    d="M40 0C60 120 180 200 320 240"
                    stroke="#0077ff"
                    strokeWidth="65"
                    strokeOpacity="0.05"
                  ></path>
                  <path
                    d="M40 0C60 120 180 200 320 240"
                    stroke="#0077ff"
                    strokeWidth="4"
                    strokeOpacity="0.14"
                  ></path>
                  <path
                    d="M8 0C25 140 140 235 320 280"
                    stroke="#0077ff"
                    strokeWidth="3"
                    strokeOpacity="0.12"
                  ></path>
                  <path
                    d="M24 0C42 130 160 218 320 260"
                    stroke="#0077ff"
                    strokeWidth="3"
                    strokeDasharray="10 8"
                    strokeOpacity="0.22"
                  ></path>
                </svg>
              </div>

            </div>
          </div>

        </main>

        {/* Bottom Footer */}
        <footer className="login-footer-row">
          <div className="gov-footer-badge">
            <img src={indanLogo} alt="State Emblem of India" />
            <span>MahakalInfra Esolution Pvt. Ltd.</span>
          </div>

          <div style={{ opacity: 0.65 }}>
            &copy; {new Date().getFullYear()} MahakalInfra. All Rights Reserved.
          </div>
        </footer>

      </div>
    </div>
  );
};

export default LoginPage;
