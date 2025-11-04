import { useState, useEffect } from "react";
import styles from "./Legal-Drafting.module.css";
import { Link } from "react-router-dom";
import { draftDocumentList, uploadDraft, retrieveDraft, editLegalDraft } from "../../services/Api";
import mammoth from "mammoth";
import * as XLSX from "xlsx";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Set PDF.js worker source
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const LegalDrafting = () => {
  const [data, setData] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState("");
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupContent, setPopupContent] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadDomain, setUploadDomain] = useState("");
  const [uploadFileName, setUploadFileName] = useState("");
  const [showUploadPopup, setShowUploadPopup] = useState(false);
  const [fileBlob, setFileBlob] = useState(null);
  const [fileType, setFileType] = useState("");
  const [numPagesCurrent, setNumPagesCurrent] = useState(null);
  const [numPagesPrevious, setNumPagesPrevious] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [previousContent, setPreviousContent] = useState(null);
  const [pdfError, setPdfError] = useState(null);
  const [isHtmlResponse, setIsHtmlResponse] = useState(false);

  const notifyError = (message) => {
    toast.error(message, {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  };

  const fetchCategories = async () => {
    try {
      const response = await draftDocumentList();
      setData(response.data.response);
      setCategories(Object.keys(response.data.response));
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDomainChange = (event) => {
    setSelectedDomain(event.target.value);
    setOptions(data[event.target.value] || []);
  };

  const handlePreview = async (option) => {
    setSelectedOption(option);
    setShowPopup(true);
    setIsFetching(true);
    setPopupContent(null);
    setFileBlob(null);
    setFileType("");
    setIsEditing(false);
    setEditContent("");
    setPreviousContent(null);
    setPdfError(null);
    setNumPagesCurrent(null);
    setNumPagesPrevious(null);
    setIsHtmlResponse(false);

    try {
      const response = await retrieveDraft(selectedDomain, option);
      const contentType = response.headers["content-type"] || "application/octet-stream";
      const blob = new Blob([response.data], { type: contentType });

      setFileBlob(blob);
      const fileExtension = option.split(".").pop().toLowerCase();
      setFileType(fileExtension);

      if (["txt", "html"].includes(fileExtension)) {
        const reader = new FileReader();
        reader.onload = () => {
          setPopupContent(reader.result);
          setPreviousContent(reader.result);
        };
        reader.onerror = () => {
          setPopupContent("Error reading the file.");
          notifyError("Error reading the file.");
        };
        reader.readAsText(blob);
      } else if (fileExtension === "pdf") {
        const url = URL.createObjectURL(blob);
        setPopupContent(url);
        setPreviousContent(url);
      } else if (fileExtension === "docx") {
        const arrayBuffer = await blob.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setPopupContent(result.value);
        setPreviousContent(result.value);
      } else if (fileExtension === "xlsx") {
        const arrayBuffer = await blob.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const html = XLSX.utils.sheet_to_html(worksheet);
        setPopupContent(html);
      } else {
        setPopupContent("This file type cannot be previewed. Please download the file.");
      }
    } catch (err) {
      console.error("Error fetching document", err);
      const errorMessage = err.response?.status === 409 
        ? "Conflict: Unable to fetch the document due to a conflict."
        : err.response?.data?.detail || "Error fetching document.";
      setPopupContent("Error fetching document.");
      setPdfError("Failed to fetch document.");
      notifyError(errorMessage);
    } finally {
      setIsFetching(false);
    }
  };

  const handleDownload = async (option = null) => {
    if (option) {
      try {
        const response = await retrieveDraft(selectedDomain, option);
        const contentType = response.headers["content-type"] || "application/octet-stream";
        const blob = new Blob([response.data], { type: contentType });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = option;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error("Error downloading document", err);
        const errorMessage = err.response?.status === 409 
          ? "Conflict: Unable to download the document due to a conflict."
          : err.response?.data?.detail || "Error downloading document.";
        notifyError(errorMessage);
      }
    } else if (fileBlob && selectedOption) {
      const url = URL.createObjectURL(fileBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = selectedOption;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleFileChange = (event) => {
    setUploadedFile(event.target.files[0]);
  };

  const handleUploadSubmit = async (event) => {
    event.preventDefault();
    if (!uploadedFile || !uploadDomain || !uploadFileName) {
      notifyError("Please fill in all fields.");
      return;
    }

    try {
      await uploadDraft(uploadedFile, uploadDomain, uploadFileName);
      setShowUploadPopup(false);
      await fetchCategories();
      toast.success("File uploaded successfully!", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } catch (err) {
      console.error("Error uploading file", err);
      const errorMessage = err.response?.status === 409 
        ? "Conflict: A file with this name already exists."
        : err.response?.data?.detail || "Error uploading file.";
      notifyError(errorMessage);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditContent("");
    setPdfError(null);
    setIsHtmlResponse(false);
  };

  const handleEditSubmit = async () => {
    try {
      setIsFetching(true);
      setPdfError(null);
      setIsHtmlResponse(false);

      setPreviousContent(popupContent);

      const fileExtension = selectedOption.split(".").pop().toLowerCase();

      const response = await editLegalDraft(fileBlob, selectedDomain + selectedOption, editContent);
      const contentType = response.headers["content-type"] || "application/octet-stream";

      if (fileExtension === "pdf") {
        if (contentType.includes("text/html")) {
          const htmlText = await new Response(response.data).text();
          setPopupContent(htmlText);
          setIsHtmlResponse(true);
        } else if (contentType === "application/pdf") {
          const updatedBlob = new Blob([response.data], { type: contentType });
          setFileBlob(updatedBlob);
          const url = URL.createObjectURL(updatedBlob);
          setPopupContent(url);
        } else {
          throw new Error(`Unexpected content-type: ${contentType}`);
        }
      } else if (["txt", "html"].includes(fileExtension)) {
        const updatedBlob = new Blob([response.data], { type: contentType });
        setFileBlob(updatedBlob);
        const reader = new FileReader();
        reader.onload = () => {
          setPopupContent(reader.result);
        };
        reader.readAsText(updatedBlob);
      } else if (fileExtension === "docx") {
        const updatedBlob = new Blob([response.data], { type: contentType });
        setFileBlob(updatedBlob);
        const arrayBuffer = await updatedBlob.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setPopupContent(result.value);
      } else {
        setPopupContent("Updated content cannot be previewed.");
      }
      toast.success("Document updated successfully!", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } catch (err) {
      console.error("Error updating document:", err);
      const errorMessage = err.response?.status === 409 
        ? "Conflict: Unable to update the document due to a conflict."
        : err.response?.data?.detail || `Failed to update document: ${err.message}`;
      setPdfError(`Failed to update document: ${err.message}`);
      setPopupContent(previousContent);
      notifyError(errorMessage);
    } finally {
      setIsFetching(false);
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setPopupContent(previousContent);
    setEditContent("");
    setPdfError(null);
    setIsHtmlResponse(false);
  };

  const onDocumentLoadSuccessCurrent = ({ numPages }) => {
    setNumPagesCurrent(numPages);
    setPdfError(null);
  };

  const onDocumentLoadSuccessPrevious = ({ numPages }) => {
    setNumPagesPrevious(numPages);
  };

  const onDocumentLoadError = (error) => {
    console.error("PDF Load Error:", error);
    const errorMessage = "Failed to load PDF file.";
    setPdfError(errorMessage);
    notifyError(errorMessage);
  };

  return (
    <div className={styles.container}>
      <ToastContainer />
      <div className={styles.hero}>
        <img
          src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80"
          alt="Legal Drafting Header"
          className={styles.heroImage}
        />
        <div className={styles.heroContent}>
          <h1>AI-Powered Legal Drafting</h1>
          <p>Craft precise legal documents with ease. Select a domain to begin.</p>
          <button className={styles.uploadButton} onClick={() => setShowUploadPopup(true)}>
            <i className="fas fa-upload"></i> Upload Draft
          </button>
        </div>
      </div>

      <div className={styles.sharedWidthContainer}>
        <div className={styles.dropdownRow}>
          <select
            id="domainDropdown"
            value={selectedDomain}
            onChange={handleDomainChange}
            className={styles.dropdown}
          >
            <option value="" disabled>Select a Domain</option>
            {categories.map((domain) => (
              <option key={domain} value={domain}>{domain}</option>
            ))}
          </select>

          <Link to="/custom-draft" className={styles.link}>
            <button className={styles.customButton}>
              <i className="fas fa-plus"></i> Custom Draft
            </button>
          </Link>
        </div>

        {selectedDomain && (
          <div className={styles.listContainer}>
            {options.length === 0 ? (
              <p className={styles.emptyState}>No templates available for this domain.</p>
            ) : (
              <ul className={styles.list}>
                {options.map((option) => (
                  <li key={option} className={styles.listItem}>
                    <span><i className="fas fa-file-alt"></i> {option}</span>
                    <div className={styles.buttonGroup}>
                      <button className={styles.sendButton} onClick={() => handlePreview(option)}>
                        <i className="fas fa-eye"></i> Preview
                      </button>
                      <button
                        className={styles.downloadButton}
                        onClick={() => handleDownload(option)}
                        title="Download"
                      >
                        <i className="fas fa-download"></i> Download
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {showUploadPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span className={styles.popupTitle}>
                <i className="fas fa-upload"></i> Upload Draft
              </span>
              <button className={styles.closeButton} onClick={() => setShowUploadPopup(false)}>
                <i className="fas fa-times"></i> X
              </button>
            </div>
            <form className={styles.uploadForm} onSubmit={handleUploadSubmit}>
              <input type="file" onChange={handleFileChange} className={styles.fileInput} />
              <input
                type="text"
                placeholder="Domain Name"
                value={uploadDomain}
                onChange={(e) => setUploadDomain(e.target.value)}
                className={styles.textInput}
              />
              <input
                type="text"
                placeholder="File Name"
                value={uploadFileName}
                onChange={(e) => setUploadFileName(e.target.value)}
                className={styles.textInput}
              />
              <button type="submit" className={styles.uploadButton}>
                <i className="fas fa-upload"></i> Upload
              </button>
            </form>
          </div>
        </div>
      )}

      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span className={styles.popupTitle}>
                <i className="fas fa-folder"></i> {selectedDomain.replace("_", " ").toUpperCase()} --{" "}
                {selectedOption.replace("_", " ").toUpperCase()}
              </span>
              <button
                className={styles.closeButton}
                onClick={() => {
                  if (popupContent && fileType === "pdf" && !isHtmlResponse) {
                    URL.revokeObjectURL(popupContent);
                  }
                  if (previousContent && fileType === "pdf") {
                    URL.revokeObjectURL(previousContent);
                  }
                  setShowPopup(false);
                  setPopupContent(null);
                  setPreviousContent(null);
                  setPdfError(null);
                  setIsHtmlResponse(false);
                }}
              >
                <i className="fas fa-times"></i> X
              </button>
            </div>
            <div className={styles.popupContent}>
              {isEditing ? (
                <div className={styles.editContainer}>
                  <div className={styles.contentSection}>
                    {isFetching ? (
                      <div className={styles.loader}></div>
                    ) : pdfError ? (
                      <p className={styles.errorMessage}>
                        <i className="fas fa-exclamation-circle"></i> {pdfError}
                      </p>
                    ) : fileType === "pdf" && popupContent && !isHtmlResponse ? (
                      <div className={styles.contentWrapper}>
                        <Document
                          file={popupContent}
                          onLoadSuccess={onDocumentLoadSuccessCurrent}
                          onLoadError={onDocumentLoadError}
                        >
                          {numPagesCurrent &&
                            Array.from(new Array(numPagesCurrent), (el, index) => (
                              <Page key={`page_${index + 1}`} pageNumber={index + 1} scale={1.0} />
                            ))}
                        </Document>
                      </div>
                    ) : fileType === "pdf" && isHtmlResponse ? (
                      <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                    ) : fileType === "docx" && popupContent ? (
                      <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                    ) : fileType === "xlsx" && popupContent ? (
                      <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                    ) : popupContent ? (
                      <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                    ) : (
                      <p>Unable to display content.</p>
                    )}
                  </div>
                  <div className={styles.editSection}>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className={styles.editTextarea}
                      placeholder={fileType === "pdf" ? "Enter changes to generate new PDF..." : "Enter your changes here..."}
                    />
                    <div className={styles.buttonGroup}>
                      <button onClick={handleEditSubmit} className={styles.submitButton}>
                        <i className="fas fa-save"></i> Submit
                      </button>
                      <button onClick={handleCancelEdit} className={styles.cancelButton}>
                        <i className="fas fa-times"></i> Cancel
                      </button>
                    </div>
                    {previousContent && (
                      <div className={styles.previousContentContainer}>
                        <h4 className={styles.previousContentTitle}>
                          <i className="fas fa-history"></i> Previous Content
                        </h4>
                        {fileType === "pdf" && !isHtmlResponse ? (
                          <div className={styles.previousContentWrapper}>
                            <Document
                              file={previousContent}
                              onLoadSuccess={onDocumentLoadSuccessPrevious}
                              onLoadError={onDocumentLoadError}
                            >
                              {numPagesPrevious &&
                                Array.from(new Array(numPagesPrevious), (el, index) => (
                                  <Page key={`prev_page_${index + 1}`} pageNumber={index + 1} scale={0.5} />
                                ))}
                            </Document>
                          </div>
                        ) : (
                          <div
                            className={styles.previousContentWrapper}
                            dangerouslySetInnerHTML={{ __html: previousContent }}
                          />
                        )}
                      </div>
                    )}
                    {fileBlob && (
                      <button className={styles.downloadButton} onClick={() => handleDownload()}>
                        <i className="fas fa-download"></i> Download
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {isFetching ? (
                    <div className={styles.loader}></div>
                  ) : pdfError ? (
                    <p className={styles.errorMessage}>
                      <i className="fas fa-exclamation-circle"></i> {pdfError}
                    </p>
                  ) : fileType === "pdf" && popupContent && !isHtmlResponse ? (
                    <div className={styles.contentWrapper}>
                      <Document
                        file={popupContent}
                        onLoadSuccess={onDocumentLoadSuccessCurrent}
                        onLoadError={onDocumentLoadError}
                      >
                        {numPagesCurrent &&
                          Array.from(new Array(numPagesCurrent), (el, index) => (
                            <Page key={`page_${index + 1}`} pageNumber={index + 1} scale={1.0} />
                          ))}
                      </Document>
                    </div>
                  ) : fileType === "pdf" && isHtmlResponse ? (
                    <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                  ) : fileType === "docx" && popupContent ? (
                    <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                  ) : fileType === "xlsx" && popupContent ? (
                    <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                  ) : popupContent ? (
                    <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                  ) : (
                    <p>Unable to display content.</p>
                  )}
                  {fileBlob && (
                    <div className={styles.buttonGroup}>
                      <button className={styles.downloadButton} onClick={() => handleDownload()}>
                        <i className="fas fa-download"></i> Download
                      </button>
                      <button className={styles.editButton} onClick={() => handleEdit()}>
                        <i className="fas fa-edit"></i> Edit
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalDrafting;