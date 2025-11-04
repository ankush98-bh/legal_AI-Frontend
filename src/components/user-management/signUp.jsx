import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { signUpApi } from "../../services/Api";
import styles from "./signUp.module.css";

const SignUp = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    username: "",
    firstname: "",
    lastname: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // Add loading state
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(""); // Clear error on input change
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password, confirmPassword, username, firstname, lastname } = formData;

    // Validate all fields
    if (!email || !password || !confirmPassword || !username || !firstname || !lastname) {
      setError("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true); // Set loading state
    try {
      const response = await signUpApi(username, email, password, firstname, lastname);
      // Assuming the API returns a token or user data
      localStorage.setItem("token", response.data.token); // Store token (adjust based on API response)
      navigate("/"); // Redirect to HomePage
    } catch (err) {
      // Handle API errors
      setError(err.response?.data?.message || "An error occurred during signup");
    } finally {
      setLoading(false); // Reset loading state
    }
  };

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <h1 className={styles.title}>Create Account</h1>
      <p className={styles.subtitle}>Join our AI-powered legal platform</p>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.formContainer}>
        <form onSubmit={handleSubmit} aria-label="Sign Up Form">
          <div className={styles.formGroup}>
            <label htmlFor="username" className={styles.label}>
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Enter your username"
              aria-required="true"
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="firstname" className={styles.label}>
              First Name
            </label>
            <input
              type="text"
              id="firstname"
              name="firstname"
              value={formData.firstname}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Enter your first name"
              aria-required="true"
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="lastname" className={styles.label}>
              Last Name
            </label>
            <input
              type="text"
              id="lastname"
              name="lastname"
              value={formData.lastname}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Enter your last name"
              aria-required="true"
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Enter your email"
              aria-required="true"
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Enter your password"
              aria-required="true"
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="confirmPassword" className={styles.label}>
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Confirm your password"
              aria-required="true"
            />
          </div>
          <motion.button
            type="submit"
            className={styles.submitButton}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            disabled={loading} // Disable button during loading
          >
            {loading ? "Creating Account..." : "Create Account"}
          </motion.button>
        </form>
        <p className={styles.linkText}>
          Already have an account? <Link to="/login" className={styles.link}>Sign In</Link>
        </p>
      </div>
    </motion.div>
  );
};

export default SignUp;