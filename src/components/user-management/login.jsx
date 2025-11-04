import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { loginApi } from "../../services/Api";
import styles from "./signUp.module.css";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect authenticated users to homepage
  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(""); // Clear error on input change
  };

  const validateForm = () => {
    const { email, password } = formData;
    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !password) {
      return "Please fill in all fields";
    }
    // if (!emailRegex.test(email)) {
    //   return "Please enter a valid email address";
    // }
    // return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const { email, password } = formData;
      const response = await loginApi(email, password);
      
      // Store token and optionally other user data
      localStorage.setItem("token", response.data.token);
      // If your API returns user role or other data, store it here
      // localStorage.setItem("role", response.data.user.role);

      // Dispatch loginSuccess event to notify other components
      window.dispatchEvent(new Event("loginSuccess"));

      navigate("/", { replace: true }); // Redirect to HomePage
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <h1 className={styles.title}>Welcome Back</h1>
      <p className={styles.subtitle}>Access your AI-powered legal platform</p>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.formContainer}>
        <form onSubmit={handleSubmit} aria-label="Login Form">
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email Address
            </label>
            <input
              // type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Enter your email (Ex. admin@flairminds.com)"
              aria-required="true"
              disabled={loading}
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
              placeholder="Enter your password (admin)"
              aria-required="true"
              disabled={loading}
            />
          </div>
          <div className={styles.forgotPassword}>
            <Link to="/forgot-password" className={styles.link}>
              Forgot Password?
            </Link>
          </div>
          <motion.button
            type="submit"
            className={styles.submitButton}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            transition={{ duration: 0.2 }}
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </motion.button>
        </form>
        <p className={styles.linkText}>
          Don't have an account? <Link to="/signup" className={styles.link}>Create Account</Link>
        </p>
      </div>
    </motion.div>
  );
};

export default Login;