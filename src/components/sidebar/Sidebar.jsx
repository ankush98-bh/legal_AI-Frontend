import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { FaBars, FaTimes, FaSignOutAlt } from "react-icons/fa";
import styles from "./Sidebar.module.css";
import { logoutApi } from "../../services/Api";

const Sidebar = () => {
  const [selectedFeature, setSelectedFeature] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("token"));
  const navigate = useNavigate();

  // Check authentication status on mount and listen for login events
  useEffect(() => {
    // Initial check
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);

    // Listen for storage changes (cross-tab) or custom login event
    const handleStorageChange = () => {
      const newToken = localStorage.getItem("token");
      setIsAuthenticated(!!newToken);
    };

    // Listen for custom login event (dispatched by login component)
    const handleLoginEvent = () => {
      setIsAuthenticated(true);
    };

    // Listen for custom logout event
    const handleLogoutEvent = () => {
      setIsAuthenticated(false);
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("loginSuccess", handleLoginEvent);
    window.addEventListener("logout", handleLogoutEvent);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("loginSuccess", handleLoginEvent);
      window.removeEventListener("logout", handleLogoutEvent);
    };
  }, []);

  const changeFeature = (feature) => {
    setSelectedFeature(feature);
    setMenuOpen(false);
  };

  const handleRestrictedClick = (feature, path, state = {}) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    changeFeature(feature);
    navigate(path, { state });
  };

  const handleLogout = () => {
    logoutApi()
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setSelectedFeature("");
    setMenuOpen(false);
    navigate("/login");
    window.dispatchEvent(new Event("logout"));   
  };

  return (
    <div className={styles.navbar} role="navigation" aria-label="Main navigation">
      <Link
        to="/"
        className={styles.logoLink}
        onClick={() => changeFeature("")}
        aria-label="Home"
      >
        <img className={styles.logo} src="/FM.jpg" alt="Company Logo" />
      </Link>

      <div
        className={styles.menuToggle}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </div>

      <div className={`${styles.navLinks} ${menuOpen ? styles.open : ""}`}>
        <div
          className={`${styles.link} ${styles.listItem} ${
            selectedFeature === "legal-drafting" ? styles.active : ""
          } ${!isAuthenticated ? styles.disabled : ""}`}
          onClick={() => handleRestrictedClick("legal-drafting", "/legal-drafting")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === "Enter" && handleRestrictedClick("legal-drafting", "/legal-drafting")
          }
          aria-label="Legal Drafting"
          title={!isAuthenticated ? "Please log in to access Legal Drafting" : ""}
        >
          Legal Drafting
        </div>

        <div
          className={`${styles.link} ${styles.listItem} ${
            selectedFeature === "document-assistant" ? styles.active : ""
          } ${!isAuthenticated ? styles.disabled : ""}`}
          onClick={() => handleRestrictedClick("document-assistant", "/document-assistant")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === "Enter" && handleRestrictedClick("document-assistant", "/document-assistant")
          }
          aria-label="Document Assistant"
          title={!isAuthenticated ? "Please log in to access Document Assistant" : ""}
        >
          Document Assistant
        </div>

        <div
          className={`${styles.link} ${styles.listItem} ${
            selectedFeature === "compare_documents" ? styles.active : ""
          } ${!isAuthenticated ? styles.disabled : ""}`}
          onClick={() => handleRestrictedClick("compare_documents", "/compare-documents", { comparisonType: "contextual" })}
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === "Enter" && handleRestrictedClick("compare_documents", "/compare-documents", { comparisonType: "contextual" })
          }
          aria-label="Document Comparator"
          title={!isAuthenticated ? "Please log in to access Document Comparator" : ""}
        >
          Document Comparator
        </div>

        <div
          className={`${styles.link} ${styles.listItem} ${
            selectedFeature === "legal_bot" ? styles.active : ""
          } ${!isAuthenticated ? styles.disabled : ""}`}
          onClick={() => handleRestrictedClick("legal_bot", "/legal-bot")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === "Enter" && handleRestrictedClick("legal_bot", "/legal-bot")
          }
          aria-label="Legal Bot"
          title={!isAuthenticated ? "Please log in to access Legal Bot" : ""}
        >
          Legal Bot
        </div>

        <div
          className={`${styles.link} ${styles.listItem} ${
            selectedFeature === "virtual_courtroom" ? styles.active : ""
          } ${!isAuthenticated ? styles.disabled : ""}`}
          onClick={() => handleRestrictedClick("virtual_courtroom", "/virtual-courtroom")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === "Enter" && handleRestrictedClick("virtual_courtroom", "/virtual-courtroom")
          }
          aria-label="Virtual Courtroom"
          title={!isAuthenticated ? "Please log in to access Virtual Courtroom" : ""}
        >
          Virtual Courtroom
        </div>

        {isAuthenticated && (
          <div
            className={`${styles.link} ${styles.listItem} ${styles.logout}`}
            onClick={handleLogout}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && handleLogout()}
            aria-label="Log Out"
          >
            <FaSignOutAlt className={styles.logoutIcon} /> Log Out
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;