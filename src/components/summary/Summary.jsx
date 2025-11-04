import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import styles from "./Summary.module.css";
import { analysis } from "../../services/Api";
import { Link, useNavigate } from "react-router-dom";

const SummaryPage = () => {
  const [file, setFile] = useState(null);
  const [analysisType, setAnalysisType] = useState("");
  const [result, setResult] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length) setFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    multiple: false,
  });

  const handleAnalyze = async (value) => {
    if (!file) {
      alert("Please upload a file first.");
      return;
    }

    // const formData = new FormData();
    // formData.append("file", file);
    // formData.append("analysis_type", value);

    setAnalysisType(value);
    setShowPopup(true);
    setIsFetching(true);
    setResult("");

    try {
      const response = await analysis(file,value);
      setResult(response.data);
    } catch (error) {
      setResult("Error analyzing file.");
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
              <h1>Legal AI Document Assistant</h1>
              <p>Upload a document and choose an analysis type.</p>
      </section>

      <div className={styles.card}>
        <div
          {...getRootProps()}
          className={`${styles.dropzone} ${isDragActive ? styles.active : ""}`}
        >
          <input {...getInputProps()} />
          <UploadCloud className={styles.icon} />
          <p className={styles.dropText}>Drag & drop a document or click to upload. Please upload a PDF, TXT, MD, or HTML file.</p>
          {file && <p className={styles.fileName}>{file.name}</p>}
        </div>

        <div className={styles.buttons}>
          <button className={styles.analysisButton} onClick={() => handleAnalyze("summary")}>Summary</button>
          <button className={styles.analysisButton} onClick={() => handleAnalyze("intent")}>Intent</button>
          <button className={styles.analysisButton} onClick={() => handleAnalyze("legal_analysis")}>Legal Analysis</button>
          <Link to="/legal-bot">
          <button className={styles.redirectLegalBot}>
            Go to Legal Bot →
          </button>
        </Link>
        </div>
      </div>

      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span className={styles.popupTitle}>{analysisType.replace("_", " ").toUpperCase()}</span>
              <button className={styles.close} onClick={() => setShowPopup(false)}>✕</button>
            </div>
            <div className={styles.popupContent}>
              {isFetching ? <div className={styles.loader}></div> : <div dangerouslySetInnerHTML={{ __html: result }} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SummaryPage;