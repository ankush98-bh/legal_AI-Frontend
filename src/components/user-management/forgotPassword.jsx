import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./signUp.module.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Call forgot password API
      // await forgotPasswordApi(email);
      setMessage("Password reset email sent. Check your inbox.");
    } catch (err) {
      setError("Failed to send reset email. Please try again.");
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Reset Password</h1>
      <p className={styles.subtitle}>Enter your email to receive a reset link</p>
      {message && <p className={styles.success}>{message}</p>}
      {error && <p className={styles.error}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label htmlFor="email" className={styles.label}>
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={styles.input}
            placeholder="Enter your email"
          />
        </div>
        <button type="submit" className={styles.submitButton}>
          Send Reset Link
        </button>
      </form>
      <p className={styles.linkText}>
        Back to <Link to="/login" className={styles.link}>Login</Link>
      </p>
    </div>
  );
};

export default ForgotPassword;