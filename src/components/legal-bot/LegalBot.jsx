import styles from "./LegalBot.module.css";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { FaRegTrashAlt } from "react-icons/fa";
import { clearHistoryAPI, legalBot, suggestions } from "../../services/Api";

const LegalBotPage = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [qaType, setQaType] = useState("general");
    const [loading, setLoading] = useState(false);
    const [fileLoading, setFileLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [flag, setFlag] = useState(false);
    const chatBoxRef = useRef(null);
    const [sessionId, setSessionId] = useState(null);
    const [showFAQs, setShowFAQs] = useState(true);
    const [animateOut, setAnimateOut] = useState(false);
    const [faqClicked, setFaqClicked] = useState(false);
    const [FAQS, setFAQS] = useState({ document: [] });

    const preSetFAQS = {
        general: [
            "How do I file a document legally?",
            "What’s the difference between an agreement and a contract?",
            "What is the difference between an MoU and a Contract?",
            "Is online registration enough for a rental agreement?",
            "Do both parties need to sign a document for it to be valid?",
            "What clauses must be included in an employment contract?",
            "Can I terminate a contract before the end date? What are the legal risks?",
            "Can a contract be enforced if one party is a minor?",
            "How can I cancel or revoke a signed agreement legally?",
            "Can a WhatsApp message be considered a valid agreement?",
        ],
        document: [
            "Is this document valid in State/Country?",
            "Can you explain the limitation clause in this document?",
            "Is this draft legally enforceable?",
            "Is this format accepted in courts?",
            "What are common mistakes in drafting this kind of document?",
            "Can I use this document as a moot court reference?",
            "Is there anything missing in this document?",
            "Do I need a witness or notary for this?",
            "Can I customize the document for my jurisdiction/state?",
            "Can I get legal advice or help with filling out the document?",
        ],
    };

    const handleFileChange = async (event) => {
        const uploadedFile = event.target.files[0];
        if (!uploadedFile) return;

        setFile(uploadedFile);
        setFileLoading(true);

        try {
            const response = await suggestions(uploadedFile);
            setFAQS({ document: response.data.faqs || [] });
        } catch (error) {
            console.error("Error fetching suggestions:", error);
            alert("Failed to fetch document FAQs.");
        } finally {
            setFileLoading(false);
        }
    };

    const sendMessage = async () => {
        if (input.trim() === "") return;

        if (qaType === "document" && !file) {
            setMessages([...messages, { text: "Please upload a file to start Document-Based QA.", type: "bot" }]);
            return;
        }
        const newMessages = [...messages, { text: input, type: "user" }];
        setMessages(newMessages);
        setInput("");
        setLoading(true);
        setFaqClicked(false);
        setShowFAQs(false);

        try {
            const response = await legalBot(input, flag, sessionId, file);
            // const botResponse = response.data.answer || "Sorry, I couldn't understand your question.";
            let botResponse = "";
            if (response.data.answer) {
                botResponse = response.data.answer;
            } else if (response.data.error) {
                botResponse = `⚠️ Backend Error: ${response.data.error}`;
            } else {
                botResponse = "Sorry, I couldn't understand your question.";
            }

            setSessionId(response.data.session_id);
            setMessages([...newMessages, { text: botResponse, type: "bot" }]);
        } catch (error) {
            console.error("Error fetching response:", error);
            setMessages([...newMessages, { text: "Error retrieving response. Please try again.", type: "bot" }]);
        } finally {
            setLoading(false);
        }
    };

    const changeType = async (type) => {
        if (loading) {
            alert("You have to wait for the answer to arrive before switching types");
            return;
        }

        const confirmChange = window.confirm("Changing type will remove all history. Do you want to proceed?");
        if (!confirmChange) return;
        setShowFAQs(true);
        if (sessionId) {
            try {
                await clearHistory();
            } catch (error) {
                console.error("Error clearing history on type switch:", error);
                alert("Could not clear previous session. Proceeding anyway.");
            }
        }

        setMessages([]);
        setQaType(type);
        setFlag(type === "document");
        setFAQS({ document: [] });
        setFile(null);
        setSessionId(null);
        setInput("");
        setFileLoading(false);
    };

    const clearHistory = async () => {
        if (!sessionId) return;

        try {
            await clearHistoryAPI(sessionId, flag);
            setMessages([]);
            setFile(null);
            setSessionId(null);
            setInput("");
            setFAQS({ document: [] });
            setFileLoading(false);
        } catch (error) {
            console.error("Error clearing history:", error);
            alert("Could not clear history. Please try again.");
        }
    };

    const handleFAQClick = (question) => {
        setInput(question);
        setFaqClicked(true);
        setAnimateOut(true);
        setTimeout(() => {
            if (faqClicked) {
                setShowFAQs(true);
            }
            setAnimateOut(false);
            setFaqClicked(false);
        }, 5000);
    };

    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Legal AI Assistant</h1>
            <div className={styles.card}>
                <div className={styles.toggleOptions}>
                    <input
                        type="radio"
                        id="general"
                        name="qaType"
                        value="general"
                        checked={qaType === "general"}
                        onChange={() => changeType("general")}
                    />
                    <label htmlFor="general">General QA</label>

                    <input
                        type="radio"
                        id="document"
                        name="qaType"
                        value="document"
                        checked={qaType === "document"}
                        onChange={() => changeType("document")}
                    />
                    <label htmlFor="document">Document-Based QA</label>
                </div>
                <div className={styles.actions}>
                    <button className={styles.clearButton} onClick={clearHistory}>
                        <FaRegTrashAlt />
                    </button>
                </div>

                <div className={styles.chatBox} ref={chatBoxRef}>
                    {fileLoading && (
                        <div className={styles.loader}>
                            <span className={styles.dot}></span>
                            <span className={styles.dot}></span>
                            <span className={styles.dot}></span>
                        </div>
                    )}
                    {showFAQs && !fileLoading && (
                        <div className={`${styles.faqSection} ${animateOut ? styles.suckOut : ""}`}>
                            <h3>Frequently Asked Questions ({qaType === "general" ? "General" : "Document-Based"})</h3>
                            <ul>
                                {(qaType === "general" ? preSetFAQS.general : FAQS.document).map((question, index) => (
                                    <li key={index} onClick={() => handleFAQClick(question)}>
                                        {question}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`${styles.message} ${msg.type === "user" ? styles.userMessage : styles.botMessage}`}
                        >
                            {msg.type === "bot" ? <ReactMarkdown>{msg.text}</ReactMarkdown> : msg.text}
                        </div>
                    ))}
                    {loading && (
                        <div className={styles.loader}>
                            <span className={styles.dot}></span>
                            <span className={styles.dot}></span>
                            <span className={styles.dot}></span>
                        </div>
                    )}
                </div>

                <form
                    className={styles.chatInput}
                    onSubmit={(e) => {
                        e.preventDefault();
                        sendMessage();
                    }}
                >
                    {qaType === "document" && (
                        <button
                            type="button"
                            className={styles.uploadButton}
                            onClick={() => document.getElementById("hiddenFileInput").click()}
                            disabled={fileLoading}
                        >
                            +
                        </button>
                    )}
                    <input
                        type="file"
                        id="hiddenFileInput"
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                    />
                    {!showFAQs && (
                        <button
                            className={styles.faqToggleBtn}
                            type="button"
                            onClick={() => {
                                setShowFAQs(true);
                                if (chatBoxRef.current) {
                                    try {
                                        chatBoxRef.current.scrollTop = 0;
                                    } catch (error) {
                                        console.error("Error scrolling chat box:", error);
                                    }
                                } else {
                                    console.warn("chatBoxRef.current is null or undefined");
                                }
                            }}
                        >
                            FAQs
                        </button>
                    )}
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your legal question..."
                        disabled={loading || fileLoading}
                    />
                    <button type="submit" disabled={loading || (qaType === "document" && !file) || fileLoading}>
                        Send
                    </button>
                </form>
                {file && !fileLoading && <div className={styles.fileName}>{file.name}</div>}
            </div>
        </div>
    );
};

export default LegalBotPage;