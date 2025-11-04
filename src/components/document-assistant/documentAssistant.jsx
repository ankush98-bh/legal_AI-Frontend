// DocumentAssistantPage.jsx
import styles from "./documentAssistant.module.css";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Settings } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { FaRegTrashAlt } from "react-icons/fa";
import { clearHistoryAPI, legalBot, suggestions } from "../../services/Api";

const DocumentAssistantPage = () => {
  const [messages, setMessages] = useState([
    { text: "Welcome! Upload documents to start asking questions or try one of the FAQs on the left.", type: "bot" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [files, setFiles] = useState([]); // Changed from file to files (array)
  const [flag, setFlag] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [showFAQs, setShowFAQs] = useState(true);
  const [animateOut, setAnimateOut] = useState(false);
  const [faqClicked, setFaqClicked] = useState(false);
  const [FAQS, setFAQS] = useState({ document: [] });
  const chatBoxRef = useRef(null);

  // Mapping of action names to preset_prompt values
  const actionToPresetPrompt = {
    "Summary": "summary",
    "Intent": "intent",
    "Legal Analysis": "legal_analysis",
    "Cross Examination": "cross_exam_prompts",
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length) {
      setFiles(acceptedFiles); // Store all accepted files
      setFileLoading(true);
      try {
        // Option 1: Single API call with multiple files
        const response = await suggestions(acceptedFiles[0]); // Assumes API accepts array of files
        setFAQS({ document: response.data.faqs || [] });
        setMessages([
          ...messages,
          {
            text: `Documents "${acceptedFiles.map(f => f.name).join(", ")}" uploaded successfully! Ask a question or select an FAQ to begin.`,
            type: "bot"
          }
        ]);
      } catch (error) {
        console.error("Error fetching suggestions:", error);
        setMessages([...messages, { text: "Failed to fetch document FAQs. Please try again.", type: "bot" }]);
      } finally {
        setFileLoading(false);
      }
    }
  }, [messages]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    multiple: true, // Enable multiple file uploads
  });

  const sendMessage = async (presetPrompt = null, interviewer = null, interviewee = null, actionText = null) => {
    if (input.trim() === "" && !presetPrompt) return;
    if (files.length === 0) {
      setMessages([...messages, { text: "Please upload at least one file to start Document-Based QA.", type: "bot" }]);
      return;
    }

    // Use actionText for actions, otherwise use input
    const displayText = presetPrompt ? actionText || `Perform ${Object.keys(actionToPresetPrompt).find(key => actionToPresetPrompt[key] === presetPrompt)} on the documents` : input;
    const newMessages = [...messages, { text: displayText, type: "user", timestamp: new Date().toLocaleTimeString() }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setFaqClicked(false);
    setFlag(true);
    try {
      // Send all files to legalBot API
      console.log("files--->",files)
      const response = await legalBot(input, true, sessionId, files[0], presetPrompt, interviewer, interviewee);
      const botResponse = response.data.answer || "Sorry, I couldn't understand your question.";
      setSessionId(response.data.session_id);
      setMessages([...newMessages, { text: botResponse, type: "bot", timestamp: new Date().toLocaleTimeString() }]);
    } catch (error) {
      console.error("Error fetching response:", error);
      setMessages([...newMessages, { text: "Error retrieving response. Please try again.", type: "bot", timestamp: new Date().toLocaleTimeString() }]);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!sessionId) return;
    try {
      await clearHistoryAPI(sessionId, flag);
      setMessages([{ text: "Welcome! Upload documents to start asking questions or try one of the FAQs on the left.", type: "bot" }]);
      setFiles([]); // Clear all files
      setSessionId(null);
      setInput("");
      setFAQS({ document: [] });
      setFileLoading(false);
      setShowFAQs(true);
    } catch (error) {
      console.error("Error clearing history:", error);
      setMessages([...messages, { text: "Could not clear history. Please try again.", type: "bot" }]);
    }
  };

  const handleFAQClick = (question) => {
    setInput(question);
    setFaqClicked(true);
    setAnimateOut(true);
    setTimeout(() => {
      setShowFAQs(true);
      setAnimateOut(false);
      setFaqClicked(false);
    }, 500);
    sendMessage();
  };

  const handleActionClick = (action) => {
    const presetPrompt = actionToPresetPrompt[action];
    const actionText = `Perform ${action} on the documents`; // Updated to plural "documents"
    if (action === "Cross Examination") {
      const interviewer = window.prompt("Enter the Interviewer (e.g., Prosecution):");
      if (!interviewer) {
        setMessages([...messages, { text: "Interviewer input is required for Cross Examination.", type: "bot" }]);
        return;
      }
      const interviewee = window.prompt("Enter the Interviewee (e.g., Witness):");
      if (!interviewee) {
        setMessages([...messages, { text: "Interviewee input is required for Cross Examination.", type: "bot" }]);
        return;
      }
      sendMessage(presetPrompt, interviewer, interviewee, actionText);
    } else {
      sendMessage(presetPrompt, null, null, actionText);
    }
  };

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Document Assistant</h1>
          <p className={styles.subtitle}>Upload documents and leverage AI to analyze and interact with your content</p>
        </div>
      </header>
      <div className={styles.main}>
        <div className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <h2 className={styles.sidebarTitle}>FAQs</h2>
            <button
              className={styles.toggleButton}
              onClick={() => setShowFAQs(!showFAQs)}
              aria-label={showFAQs ? "Hide FAQs" : "Show FAQs"}
            >
              {showFAQs ? "Hide" : "Show"}
            </button>
          </div>
          {showFAQs && (
            <div className={`${styles.faqList} ${animateOut ? styles.suckOut : ''}`}>
              {FAQS.document.length > 0 ? (
                <ul className={styles.faqScroll}>
                  {FAQS.document.map((question, index) => (
                    <li
                      key={index}
                      className={styles.faqItem}
                      onClick={() => handleFAQClick(question)}
                    >
                      <span className={styles.faqIcon}>❓</span> {question}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.faqPlaceholder}>Upload documents to see FAQs</p>
              )}
            </div>
          )}
        </div>
        <div className={styles.content}>
          <div
            {...getRootProps()}
            className={`${styles.dropzone} ${isDragActive ? styles.dropzoneActive : ''} ${files.length > 0 ? styles.dropzoneCompact : ''}`}
          >
            <input {...getInputProps()} />
            <UploadCloud className={styles.uploadIcon} />
            <p className={styles.dropzoneText}>
              {files.length > 0
                ? `Uploaded: ${files.map(f => f.name).join(", ")}`
                : "Drag & drop documents or click to upload (PDF, DOC, DOCX)"}
            </p>
          </div>
          <div className={styles.chatHeader}>
            <h2 className={styles.chatTitle}>Chat</h2>
            <button
              className={styles.clearButton}
              onClick={clearHistory}
              aria-label="Clear history"
            >
              <FaRegTrashAlt /> Clear
            </button>
          </div>
          <div ref={chatBoxRef} className={styles.chatBox}>
            {fileLoading && (
              <div className={styles.loader}>
                <div className={styles.spinner}></div>
                <p className={styles.loaderText}>Processing documents...</p>
              </div>
            )}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`${styles.message} ${
                  msg.type === "user" ? styles.userMessage : styles.botMessage
                } ${styles.messageFadeIn}`}
              >
                <div className={styles.messageAvatar}>
                  {msg.type === "user" ? "👤" : "🤖"}
                </div>
                <div className={styles.messageContent}>
                  {msg.type === "bot" ? <ReactMarkdown>{msg.text}</ReactMarkdown> : msg.text}
                  <span className={styles.messageTimestamp}>{msg.timestamp}</span>
                </div>
              </div>
            ))}
            {loading && (
              <div className={styles.loader}>
                <div className={styles.spinner}></div>
                <p className={styles.loaderText}>Fetching response...</p>
              </div>
            )}
          </div>
          <div className={styles.inputWrapper}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your question..."
              disabled={loading || fileLoading}
              className={styles.input}
              onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || files.length === 0 || fileLoading}
              className={styles.sendButton}
            >
              Send
            </button>
          </div>
        </div>
        <div className={styles.sidebar}>
          <h2 className={styles.sidebarTitle}>Actions</h2>
          <div className={styles.actionButtons}>
            {[
              { name: "Summary", icon: "📝" },
              { name: "Intent", icon: "🎯" },
              { name: "Legal Analysis", icon: "⚖️" },
              { name: "Cross Examination", icon: "❓" },
            ].map((action) => (
              <button
                key={action.name}
                onClick={() => handleActionClick(action.name)}
                disabled={files.length === 0 || fileLoading}
                className={styles.actionButton}
              >
                <span className={styles.actionIcon}>{action.icon}</span> {action.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentAssistantPage;