import { useState, useEffect, memo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Tilt from "react-parallax-tilt"; // Import react-parallax-tilt
import { FaFileAlt, FaSearch, FaBalanceScale, FaRobot, FaGavel, FaSun, FaMoon } from "react-icons/fa";
import styles from "./homePage.module.css";
import LegalBot from "./assets/legal-bot.jpg";
import documentComparator from "./assets/document-comparator.png";
import legalDrafting from "./assets/LegalDrafting.jpg";
import virtualCourtroom from "./assets/virtual-courtroom.jpg";
import documentAnalysis from "./assets/document-analysis.jpg";

const FeatureCard = memo(({ feature, index, hoveredFeature, setHoveredFeature, navigate, visibleFeatures }) => (
  <Link
    to={feature.path}
    className={styles.link}
    onMouseEnter={() => setHoveredFeature(index)}
    onMouseLeave={() => setHoveredFeature(null)}
    aria-label={`Learn more about ${feature.title}`}
  >
    <Tilt
      tiltMaxAngleX={8}
      tiltMaxAngleY={8}
      scale={1.01}
      transitionSpeed={200}
      perspective={1000}
    >
      <motion.div
        className={`${styles.featureCard} ${
          hoveredFeature === index ? styles.featureCardHover : ""
        } ${index % 2 === 0 ? styles.featureCardLeft : styles.featureCardRight} ${
          visibleFeatures.includes(index) ? styles.featureCardVisible : ""
        }`}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: visibleFeatures.includes(index) ? 1 : 0, y: visibleFeatures.includes(index) ? 0 : 15 }}
        transition={{ duration: 0.3, delay: index * 0.15 }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && navigate(feature.path)}
      >
        <div className={styles.featureImage}>
          <img
            src={feature.image}
            srcSet={`${feature.image} 1x, ${feature.image.replace(".jpg", "-low.jpg")} 0.5x`}
            alt={`${feature.title} illustration`}
            loading="lazy"
          />
        </div>
        <div className={styles.featureContent}>
          <h3>
            {feature.icon}
            <span className={styles.featureTitle}>{feature.title}</span>
          </h3>
          <p>{feature.description}</p>
        </div>
      </motion.div>
    </Tilt>
  </Link>
));

const TestimonialCard = memo(({ testimonial, index, delay }) => (
  <motion.div
    className={styles.testimonialCard}
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, delay }}
    whileHover={{ scale: 1.02 }}
  >
    <p className={styles.testimonialQuote}>"{testimonial.quote}"</p>
    <p className={styles.testimonialAuthor}>— {testimonial.author}</p>
  </motion.div>
));

const HomePage = () => {
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [theme, setTheme] = useState("light");
  const [visibleFeatures, setVisibleFeatures] = useState([]);
  const navigate = useNavigate();

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  const features = [
    {
      icon: <FaFileAlt />,
      title: "Legal Drafting",
      description: "Draft legally sound documents in seconds—powered by AI trained on real legal datasets.",
      path: "/legal-drafting",
      image: legalDrafting,
    },
    {
      icon: <FaSearch />,
      title: "Document Assistant",
      description: "Upload any legal document and receive an intelligent summary and AI-generated commentary.",
      path: "/document-assistant",
      image: documentAnalysis,
    },
    {
      icon: <FaBalanceScale />,
      title: "Document Comparator",
      description: "Instantly compare versions with advanced redlining and contextual difference analysis.",
      path: "/compare-documents",
      image: documentComparator,
    },
    {
      icon: <FaRobot />,
      title: "Legal Bot",
      description: "Get instant answers to legal queries via your smart AI legal assistant.",
      path: "/legal-bot",
      image: LegalBot,
    },
    {
      icon: <FaGavel />,
      title: "Virtual Courtroom",
      description: "Simulate courtroom arguments and receive AI feedback in a virtual environment.",
      path: "/virtual-courtroom",
      image: virtualCourtroom,
    },
  ];

  const testimonials = [
    {
      quote: "This platform transformed our contract drafting process, saving us hours!",
      author: "XYZ, Senior Attorney",
    },
    {
      quote: "The document comparator is a game-changer for version control.",
      author: "XYZ, Legal Consultant",
    },
  ];

  useEffect(() => {
    const timers = features.map((_, index) => {
      return setTimeout(() => {
        setVisibleFeatures((prev) => {
          if (!prev.includes(index)) {
            return [...prev, index];
          }
          return prev;
        });
      }, index * 10);
    });

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [features]);

  useEffect(() => {
    const images = features.map((feature) => feature.image);
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [features]);

  return (
    <div className={styles.container}>
      <button
        className={styles.themeToggle}
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      >
        {theme === "light" ? <FaMoon /> : <FaSun />}
      </button>

      <motion.section
        className={styles.hero}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className={styles.heroOverlay}></div>
        <h1 className={styles.heroTitle}>Empowering Legal Professionals with AI</h1>
        <p className={styles.heroText}>
          Streamline your legal workflow with precision AI: analyze contracts, draft documents, and more.
        </p>
        <Link to="/legal-drafting" className={styles.link}>
          <motion.button
            className={styles.ctaButton}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.2 }}
          >
            Get Started Now
          </motion.button>
        </Link>
      </motion.section>

      <div className={styles.divider}></div>

      <section className={styles.features}>
        {features.map((feature, index) => (
          <FeatureCard
            key={index}
            feature={feature}
            index={index}
            hoveredFeature={hoveredFeature}
            setHoveredFeature={setHoveredFeature}
            navigate={navigate}
            visibleFeatures={visibleFeatures}
          />
        ))}
      </section>
      <div className={styles.divider}></div>
      <section className={styles.testimonials}>
        <h2>What Our Users Say</h2>
        <div className={styles.testimonialGrid}>
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={index}
              testimonial={testimonial}
              index={index}
              delay={(index + features.length) * 0.05}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;