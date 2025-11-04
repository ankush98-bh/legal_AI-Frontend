import React, { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, X, FileText } from "lucide-react";
import { Collapse } from "antd";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { redlineComparator, contextualComparator, impactAnalysis } from "../../services/Api";
import styles from "./compareDocument.module.css";

const { Panel } = Collapse;

const getSignificanceColor = (significance) => {
  switch (significance?.toLowerCase()) {
    case "major":
      return "var(--color-error)";
    case "minor":
      return "var(--color-success)";
    default:
      return "var(--color-neutral)";
  }
};

const CompareDocumentPage = () => {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [comparisonHtml, setComparisonHtml] = useState("");
  const [impactAnalysisData, setImpactAnalysisData] = useState([]);
  const [activeTab, setActiveTab] = useState("comparison");
  const [comparisonType, setComparisonType] = useState("contextual");
  const location = useLocation();

  useEffect(() => {
    const stateType = location.state?.comparisonType || new URLSearchParams(window.location.search).get("type") || "contextual";
    setComparisonType(stateType);
  }, [location.state]);

  const onDrop = useCallback((acceptedFiles, index) => {
    if (acceptedFiles.length !== 1) {
      setErrorMessage("Please upload exactly one file per section.");
      return;
    }
    setErrorMessage("");
    if (index === 1) {
      setFile1(acceptedFiles[0]);
    } else {
      setFile2(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps: getRootProps1, getInputProps: getInputProps1, isDragActive: isDragActive1 } = useDropzone({
    onDrop: (files) => onDrop(files, 1),
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    multiple: false,
  });

  const { getRootProps: getRootProps2, getInputProps: getInputProps2, isDragActive: isDragActive2 } = useDropzone({
    onDrop: (files) => onDrop(files, 2),
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    multiple: false,
  });

  const comparator = async () => {
    if (!file1 || !file2) {
      setErrorMessage("Please upload two documents to compare.");
      return;
    }

    setShowModal(true);
    setIsFetching(true);
    setActiveTab("comparison");

    try {
      if (comparisonType === "redline") {
        const response = await redlineComparator(file1, file2);
        const blob = new Blob([response.data], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      } else {
        const response = await contextualComparator(file1, file2);
        setComparisonHtml(response.data);
      }
    } catch (err) {
      setComparisonHtml("Error fetching document comparison.");
    } finally {
      setIsFetching(false);
    }
  };

  const impactAnalysisFunc = async () => {
    if (!file1 || !file2) {
      setErrorMessage("Please upload two documents before analyzing.");
      return;
    }

    setIsFetching(true);
    setActiveTab("impact");

    try {
      if (comparisonType === "redline") {
        const response = await impactAnalysis(file1, file2);
        setImpactAnalysisData(response.data.detailed_analysis || []);
      }
    } catch (err) {
      setImpactAnalysisData([]);
    } finally {
      setIsFetching(false);
    }
  };

  const handleComparisonTypeChange = (type) => {
    setComparisonType(type);
    setErrorMessage("");
  };

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className={styles.heroTitle}>Document Comparator</h1>
          <p className={styles.heroSubtitle}>
            Seamlessly compare legal documents with advanced {comparisonType} analysis.
          </p>
          <p className={styles.heroInstruction}>
            Upload two documents to get started.
          </p>
        </motion.div>
      </section>

      <AnimatePresence>
        {errorMessage && (
          <motion.div
            className={styles.errorToast}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
          >
            <p>{errorMessage}</p>
            <button onClick={() => setErrorMessage("")} className={styles.errorClose}>
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className={styles.uploadContainer}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className={styles.dropzoneContainer}>
          <div {...getRootProps1()} className={`${styles.dropzone} ${isDragActive1 ? styles.active : ""}`}>
            <input {...getInputProps1()} aria-label="Upload first document" />
            <FileText className={styles.icon} />
            <p className={styles.dropzoneText}>Upload Document 1</p>
            {file1 && (
              <div className={styles.filePreview}>
                <FileText size={24} className={styles.fileIcon} />
                <span>{file1.name}</span>
              </div>
            )}
          </div>
        </div>
        <div className={styles.dropzoneContainer}>
          <div {...getRootProps2()} className={`${styles.dropzone} ${isDragActive2 ? styles.active : ""}`}>
            <input {...getInputProps2()} aria-label="Upload second document" />
            <FileText className={styles.icon} />
            <p className={styles.dropzoneText}>Upload Document 2</p>
            {file2 && (
              <div className={styles.filePreview}>
                <FileText size={24} className={styles.fileIcon} />
                <span>{file2.name}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <motion.div
        className={styles.controls}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <div className={styles.toggleContainer}>
          <motion.button
            className={`${styles.toggleButton} ${comparisonType === "contextual" ? styles.activeToggle : ""}`}
            onClick={() => handleComparisonTypeChange("contextual")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Contextual
          </motion.button>
          <motion.button
            className={`${styles.toggleButton} ${comparisonType === "redline" ? styles.activeToggle : ""}`}
            onClick={() => handleComparisonTypeChange("redline")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Redline
          </motion.button>
        </div>
        <motion.button
          className={styles.compareButton}
          onClick={comparator}
          disabled={!file1 || !file2}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Compare Documents
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            className={styles.modalOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className={styles.modal}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className={styles.modalHeader}>
                <div className={styles.tabButtons}>
                  {comparisonType === "contextual" ? (
                    <h2 className={styles.modalTitle}>Contextual Comparison</h2>
                  ) : (
                    <motion.button
                      onClick={() => setActiveTab("comparison")}
                      className={`${styles.tabButton} ${activeTab === "comparison" ? styles.activeTab : ""}`}
                      disabled={isFetching}
                      whileHover={{ scale: 1.05 }}
                    >
                      Comparison
                    </motion.button>
                  )}
                  {comparisonType === "redline" && (
                    <motion.button
                      onClick={() => {
                        setActiveTab("impact");
                        if (impactAnalysisData.length === 0) impactAnalysisFunc();
                      }}
                      className={`${styles.tabButton} ${activeTab === "impact" ? styles.activeTab : ""}`}
                      disabled={isFetching}
                      whileHover={{ scale: 1.05 }}
                    >
                      Impact Analysis
                    </motion.button>
                  )}
                </div>
                <motion.button
                  className={styles.closeButton}
                  onClick={() => {
                    setShowModal(false);
                    setPdfUrl(null);
                    setComparisonHtml("");
                    setImpactAnalysisData([]);
                    setActiveTab("comparison");
                  }}
                  aria-label="Close modal"
                  whileHover={{ scale: 1.1 }}
                >
                  <X size={24} />
                </motion.button>
              </div>
              <div className={styles.modalContent}>
                {isFetching ? (
                  <div className={styles.loaderContainer}>
                    <div className={styles.loader}></div>
                    <p className={styles.loaderText}>Analyzing documents...</p>
                  </div>
                ) : activeTab === "comparison" ? (
                  comparisonType === "redline" && pdfUrl ? (
                    <iframe src={pdfUrl} className={styles.pdfViewer} title="Comparison Result" />
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: comparisonHtml }} className={styles.comparisonContent} />
                  )
                ) : (
                  <Collapse accordion className={styles.impactCollapse}>
                    {["modified", "added", "removed"].map((category) => {
                      const filtered = impactAnalysisData.filter((item) => item.type === category);
                      if (filtered.length === 0) return null;

                      return (
                        <Panel
                          header={
                            <div className={styles.panelHeader}>
                              <strong>{category.toUpperCase()}</strong>
                              <span>Count: {filtered.length}</span>
                            </div>
                          }
                          key={category}
                        >
                          {filtered.map((item, index) => (
                            <motion.div
                              key={index}
                              className={styles.analysisItem}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <div className={styles.analysisSummary}>
                                <strong>Line {item.line_number ?? "N/A"}</strong>
                                <div className={styles.dotWrapper}>
                                  <span
                                    className={styles.significanceDot}
                                    style={{ backgroundColor: getSignificanceColor(item.Significance) }}
                                  />
                                  <span className={styles.significanceLabel}>{item.Significance}</span>
                                </div>
                              </div>
                              <div className={styles.analysisDetails}>
                                {item.original && (
                                  <>
                                    <p>
                                      <strong>Original:</strong> {item.original}
                                    </p>
                                    <p>
                                      <strong>Modified:</strong> {item.modified}
                                    </p>
                                  </>
                                )}
                                {item.content && (
                                  <p>
                                    <strong>Content:</strong> {item.content}
                                  </p>
                                )}
                                <p>
                                  <strong>Description:</strong> {item.description}
                                </p>
                              </div>
                            </motion.div>
                          ))}
                        </Panel>
                      );
                    })}
                  </Collapse>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CompareDocumentPage;