import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/sidebar/Sidebar";
import SummaryPage from "./components/summary/Summary";
import LegalDrafting from "./components/legal-drafting/Legal-Drafting";
import CustomDraftPage from "./components/custom-draft/customDraft";
import CompareDocumentPage from "./components/compare-documents/compareDocument";
import LegalBotPage from "./components/legal-bot/LegalBot";
import HomePage from "./components/home/homePage";
import VirtualCourtroom from "./components/virtual-courtroom/virtualCourtroom";
import DocumentAssistantPage from "./components/document-assistant/documentAssistant";
import SignUp from "./components/user-management/signUp";
import Login from "./components/user-management/login";
import ForgotPassword from "./components/user-management/forgotPassword";
import "./App.css"; // Import global styles

// ProtectedRoute component using token-based authentication
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem("token"); // Check for token
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className="content">
          <Routes>
            {/* Public routes */}
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Protected routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analysis"
              element={
                <ProtectedRoute>
                  <SummaryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/document-assistant"
              element={
                <ProtectedRoute>
                  <DocumentAssistantPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/legal-drafting"
              element={
                <ProtectedRoute>
                  <LegalDrafting />
                </ProtectedRoute>
              }
            />
            <Route
              path="/custom-draft"
              element={
                <ProtectedRoute>
                  <CustomDraftPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/compare-documents"
              element={
                <ProtectedRoute>
                  <CompareDocumentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/legal-bot"
              element={
                <ProtectedRoute>
                  <LegalBotPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/virtual-courtroom"
              element={
                <ProtectedRoute>
                  <VirtualCourtroom />
                </ProtectedRoute>
              }
            />

            {/* Fallback for unknown routes */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;