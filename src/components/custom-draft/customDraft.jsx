import styles from "./customDraft.module.css";
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileText, Key, Save, Download, X, ChevronDown, ChevronUp } from "lucide-react";
import { Link } from "react-router-dom";
import { customDraftApi, uploadDraft } from "../../services/Api";

const CustomDraftPage = () => {
  const [file, setFile] = useState(null);
  const [documentType, setDocumentType] = useState("");
  const [result, setResult] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [keyValues, setKeyValues] = useState([{ key: "", value: "" }]);
  const [showCompliancePopup, setShowCompliancePopup] = useState(true);
  const [inputText, setInputText] = useState("");
  const [domainName, setDomainName] = useState("");
  const [fileName, setFileName] = useState("");
  const [isSplitPopup, setIsSplitPopup] = useState(false);
  const [openSections, setOpenSections] = useState({
    documentDetails: true,
    uploadTemplate: true,
    instructions: false,
    keyInfo: false,
  });

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept:
      "application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    multiple: false,
  });

  const handleCustomGeneration = async () => {
    if (documentType.trim() !== "") {
      setShowPopup(true);
      setIsFetching(true);
      setResult("");

      try {
        const response = await customDraftApi(file, documentType, inputText, keyValues);
        setResult(response.data);
      } catch (error) {
        setResult("Error analyzing file.");
        console.error("Error analyzing file:", error);
      } finally {
        setIsFetching(false);
      }
    } else {
      alert("Please enter a document type.");
    }
  };

  const handleSaveDraftClick = () => {
    setIsSplitPopup(true);
  };

  const handleSaveInPopup = async () => {
    if (!domainName || !fileName) {
      alert("Please provide a domain name and file name.");
      return;
    }

    try {
      const blob = new Blob([result], { type: "text/html" });
      const generatedFile = new File([blob], `${fileName}.html`, { type: "text/html" });

      await uploadDraft(generatedFile, domainName, fileName);
      alert("Draft saved successfully!");
      setIsSplitPopup(false);
      setDomainName("");
      setFileName("");
    } catch (error) {
      alert("Error saving draft.");
      console.error("Error saving draft:", error);
    }
  };

  const addKeyValue = () => {
    setKeyValues([...keyValues, { key: "", value: "" }]);
  };

  const handleInputChange = (index, type, value) => {
    const updatedKeyValues = [...keyValues];
    updatedKeyValues[index][type] = value;
    setKeyValues(updatedKeyValues);
  };

  const removeKeyValue = (index) => {
    const updatedKeyValues = keyValues.filter((_, i) => i !== index);
    setKeyValues(updatedKeyValues);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const fileBlob = new Blob([result], { type: "text/html" });
    element.href = URL.createObjectURL(fileBlob);
    element.download = `${documentType}.html`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleProceed = () => {
    setShowCompliancePopup(false);
  };

  const toggleSection = (section) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const isSaveDisabled = !domainName || !fileName;

  return (
    <div className={styles.container}>
      {showCompliancePopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.compliancePopup}>
            <h2 className={styles.compliancePopupContentHeader}>
              <FileText className={styles.icon} /> Compliance Notice
            </h2>
            <hr className={styles.separator} />
            <p className={styles.compliancePopupContent}>
              The document generated is automated and may not meet specific legal requirements. It is for reference only
              and not legally binding. Consult a qualified attorney for review.
            </p>
            <p className={styles.compliancePopupContent}>
              Press <b>"Yes"</b> to proceed, or <b>"No"</b> for pre-vetted templates.
            </p>
            <hr className={styles.separator} />
            <div className={styles.popupButtons}>
              <button onClick={handleProceed} className={styles.complianceButton}>
                Yes
              </button>
              <Link to="/legal-drafting" className={styles.link}>
                <button className={styles.complianceButton} title="Explore templates">
                  No
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {!showCompliancePopup && (
        <>
          <section className={styles.hero}>
            <h1>Custom Legal Document Creator</h1>
            <p>Effortlessly create professional drafts by uploading a template and adding details.</p>
          </section>
          <div className={styles.cardContainer}>
            <div className={styles.card}>
              <div
                className={styles.cardHeader}
                onClick={() => toggleSection("documentDetails")}
              >
                <h2 className={styles.formHeading}>
                  <FileText className={styles.iconSmall} /> Document Details
                </h2>
                {openSections.documentDetails ? (
                  <ChevronUp className={styles.iconSmall} />
                ) : (
                  <ChevronDown className={styles.iconSmall} />
                )}
              </div>
              {openSections.documentDetails && (
                <div className={styles.cardContent}>
                  <label className={styles.formLabel}>Document Name</label>
                  <textarea
                    className={styles.formTextarea}
                    placeholder="Enter document name (e.g., Contract Agreement)"
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                  ></textarea>
                </div>
              )}
            </div>

            <div className={styles.card}>
              <div
                className={styles.cardHeader}
                onClick={() => toggleSection("uploadTemplate")}
              >
                <h2 className={styles.formHeading}>
                  <UploadCloud className={styles.iconSmall} /> Upload Template
                </h2>
                {openSections.uploadTemplate ? (
                  <ChevronUp className={styles.iconSmall} />
                ) : (
                  <ChevronDown className={styles.iconSmall} />
                )}
              </div>
              {openSections.uploadTemplate && (
                <div className={styles.cardContent}>
                  <div
                    {...getRootProps()}
                    className={`${styles.dropzone} ${isDragActive ? styles.active : ""}`}
                  >
                    <input {...getInputProps()} />
                    <UploadCloud className={styles.icon} />
                    <p>Drag & drop or click to select (PDF, DOC, DOCX)</p>
                    {file && <p className={styles.fileName}>{file.name}</p>}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.card}>
              <div
                className={styles.cardHeader}
                onClick={() => toggleSection("instructions")}
              >
                <h2 className={styles.formHeading}>
                  <FileText className={styles.iconSmall} /> Instructions for AI
                </h2>
                {openSections.instructions ? (
                  <ChevronUp className={styles.iconSmall} />
                ) : (
                  <ChevronDown className={styles.iconSmall} />
                )}
              </div>
              {openSections.instructions && (
                <div className={styles.cardContent}>
                  <textarea
                    className={styles.inputTextarea}
                    placeholder="Provide specific instructions (e.g., 'Include a non-compete clause')"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  ></textarea>
                </div>
              )}
            </div>

            <div className={styles.card}>
              <div
                className={styles.cardHeader}
                onClick={() => toggleSection("keyInfo")}
              >
                <h2 className={styles.formHeading}>
                  <Key className={styles.iconSmall} /> Key Information
                </h2>
                {openSections.keyInfo ? (
                  <ChevronUp className={styles.iconSmall} />
                ) : (
                  <ChevronDown className={styles.iconSmall} />
                )}
              </div>
              {openSections.keyInfo && (
                <div className={styles.cardContent}>
                  <div className={styles.exampleKeyValueRow}>
                    <span className={styles.exampleLabel}>Example:</span>
                    <div className={styles.keyValueRow}>
                      <input
                        type="text"
                        placeholder="Key"
                        className={`${styles.keyInput} ${styles.exampleInput}`}
                        value="Donor"
                        readOnly
                      />
                      <input
                        type="text"
                        placeholder="Value"
                        className={`${styles.valueInput} ${styles.exampleInput}`}
                        value="XYZ"
                        readOnly
                      />
                    </div>
                  </div>
                  {keyValues.map((pair, index) => (
                    <div key={index} className={styles.keyValueRow}>
                      <input
                        type="text"
                        placeholder="Key (e.g., Party Name)"
                        className={styles.keyInput}
                        value={pair.key}
                        onChange={(e) => handleInputChange(index, "key", e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g., John Doe)"
                        className={styles.valueInput}
                        value={pair.value}
                        onChange={(e) => handleInputChange(index, "value", e.target.value)}
                      />
                      <button
                        onClick={() => removeKeyValue(index)}
                        className={styles.removeButton}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  <button onClick={addKeyValue} className={styles.addKeyValueButton}>
                    + Add Key-Value
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className={styles.stickyButtonContainer}>
            <button onClick={handleCustomGeneration} className={styles.submitButton}>
              Generate Document
            </button>
          </div>
        </>
      )}

      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            {isSplitPopup ? (
              <div className={styles.popupSplitContainer}>
                <div className={styles.popupLeftSection}>
                  <div className={styles.popupHeader}>
                    <span>{documentType}</span>
                    <button
                      className={styles.closeButton}
                      onClick={() => setShowPopup(false)}
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <div className={styles.popupContent}>
                    {isFetching ? (
                      <div className={styles.loader}></div>
                    ) : (
                      <div dangerouslySetInnerHTML={{ __html: result }} />
                    )}
                  </div>
                </div>
                <div className={styles.popupRightSection}>
                  <h2 className={styles.formHeading}>
                    <Save className={styles.iconSmall} /> Save Your Draft
                  </h2>
                  <label className={styles.formLabel}>Domain Name</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    placeholder="Enter domain (e.g., Legal, Finance)"
                    value={domainName}
                    onChange={(e) => setDomainName(e.target.value)}
                  />
                  <label className={styles.formLabel}>File Name</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    placeholder="Enter file name (e.g., Contract_2025)"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                  />
                  <div className={styles.buttonContainer}>
                    <button
                      onClick={handleSaveInPopup}
                      className={styles.submitButton}
                      disabled={isSaveDisabled}
                      title={isSaveDisabled ? "Please provide domain name and file name" : ""}
                    >
                      Save Draft
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.popupHeader}>
                  <span>{documentType}</span>
                  <button
                    className={styles.closeButton}
                    onClick={() => setShowPopup(false)}
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className={styles.popupContent}>
                  {isFetching ? (
                    <div className={styles.loader}></div>
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: result }} />
                  )}
                  <div className={styles.buttonContainer}>
                    <button
                      className={styles.downloadButton}
                      onClick={handleDownload}
                    >
                      <Download size={16} /> Download
                    </button>
                    <button
                      className={styles.submitButton}
                      onClick={handleSaveDraftClick}
                    >
                      <Save size={16} /> Save Draft
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDraftPage;