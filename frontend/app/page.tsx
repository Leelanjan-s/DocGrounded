"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Image from "next/image";

type ExtractedFieldValue = string | number | null | undefined;
type ExtractedDataMap = Record<string, ExtractedFieldValue>;

const EMPTY_DEMO_DOCS: Document[] = [];

const FIELD_DESCRIPTIONS: Record<string, string> = {
  invoice_number: "The unique invoice number identifier",
  invoice_date: "Date of the invoice",
  vendor_name: "Name of the merchant or vendor",
  amount: "Total amount due",
  receipt_number: "Unique transaction or receipt number",
  date: "Transaction date",
  total_amount: "Total amount paid or ordered",
  po_number: "Unique purchase order number",
  po_date: "Date the purchase order was generated",
  contract_id: "Unique contract or agreement identifier",
  parties: "Contracting parties or organizations",
  effective_date: "Date the contract takes effect",
  expiration_date: "Contract expiration or renewal date",
  total_value: "Total contract value",
  candidate_name: "Full name of the candidate",
  email: "Contact email address",
  skills: "Key technical or professional skills",
  education: "Academic degrees or institutions",
  experience: "Work history summary",
};

interface FieldCitation {
  chunk_id: string;
  chunk_index: number;
  text: string;
  score?: number | null;
}

// Types
interface Document {
  id: string;
  name: string;
  storage_path: string;
  status: "uploaded" | "processing" | "review_needed" | "completed" | "failed";
  mime_type: string;
  file_size: number;
  confidence_score: number | null;
  created_at: string;
  updated_at: string;
  doc_type_name?: string;
  document_type?: {
    id: string;
    name: string;
    description?: string;
  };
  extracted_data?: ExtractedDataMap;
  validation_errors?: string[];
  field_confidences?: Record<string, number>;
  field_citations?: Record<string, FieldCitation[]>;
  fileUrl?: string;
}

interface MetricSummary {
  total_runs: number;
  completed_runs: number;
  failed_runs: number;
  review_needed_runs: number;
  average_latency_ms: number;
  total_cost: number;
}

export default function Home() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<string>("admin");
  const [userEmail, setUserEmail] = useState<string>("reviewer@acme.com");
  const [authToken, setAuthToken] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [loginError, setLoginError] = useState<string>("");
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  // App General State
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [apiMode, setApiMode] = useState<"api" | "demo">("demo");
  const [documents, setDocuments] = useState<Document[]>([]);
  const [docSearch, setDocSearch] = useState<string>("");
  const [docTypeFilter, setDocTypeFilter] = useState<string>("all");
  const [docStatusFilter, setDocStatusFilter] = useState<string>("all");

  // User Profile Preferences (persisted in localStorage per email)
  const [profileName, setProfileName] = useState<string>("");
  const [profileTitle, setProfileTitle] = useState<string>("Document Operations Reviewer");
  const [profileOrg, setProfileOrg] = useState<string>("DocGrounded Workspace");
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
  const [profileSearch, setProfileSearch] = useState<string>("");
  const [profileSavedMsg, setProfileSavedMsg] = useState<string>("");
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Upload Management
  const [uploadProgress, setUploadProgress] = useState<{ filename: string; percent: number } | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Review & Detail View Management
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [editingData, setEditingData] = useState<ExtractedDataMap>({});
  const [reviewComment, setReviewComment] = useState<string>("");
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [ocrTextFilter, setOcrTextFilter] = useState<string>("");
  const [leftPanelTab, setLeftPanelTab] = useState<"ocr" | "json" | "document">("ocr");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Load authenticated blob preview for Original Doc tab in API mode
  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    const loadPreview = async () => {
      if (!selectedDoc || apiMode !== "api" || !authToken) {
        await Promise.resolve();
        if (active) setPreviewUrl(null);
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/documents/${selectedDoc.id}/file`, {
          headers: { "Authorization": `Bearer ${authToken}` }
        });
        if (res.ok) {
          const blob = await res.blob();
          objectUrl = URL.createObjectURL(blob);
          if (active) {
            setPreviewUrl(objectUrl);
          } else {
            URL.revokeObjectURL(objectUrl);
          }
        } else if (active) {
          setPreviewUrl(null);
        }
      } catch {
        if (active) setPreviewUrl(null);
      }
    };

    void loadPreview();
    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [selectedDoc, apiMode, authToken]);

  // Base API endpoint URL
  const API_BASE = "http://localhost:8000";

  // Mock initial data seeds for Demo fallback (Community types only)
  const MOCK_OCR_TEMPLATES = {
    invoice: "ACME Supplies LLC\nInvoice Number: INV-2026-987\nDate: 2026-06-05\nAmount Due: $120.50\nSubtotal: $120.50\nTax: $0.00\nTotal: $120.50",
    receipt: "COFFEE DELIGHT #441\nDate: 2026-06-05 14:32\nTRANS: 98172635\n1 LATTE MACCHIATO - $4.75\n1 BLUEBERRY MUFFIN - $3.50\n1 BOTTLED WATER - $2.25\nTOTAL: $11.35",
    contract: "SOFTWARE LICENSE AGREEMENT\nEffective Date: 2026-06-05\nParties: Acme Corp, GlobeTech Solutions\nTotal Value: $15,000.00",
    "purchase order": "ACME CORP - PURCHASE ORDER\nPO Number: PO-2026-441\nPO Date: 2026-06-05\nVendor: Office Depot Supply\nTotal PO Amount: $1,400.00",
    resume: "John Doe\nEmail: john.doe@email.com\nSkills: Python, TensorFlow, SQLAlchemy\nEducation: Bachelor of Science in AI (National University)\nExperience: 2 Years as Junior ML Engineer at TechCorp"
  };

  // Try checking local connection to backend to select Mode (API or Demo fallback)
  useEffect(() => {
    const checkBackend = async () => {
      let mode: "api" | "demo" = "demo";
      try {
        const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(5000) });
        if (res.status === 200 || res.status === 503) {
          console.log("Connected to local backend, using API Mode.");
          mode = "api";
        }
      } catch {
        console.warn("FastAPI backend not responding, fallback to client-only Demo Mode.");
        mode = "demo";
      }
      
      setApiMode(mode);
      
      // Load auth state and last active tab immediately from localStorage / hash
      const savedToken = localStorage.getItem("auth_token");
      if (mode === "api" && savedToken === "demo-token-12345") {
        localStorage.removeItem("auth_token");
      } else if (savedToken) {
        setAuthToken(savedToken);
        setIsAuthenticated(true);
        const rawRole = localStorage.getItem("user_role");
        const savedRole = rawRole && rawRole !== "undefined" && rawRole !== "null" ? rawRole : "user";
        const savedEmail = localStorage.getItem("user_email") || "reviewer@acme.com";
        setUserRole(savedRole);
        setUserEmail(savedEmail);
        try {
          const savedProfile = localStorage.getItem(`docgrounded_profile_${savedEmail}`);
          if (savedProfile) {
            const parsed = JSON.parse(savedProfile);
            if (parsed.name) setProfileName(parsed.name);
            if (parsed.title) setProfileTitle(parsed.title);
            if (parsed.org) setProfileOrg(parsed.org);
            if (parsed.avatar) setProfileAvatar(parsed.avatar);
          }
        } catch {
          // ignore invalid localStorage JSON
        }
      }

      const hashTab = window.location.hash.replace("#", "");
      const validTabs = ["dashboard", "upload", "documents", "review-queue", "profile"];
      const savedTab = localStorage.getItem("active_tab");
      if (validTabs.includes(hashTab)) {
        setActiveTab(hashTab);
      } else if (savedTab && validTabs.includes(savedTab)) {
        setActiveTab(savedTab);
        window.history.replaceState({ tab: savedTab }, "", `#${savedTab}`);
      }
      setIsHydrated(true);
    };
    checkBackend();
  }, []);

  // Keep URL hash and localStorage synced with activeTab & support browser Back button
  const navigateTab = useCallback((tab: string) => {
    setActiveTab(tab);
    setSelectedDoc(null);
    localStorage.setItem("active_tab", tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.pushState({ tab }, "", `#${tab}`);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const hashTab = window.location.hash.replace("#", "");
      const validTabs = ["dashboard", "upload", "documents", "review-queue", "profile"];
      if (selectedDoc) {
        setSelectedDoc(null);
        return;
      }
      if (validTabs.includes(hashTab)) {
        setActiveTab(hashTab);
        localStorage.setItem("active_tab", hashTab);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [selectedDoc]);

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    setAuthToken("");
    setUserRole("user");
    setUserEmail("");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_role");
    localStorage.removeItem("user_email");
    setActiveTab("dashboard");
    setSelectedDoc(null);
  }, []);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/documents`, {
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Load details for each document to populate nested schemas
        const loadedDocs = await Promise.all(data.map(async (doc: Document) => {
          doc.fileUrl = `${API_BASE}/documents/${doc.id}/file`;
          try {
            const resResult = await fetch(`${API_BASE}/documents/${doc.id}/result`, {
              headers: { "Authorization": `Bearer ${authToken}` }
            });
            if (resResult.ok) {
              const resData = await resResult.json();
              doc.extracted_data = resData.data;
              doc.field_confidences = resData.confidence_scores;
              doc.field_citations = resData.field_citations || {};
            }
          } catch {
            // Ignore per-document result fetch errors before result is ready
          }
          return doc;
        }));
        setDocuments(loadedDocs);
      } else if (res.status === 401) {
        handleLogout();
      }
    } catch (err) {
      console.error("Failed to fetch documents: " + err);
    }
  }, [authToken, handleLogout]);

  // Sync documents and metrics
  useEffect(() => {
    if (!isAuthenticated) return;

    if (apiMode === "demo") {
      const timer = setTimeout(() => {
        const localDocs = localStorage.getItem("demo_docs");
        if (!localDocs) {
          localStorage.setItem("demo_docs", JSON.stringify(EMPTY_DEMO_DOCS));
          setDocuments(EMPTY_DEMO_DOCS);
        } else {
          setDocuments(JSON.parse(localDocs) as Document[]);
        }
      }, 0);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        void fetchDocuments();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, apiMode, fetchDocuments]);

  // Auto-poll while any document is still uploaded or processing
  useEffect(() => {
    if (!isAuthenticated || apiMode !== "api") return;
    const hasPending = documents.some(
      (d) => d.status === "uploaded" || d.status === "processing"
    );
    if (!hasPending) return;
    const pollId = setInterval(() => {
      void fetchDocuments();
    }, 3000);
    return () => clearInterval(pollId);
  }, [isAuthenticated, apiMode, documents, fetchDocuments]);

  // Recalculate metrics summary when documents list changes
  const metrics = useMemo<MetricSummary>(() => {
    if (documents.length === 0) {
      return {
        total_runs: 0,
        completed_runs: 0,
        failed_runs: 0,
        review_needed_runs: 0,
        average_latency_ms: 0,
        total_cost: 0.0
      };
    }
    const completed = documents.filter(d => d.status === "completed").length;
    const review = documents.filter(d => d.status === "review_needed").length;
    const failed = documents.filter(d => d.status === "failed").length;
    const total = documents.length;

    const totalLatency = documents.reduce((acc, curr) => acc + (curr.file_size / 100), 0) + 1200;
    const avgLatency = Math.round(totalLatency / total);

    const cost = documents.reduce((acc, curr) => {
      if (curr.status === "completed" || curr.status === "review_needed") {
        return acc + 0.0015 * (curr.status === "completed" ? 1.2 : 0.8);
      }
      return acc;
    }, 0.0125);

    return {
      total_runs: total,
      completed_runs: completed,
      failed_runs: failed,
      review_needed_runs: review,
      average_latency_ms: avgLatency,
      total_cost: parseFloat(cost.toFixed(4))
    };
  }, [documents]);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    
    // Client-side format validations
    if (!loginEmail.includes("@")) {
      setLoginError("Please enter a valid email address");
      return;
    }
    if (loginPassword.length < 6) {
      setLoginError("Password must be at least 6 characters");
      return;
    }

    setIsLoggingIn(true);

    if (apiMode === "demo") {
      // Mock Login validation
      setTimeout(() => {
        setIsLoggingIn(false);
        setIsAuthenticated(true);
        // Map roles based on email
        let role = "user";
        if (loginEmail.startsWith("admin")) role = "admin";
        else if (loginEmail.startsWith("reviewer") || loginEmail.includes("test")) role = "reviewer";
        
        setUserRole(role);
        setUserEmail(loginEmail);
        localStorage.setItem("auth_token", "demo-token-12345");
        localStorage.setItem("user_role", role);
        localStorage.setItem("user_email", loginEmail);
      }, 800);
    } else {
      // Hit real API Login
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: loginEmail, password: loginPassword })
        });
        if (res.ok) {
          const data = await res.json();
          const resolvedRole = data.user?.role || data.role || "user";
          const resolvedEmail = data.user?.email || loginEmail;
          setAuthToken(data.access_token);
          setUserRole(resolvedRole);
          setUserEmail(resolvedEmail);
          setIsAuthenticated(true);
          localStorage.setItem("auth_token", data.access_token);
          localStorage.setItem("user_role", resolvedRole);
          localStorage.setItem("user_email", resolvedEmail);
        } else {
          const err = await res.json();
          setLoginError(err.detail || "Authentication failed.");
        }
      } catch {
        setLoginError("Could not connect to authentication servers.");
      } finally {
        setIsLoggingIn(false);
      }
    }
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFileUpload(e.target.files[0]);
    }
  };

  const processFileUpload = async (file: File) => {
    // Validate MIME types
    const allowed = ["application/pdf", "image/png", "image/jpeg", "image/tiff"];
    if (!allowed.includes(file.type)) {
      alert("Invalid format: " + file.type + ". Allowed formats: PDF, PNG, JPEG, TIFF.");
      return;
    }

    setUploadProgress({ filename: file.name, percent: 10 });

    // Simulate progress bar increments
    let currentPercent = 10;
    const interval = setInterval(() => {
      if (currentPercent < 90) {
        currentPercent += Math.floor(Math.random() * 15) + 5;
        setUploadProgress(prev => prev ? { ...prev, percent: Math.min(95, currentPercent) } : null);
      }
    }, 200);

    if (apiMode === "demo") {
      // Demo upload simulation
      setTimeout(() => {
        clearInterval(interval);
        setUploadProgress(null);
        
        // Append a new document mock
        const newId = uuidv4();
        let classif = "other";
        const fn = file.name.toLowerCase();
        
        if (fn.includes("invoice")) classif = "Invoice";
        else if (fn.includes("receipt")) classif = "Receipt";
        else if (fn.includes("contract") || fn.includes("agreement")) classif = "Contract";
        else if (fn.includes("po") || fn.includes("purchase")) classif = "Purchase Order";
        else if (fn.includes("resume") || fn.includes("cv")) classif = "Resume";

        const newDoc: Document = {
          id: newId,
          name: file.name,
          storage_path: `raw/org_1/${newId}.${file.name.split(".").pop()}`,
          status: "processing",
          mime_type: file.type,
          file_size: file.size,
          confidence_score: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          doc_type_name: classif,
          extracted_data: {},
          validation_errors: [],
          fileUrl: URL.createObjectURL(file)
        };

        const updatedDocs = [newDoc, ...documents];
        setDocuments(updatedDocs);
        localStorage.setItem("demo_docs", JSON.stringify(updatedDocs));
        
        // Simulate background agent run completions
        setTimeout(() => {
          // Complete processing
          const docsAfterRun = updatedDocs.map(d => {
            if (d.id === newId) {
              let extData: ExtractedDataMap = {};
              let fieldConf: Record<string, number> = {};
              let valErrors: string[] = [];
              let conf = 0.90;

              if (classif === "Invoice") {
                conf = 0.96;
                extData = {
                  invoice_number: "INV-2026-987",
                  invoice_date: "2026-06-05",
                  vendor_name: "ACME Supplies LLC",
                  amount: 120.50
                };
                fieldConf = { invoice_number: 0.98, invoice_date: 0.95, vendor_name: 0.97, amount: 0.96 };
              } else if (classif === "Receipt") {
                conf = 0.74;
                extData = {
                  receipt_number: "98172635",
                  date: "2026-06-05",
                  vendor_name: "COFFEE DELIGHT #441",
                  total_amount: null
                };
                fieldConf = { receipt_number: 0.85, date: 0.90, vendor_name: 0.80, total_amount: 0.00 };
                valErrors = ["Required field 'total_amount' is missing"];
              } else if (classif === "Contract") {
                conf = 0.92;
                extData = {
                  effective_date: "2026-06-05",
                  parties: "Acme Corp, GlobeTech Solutions",
                  total_value: 15000.00
                };
                fieldConf = { effective_date: 0.95, parties: 0.90, total_value: 0.92 };
              } else if (classif === "Purchase Order") {
                conf = 0.94;
                extData = {
                  po_number: "PO-2026-441",
                  po_date: "2026-06-05",
                  vendor_name: "Office Depot Supply",
                  total_amount: 1400.00
                };
                fieldConf = { po_number: 0.96, po_date: 0.93, vendor_name: 0.95, total_amount: 0.94 };
              } else if (classif === "Resume") {
                conf = 0.95;
                extData = {
                  candidate_name: "John Doe",
                  email: "john.doe@email.com",
                  skills: "Python, TensorFlow, SQLAlchemy",
                  education: "Bachelor of Science in AI",
                  experience: "2 Years as Junior ML Engineer"
                };
                fieldConf = { candidate_name: 0.98, email: 0.99, skills: 0.92, education: 0.94, experience: 0.92 };
              } else {
                conf = 0.45;
                extData = {};
                fieldConf = {};
                valErrors = ["Unsupported document type; manual review required."];
              }

              d.status = conf < 0.80 ? "review_needed" : "completed";
              d.confidence_score = conf;
              d.extracted_data = extData;
              d.validation_errors = valErrors;
              d.field_confidences = fieldConf;
            }
            return d;
          });
          setDocuments(docsAfterRun);
          localStorage.setItem("demo_docs", JSON.stringify(docsAfterRun));
        }, 3000);

        setActiveTab("documents");
      }, 1500);
    } else {
      // Hit real API Upload
      try {
        const formData = new FormData();
        formData.append("file", file);
        
        const res = await fetch(`${API_BASE}/documents/upload`, {
          method: "POST",
          headers: { "Authorization": `Bearer ${authToken}` },
          body: formData
        });

        clearInterval(interval);
        setUploadProgress(null);

        if (res.ok) {
          fetchDocuments();
          navigateTab("documents");
        } else if (res.status === 401) {
          alert("Session expired. Please sign in again.");
          handleLogout();
        } else {
          const err = await res.json();
          alert("Upload failed: " + err.detail);
        }
      } catch {
        clearInterval(interval);
        setUploadProgress(null);
        alert("Server connection failed during upload.");
      }
    }
  };

  // Review submission
  const handleReviewSubmit = async (action: "accepted" | "rejected" | "edited") => {
    if (!selectedDoc) return;
    setIsSubmittingReview(true);

    if (apiMode === "demo") {
      setTimeout(() => {
        setIsSubmittingReview(false);
        // Map modifications back
        const updated = documents.map(d => {
          if (d.id === selectedDoc.id) {
            d.status = action === "rejected" ? "failed" : "completed";
            d.confidence_score = 1.0;
            if (action === "edited") {
              d.extracted_data = editingData;
              d.validation_errors = [];
            }
          }
          return d;
        });
        setDocuments(updated);
        localStorage.setItem("demo_docs", JSON.stringify(updated));
        setSelectedDoc(null);
        setActiveTab("review-queue");
      }, 800);
    } else {
      try {
        const payload: { action: "accepted" | "rejected" | "edited"; comments: string; data?: ExtractedDataMap } = {
          action,
          comments: reviewComment,
        };
        if (action === "edited") {
          payload.data = editingData;
        }

        const res = await fetch(`${API_BASE}/documents/${selectedDoc.id}/review`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${authToken}`
          },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          fetchDocuments();
          setSelectedDoc(null);
          navigateTab("review-queue");
        } else if (res.status === 401) {
          alert("Session expired. Please sign in again.");
          handleLogout();
        } else {
          const err = await res.json();
          alert("Failed to submit review: " + err.detail);
        }
      } catch {
        alert("Server communication error.");
      } finally {
        setIsSubmittingReview(false);
      }
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document? This action cannot be undone.")) {
      return;
    }
    
    if (apiMode === "demo") {
      const updated = documents.filter(d => d.id !== id);
      setDocuments(updated);
      localStorage.setItem("demo_docs", JSON.stringify(updated));
      if (selectedDoc && selectedDoc.id === id) {
        setSelectedDoc(null);
      }
    } else {
      try {
        const res = await fetch(`${API_BASE}/documents/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${authToken}` }
        });
        if (res.ok) {
          fetchDocuments();
          if (selectedDoc && selectedDoc.id === id) {
            setSelectedDoc(null);
          }
        } else if (res.status === 401) {
          alert("Session expired. Please sign in again.");
          handleLogout();
        } else {
          const err = await res.json();
          alert("Failed to delete document: " + err.detail);
        }
      } catch {
        alert("Server connection error during deletion.");
      }
    }
  };

  const handleReprocessDocument = async (id: string) => {
    if (apiMode === "demo") {
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/documents/${id}/reprocess`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      if (res.ok) {
        void fetchDocuments();
      } else if (res.status === 401) {
        alert("Session expired. Please sign in again.");
        handleLogout();
      } else {
        const err = await res.json();
        alert("Failed to re-read document: " + err.detail);
      }
    } catch {
      alert("Server connection error while triggering re-read.");
    }
  };

  const handleEditField = (field: string, val: ExtractedFieldValue) => {
    setEditingData(prev => ({
      ...prev,
      [field]: val
    }));
  };

  // Helper uuid generator for demo fallback
  const uuidv4 = () => {
    return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c: string) => {
      const n = Number(c);
      return (n ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (n / 4)))).toString(16);
    });
  };

  // Filter lists based on tab, classification, status, and search
  const getFilteredDocs = () => {
    let list = activeTab === "review-queue"
      ? documents.filter(d => d.status === "review_needed")
      : documents;

    if (docTypeFilter !== "all") {
      list = list.filter((d) => (d.document_type?.name || d.doc_type_name || "Unclassified") === docTypeFilter);
    }
    if (docStatusFilter !== "all") {
      list = list.filter((d) => d.status === docStatusFilter);
    }
    if (docSearch.trim()) {
      const q = docSearch.trim().toLowerCase();
      list = list.filter((d) =>
        d.name.toLowerCase().includes(q) ||
        (d.document_type?.name || d.doc_type_name || "").toLowerCase().includes(q)
      );
    }
    return list;
  };

  const exportDocumentsCsv = () => {
    const rows = getFilteredDocs();
    const header = ["Name", "Classification", "Uploaded At", "Confidence", "Status"];
    const csvRows = [
      header.join(","),
      ...rows.map((d) => [
        `"${d.name.replace(/"/g, '""')}"`,
        `"${(d.document_type?.name || d.doc_type_name || "Unclassified").replace(/"/g, '""')}"`,
        `"${formatDate(d.created_at)}"`,
        d.confidence_score !== null ? `${Math.round(d.confidence_score * 100)}%` : "N/A",
        `"${d.status}"`,
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "docgrounded-documents.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Format date helper
  const formatDate = (isoStr: string) => {
    const d = new Date(isoStr);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Avoid flashing login form before localStorage auth state is hydrated
  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-slate-500 text-sm font-medium">
        Loading DocGrounded...
      </div>
    );
  }

  // Render Attractive Split Login Component
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] font-sans antialiased text-slate-900 grid lg:grid-cols-12">
        {/* Left Brand Showcase (Light Blue + Soft Blur) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#EFF6FF] via-[#E0ECFF] to-[#DBEAFE] text-slate-900 p-12 relative overflow-hidden border-r border-blue-200/70">
          <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#60A5FA]/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#34D399]/20 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(37,99,235,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.08) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          <div className="relative z-10 flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="DocGrounded logo"
              width={44}
              height={44}
              className="h-11 w-11 rounded-full bg-white p-0.5 object-contain shadow-xs"
            />
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                DocGrounded
              </span>
              <span className="ml-2 rounded-md border border-blue-200 bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
              </span>
            </div>
          </div>

          <div className="relative z-10 space-y-6 my-auto">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              AI Document Operations Platform
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900">
              Transform business documents into{" "}
              <span className="text-[#2563EB]">verified, actionable data.</span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Self-hosted OCR, semantic pgvector grounding, deterministic Python validation, and human-in-the-loop review queues.
            </p>
            <div className="space-y-3 pt-2 text-xs text-slate-700">
              <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/75 backdrop-blur-md px-4 py-3 shadow-2xs">
                <span className="text-[#10B981] font-bold">✓</span>
                <span>Every extracted field verified against source quotes</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/75 backdrop-blur-md px-4 py-3 shadow-2xs">
                <span className="text-[#2563EB] font-bold">✓</span>
                <span>Confidence routing into automated or human review queues</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/75 backdrop-blur-md px-4 py-3 shadow-2xs">
                <span className="text-[#10B981] font-bold">✓</span>
                <span>Per-user document isolation &amp; full audit trail</span>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-slate-500">
            DocGrounded · Apache-2.0 Open Source Platform
          </p>
        </div>

        {/* Right Sign-in Panel */}
        <div className="lg:col-span-7 flex flex-col justify-center px-6 py-12 sm:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="flex items-center justify-center gap-3 lg:hidden mb-6">
              <Image
                src="/logo.png"
                alt="DocGrounded logo"
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-contain shadow-sm"
              />
              <span className="text-2xl font-extrabold text-slate-900">
                DocGrounded
              </span>
            </div>

            <div className="bg-white border border-slate-200/90 p-8 sm:p-10 shadow-xl shadow-slate-200/60 rounded-3xl">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Sign in to workspace
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Access your document pipelines and review queue
                  </p>
                </div>
                {apiMode === "demo" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 border border-amber-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Demo
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    API Live
                  </span>
                )}
              </div>

              <form className="mt-7 space-y-5" onSubmit={handleLogin}>
                <div>
                  <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="mt-2 block w-full min-h-[48px] px-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-sm"
                    placeholder="user@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Password
                  </label>
                  <div className="mt-2 relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="block w-full min-h-[48px] pl-4 pr-14 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-pressed={showPassword}
                      aria-label="Show password"
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-xs font-semibold text-slate-500 hover:text-[#2563EB] cursor-pointer"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs font-semibold text-red-600">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="flex w-full justify-center min-h-[48px] items-center gap-2 rounded-xl bg-[#2563EB] text-sm font-bold text-white shadow-md shadow-blue-600/20 hover:bg-[#1D4ED8] active:scale-[0.99] transition-all cursor-pointer"
                >
                  {isLoggingIn ? "Signing in..." : "Sign In →"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Core Application View
  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans antialiased text-slate-900 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-5 shrink-0">
        <div className="space-y-7">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="DocGrounded logo"
                width={34}
                height={34}
                className="h-8 w-8 rounded-full object-contain shadow-xs"
              />
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                DocGrounded
              </span>
            </div>
          </div>

          <nav className="space-y-1">
            {[
              { id: "dashboard", label: "Dashboard Overview", icon: "📊" },
              { id: "upload", label: "Upload Documents", icon: "📤" },
              { id: "documents", label: "All Documents", icon: "📄", count: documents.length },
              { id: "review-queue", label: "Review Queue", icon: "⚖️", count: documents.filter(d => d.status === "review_needed").length },
              { id: "profile", label: "User Profile", icon: "👤" },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => navigateTab(tab.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#EFF6FF] text-[#2563EB] font-semibold shadow-2xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="text-base">{tab.icon}</span>
                  {tab.label}
                </span>
                {tab.count !== undefined && (
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    activeTab === tab.id
                      ? "bg-[#2563EB]/10 text-[#2563EB]"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* User Profile Card */}
        <div className="border-t border-slate-200 pt-4">
          <div className="flex items-center gap-2.5 p-2 bg-slate-50 border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => navigateTab("profile")}
              className="flex flex-1 min-w-0 items-center gap-2.5 text-left cursor-pointer hover:opacity-80"
              title="Open User Profile"
            >
              {profileAvatar ? (
                <Image
                  src={profileAvatar}
                  alt={profileName || userEmail}
                  width={36}
                  height={36}
                  unoptimized
                  className="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="h-9 w-9 shrink-0 rounded-full bg-[#2563EB] flex items-center justify-center font-bold text-xs text-white">
                  {(profileName || userEmail).substring(0, 2).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{profileName || userEmail}</p>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{userRole}</p>
              </div>
            </button>
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-600 cursor-pointer p-1.5 rounded-lg hover:bg-white transition-colors"
              title="Sign Out"
            >
              🚪
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header matching mockup */}
        <header className="h-16 px-8 bg-white border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 truncate">
              {selectedDoc
                ? `All Documents / ${selectedDoc.name}`
                : activeTab === "dashboard"
                ? "Dashboard Overview"
                : activeTab === "upload"
                ? "Upload Documents"
                : activeTab === "documents"
                ? "All Documents"
                : activeTab === "review-queue"
                ? "Review Queue"
                : "User Profile"}
            </h1>
            <p className="text-xs text-slate-500 truncate">
              {selectedDoc
                ? "Document extraction review and validation"
                : activeTab === "dashboard"
                ? "Overview of document processing analytics"
                : activeTab === "upload"
                ? "Upload PDFs or images for automated OCR & metadata extraction"
                : activeTab === "documents"
                ? "Browse, filter, and manage all processed documents"
                : activeTab === "review-queue"
                ? "Documents routed for human verification"
                : "Account details, session status, and personal activity"}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 w-64">
              <span className="text-slate-400 text-xs mr-2">🔍</span>
              <input
                type="text"
                value={docSearch}
                onChange={(e) => {
                  setDocSearch(e.target.value);
                  if (activeTab !== "documents" && activeTab !== "review-queue") {
                    navigateTab("documents");
                  }
                }}
                placeholder="Search documents, files..."
                className="w-full bg-transparent text-xs text-slate-700 placeholder-slate-400 focus:outline-none"
              />
            </div>
            {apiMode === "demo" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                Demo Mode
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                API Connected
              </span>
            )}
            <button
              type="button"
              onClick={() => navigateTab("upload")}
              className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
            >
              + Upload File
            </button>
          </div>
        </header>

        {/* Content Tabs */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Stat grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {[
                  { label: "Total Files Processed", val: metrics.total_runs, sub: `${documents.length} in workspace`, icon: "📄", iconBg: "bg-blue-50 text-[#2563EB]", valColor: "text-slate-900" },
                  { label: "Accuracy Success Rate", val: metrics.total_runs > 0 ? `${Math.round((metrics.completed_runs / metrics.total_runs) * 100)}%` : "0%", sub: `${metrics.completed_runs} auto-verified`, icon: "🛡️", iconBg: "bg-emerald-50 text-emerald-600", valColor: "text-emerald-600" },
                  { label: "Requires Review", val: metrics.review_needed_runs, sub: metrics.review_needed_runs === 0 ? "No pending items" : "Pending human audit", icon: "⚖️", iconBg: "bg-amber-50 text-amber-600", valColor: "text-slate-900" },
                  { label: "Total LLM Token Cost", val: `$${metrics.total_cost.toFixed(4)}`, sub: metrics.total_runs > 0 ? `Avg $${(metrics.total_cost / metrics.total_runs).toFixed(4)} / doc` : "No runs yet", icon: "🪙", iconBg: "bg-amber-50 text-amber-600", valColor: "text-slate-900" }
                ].map((stat, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 p-5 rounded-2xl flex items-start justify-between shadow-2xs">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
                      <p className={`text-3xl font-extrabold tracking-tight ${stat.valColor}`}>{stat.val}</p>
                      <p className="text-[11px] font-medium text-slate-400">{stat.sub}</p>
                    </div>
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-lg ${stat.iconBg}`}>
                      {stat.icon}
                    </div>
                  </div>
                ))}
              </div>

              {/* Performance Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Agent Latency Breakdown (ms)</h3>
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      Total: 2,040 ms
                    </span>
                  </div>
                  <div className="space-y-3.5 pt-1">
                    {[
                      { name: "OCR Node (pytesseract)", ms: 450 },
                      { name: "Classification Node (LLM)", ms: 320 },
                      { name: "Extraction Node (LLM)", ms: 850 },
                      { name: "Validation Node (program checks)", ms: 40 },
                      { name: "Confidence Scorer (LLM)", ms: 380 }
                    ].map((step, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-700">{step.name}</span>
                          <span className="text-slate-500">{step.ms} ms</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#2563EB] rounded-full transition-all" style={{ width: `${(step.ms / 900) * 100}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4 flex flex-col justify-between shadow-2xs">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Routing Outcomes</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Distribution of {metrics.total_runs} processed files</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-around gap-6 py-2 flex-1">
                    <div className="relative h-36 w-36 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path className="text-slate-100" strokeWidth="3.2" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path className="text-[#2563EB]" strokeDasharray={`${metrics.total_runs > 0 ? (metrics.completed_runs / metrics.total_runs) * 100 : 0}, 100`} strokeWidth="3.4" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      </svg>
                      <div className="absolute text-center">
                        <p className="text-2xl font-extrabold text-slate-900">{metrics.total_runs > 0 ? `${Math.round((metrics.completed_runs / metrics.total_runs) * 100)}%` : "0%"}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Auto-Passed</p>
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#2563EB]"></span>
                        <div>
                          <p className="font-semibold text-slate-700">Auto-Completed (Score ≥ 0.8)</p>
                          <p className="text-slate-400">{metrics.completed_runs} docs</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-amber-400"></span>
                        <div>
                          <p className="font-semibold text-slate-700">Review Queue (Score &lt; 0.8)</p>
                          <p className="text-slate-400">{metrics.review_needed_runs} docs</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-red-500"></span>
                        <div>
                          <p className="font-semibold text-slate-700">Failed processing</p>
                          <p className="text-slate-400">{documents.filter(d => d.status === "failed").length} docs</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Extractions */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Recent Extractions</h3>
                    <p className="text-xs text-slate-500">Latest document extractions and pipeline status</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTab("documents")}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-6">Document Name</th>
                        <th className="py-3 px-6">Classification</th>
                        <th className="py-3 px-6">Processed At</th>
                        <th className="py-3 px-6">Confidence</th>
                        <th className="py-3 px-6">Status</th>
                        <th className="py-3 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {documents.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-400">
                            No documents processed yet. Upload a PDF or image to begin.
                          </td>
                        </tr>
                      ) : (
                        documents.slice(0, 5).map((doc) => (
                          <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-6 font-semibold text-slate-800">{doc.name}</td>
                            <td className="py-3.5 px-6">
                              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-600">
                                {doc.document_type?.name || doc.doc_type_name || "Unclassified"}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-slate-500">{formatDate(doc.created_at)}</td>
                            <td className="py-3.5 px-6 font-bold">
                              {doc.confidence_score !== null ? (
                                <span className={doc.confidence_score >= 0.8 ? "text-emerald-600" : "text-amber-600"}>
                                  {Math.round(doc.confidence_score * 100)}%
                                </span>
                              ) : "—"}
                            </td>
                            <td className="py-3.5 px-6">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold ${
                                doc.status === "completed" ? "bg-emerald-50 text-emerald-700" :
                                doc.status === "review_needed" ? "bg-amber-50 text-amber-700" :
                                doc.status === "processing" ? "bg-blue-50 text-[#2563EB]" : "bg-red-50 text-red-700"
                              }`}>
                                {doc.status.replace("_", " ")}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-right">
                              <button
                                onClick={() => {
                                  window.history.pushState({ tab: "documents", docId: doc.id }, "", "#documents");
                                  setSelectedDoc(doc);
                                  setEditingData(doc.extracted_data || {});
                                  setReviewComment("");
                                }}
                                className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                              >
                                View Metadata
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: UPLOAD DOCUMENTS */}
          {activeTab === "upload" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-6">
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-4 ${
                    dragActive
                      ? "border-[#2563EB] bg-blue-50/70 scale-[0.99]"
                      : "border-[#2563EB]/30 bg-[#F8FBFF] hover:border-[#2563EB]/60 hover:bg-blue-50/40"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="application/pdf,image/png,image/jpeg,image/tiff"
                  />
                  <div className="h-14 w-14 rounded-full bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center text-2xl">
                    ☁️
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-bold text-slate-800">Drag and drop files here, or click to browse</p>
                    <p className="text-xs text-slate-500">Supports PDF, PNG, JPEG, TIFF up to 10MB</p>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-xs">
                    Browse Files
                  </span>
                </div>

                {/* Processing Queue */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Processing Queue</h3>
                    <span className="text-xs text-slate-400">
                      {uploadProgress ? "Uploading..." : `${documents.slice(0, 3).length} recent`}
                    </span>
                  </div>

                  {uploadProgress && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-2">
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-800 truncate max-w-xs">{uploadProgress.filename}</span>
                        <span className="text-[#2563EB]">{uploadProgress.percent}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-[#2563EB] transition-all duration-300" style={{ width: `${uploadProgress.percent}%` }}></div>
                      </div>
                    </div>
                  )}

                  {documents.slice(0, 3).map((doc) => (
                    <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate max-w-xs">{doc.name}</p>
                        <p className="text-[11px] text-slate-400">{Math.round(doc.file_size / 1024)} KB · {doc.document_type?.name || doc.doc_type_name || "Unclassified"}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          doc.status === "completed" ? "bg-emerald-50 text-emerald-700" :
                          doc.status === "processing" ? "bg-blue-50 text-[#2563EB]" :
                          doc.status === "review_needed" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"
                        }`}>
                          {doc.status.replace("_", " ")}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDoc(doc);
                            setEditingData(doc.extracted_data || {});
                            setReviewComment("");
                          }}
                          className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 5-Step Extraction Pipeline Stepper */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Extraction Pipeline</h3>
                    <p className="text-xs text-slate-400">Real-time document processing stages</p>
                  </div>
                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    5 Steps
                  </span>
                </div>

                <div className="space-y-4">
                  {[
                    { step: "1. OCR Node", desc: "pypdf & Tesseract text extraction" },
                    { step: "2. Classification", desc: "Schema routing (Invoice / Resume / PO)" },
                    { step: "3. Metadata Extraction", desc: "Structured fields + pgvector chunks" },
                    { step: "4. Validation Checks", desc: "Required fields & quote verification" },
                    { step: "5. Confidence Scoring", desc: "Auto-complete or human review route" },
                  ].map((item, idx) => {
                    const isUploading = Boolean(uploadProgress);
                    const isProcessing = documents.some(d => d.status === "processing");
                    const done = !isUploading && !isProcessing && documents.length > 0;
                    const active = (isUploading || isProcessing) && idx <= 2;
                    return (
                      <div key={item.step} className="flex items-start gap-3">
                        <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          done ? "bg-emerald-50 text-emerald-600 border border-emerald-200" :
                          active ? "bg-blue-50 text-[#2563EB] border border-blue-200 animate-pulse" :
                          "bg-slate-100 text-slate-400 border border-slate-200"
                        }`}>
                          {done ? "✓" : idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{item.step}</p>
                          <p className="text-[11px] text-slate-500">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] text-slate-500 leading-relaxed">
                  <strong className="text-slate-700">Pipeline Active:</strong> Documents are automatically chunked, embedded, extracted, and validated upon upload.
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ALL DOCUMENTS & TAB 4: REVIEW QUEUE */}
          {(activeTab === "documents" || activeTab === "review-queue") && !selectedDoc && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-white">
                <div className="flex flex-wrap items-center gap-2">
                  {["all", ...Array.from(new Set(documents.map(d => d.document_type?.name || d.doc_type_name || "Unclassified")))].map((typeName) => {
                    const count = typeName === "all"
                      ? documents.length
                      : documents.filter(d => (d.document_type?.name || d.doc_type_name || "Unclassified") === typeName).length;
                    const active = docTypeFilter === typeName;
                    return (
                      <button
                        key={typeName}
                        type="button"
                        onClick={() => setDocTypeFilter(typeName)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#2563EB] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {typeName === "all" ? "All" : typeName} ({count})
                      </button>
                    );
                  })}

                  <select
                    value={docStatusFilter}
                    onChange={(e) => setDocStatusFilter(e.target.value)}
                    aria-label="Filter by status"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    <option value="all">Status: All</option>
                    <option value="completed">Completed</option>
                    <option value="review_needed">Review Needed</option>
                    <option value="processing">Processing</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    value={docSearch}
                    onChange={(e) => setDocSearch(e.target.value)}
                    placeholder="Filter by filename..."
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={exportDocumentsCsv}
                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    ⬇ Export CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-6">Document Name</th>
                      <th className="py-3.5 px-6">Classification</th>
                      <th className="py-3.5 px-6">Uploaded At</th>
                      <th className="py-3.5 px-6">Confidence Score</th>
                      <th className="py-3.5 px-6">Processing Status</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {getFilteredDocs().length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                          No documents found matching your filters.
                        </td>
                      </tr>
                    ) : (
                      getFilteredDocs().map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50/70 transition-all">
                          <td className="py-4 px-6 font-semibold text-slate-800">
                            <span className="inline-flex items-center gap-2.5">
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                                {doc.mime_type.includes("pdf") ? "PDF" : "IMG"}
                              </span>
                              <span>{doc.name}</span>
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
                              {doc.document_type?.name || doc.doc_type_name || "Unclassified"}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-500">{formatDate(doc.created_at)}</td>
                          <td className="py-4 px-6">
                            {doc.confidence_score !== null ? (
                              <div className="flex items-center gap-2.5">
                                <span className={`text-xs font-bold ${doc.confidence_score >= 0.80 ? "text-emerald-600" : "text-amber-600"}`}>
                                  {Math.round(doc.confidence_score * 100)}%
                                </span>
                                <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${doc.confidence_score >= 0.80 ? "bg-emerald-500" : "bg-amber-500"}`}
                                    style={{ width: `${Math.round(doc.confidence_score * 100)}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                              doc.status === "completed" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                              doc.status === "review_needed" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                              doc.status === "processing" ? "bg-blue-50 text-[#2563EB] border border-blue-100" :
                              doc.status === "failed" ? "bg-red-50 text-red-700 border border-red-100" : "bg-slate-50 text-slate-600 border border-slate-100"
                            }`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${
                                doc.status === "completed" ? "bg-emerald-500" :
                                doc.status === "review_needed" ? "bg-amber-500" :
                                doc.status === "processing" ? "bg-[#2563EB] animate-pulse" : "bg-red-500"
                              }`}></span>
                              {doc.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex justify-end gap-2">
                              {doc.status === "review_needed" ? (
                                <button
                                  onClick={() => {
                                    window.history.pushState({ tab: activeTab, docId: doc.id }, "", `#${activeTab}`);
                                    setSelectedDoc(doc);
                                    setEditingData(doc.extracted_data || {});
                                    setReviewComment("");
                                  }}
                                  className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white font-semibold text-xs cursor-pointer hover:bg-[#1D4ED8] active:scale-95 transition-all"
                                >
                                  Audit Extract
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    window.history.pushState({ tab: activeTab, docId: doc.id }, "", `#${activeTab}`);
                                    setSelectedDoc(doc);
                                    setEditingData(doc.extracted_data || {});
                                    setReviewComment("");
                                  }}
                                  className="px-3 py-1.5 rounded-lg text-[#2563EB] hover:bg-blue-50 font-semibold text-xs cursor-pointer transition-all"
                                >
                                  View Metadata
                                </button>
                              )}
                              {apiMode === "api" && (
                                <button
                                  onClick={() => handleReprocessDocument(doc.id)}
                                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer transition-all active:scale-95"
                                  title="Re-read / Re-run extraction"
                                >
                                  Re-read
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteDocument(doc.id)}
                                className="px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 font-semibold text-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                                title="Delete Document"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: USER PROFILE */}
          {activeTab === "profile" && !selectedDoc && (
            <div className="w-full space-y-6">
              {/* Profile Hero Card with Avatar Upload */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-2xs flex flex-wrap items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="relative">
                    {profileAvatar ? (
                      <Image
                        src={profileAvatar}
                        alt={profileName || userEmail}
                        width={80}
                        height={80}
                        unoptimized
                        className="h-20 w-20 rounded-2xl object-cover border border-slate-200 shadow-sm"
                      />
                    ) : (
                      <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center text-2xl font-extrabold shadow-sm">
                        {(profileName || userEmail).substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          const dataUrl = typeof reader.result === "string" ? reader.result : null;
                          if (dataUrl) {
                            setProfileAvatar(dataUrl);
                            localStorage.setItem(
                              `docgrounded_profile_${userEmail}`,
                              JSON.stringify({
                                name: profileName,
                                title: profileTitle,
                                org: profileOrg,
                                avatar: dataUrl,
                              })
                            );
                            setProfileSavedMsg("Profile photo updated.");
                            setTimeout(() => setProfileSavedMsg(""), 2500);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{profileName || userEmail}</h2>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {profileTitle} · {profileOrg}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB] uppercase">
                        Role: {userRole}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                        apiMode === "api"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : "bg-amber-50 border-amber-200 text-amber-700"
                      }`}>
                        {apiMode === "api" ? "Live PostgreSQL Session" : "Demo Sandbox Session"}
                      </span>
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        className="rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-0.5 text-[11px] font-semibold text-slate-700 cursor-pointer"
                      >
                        Upload Photo
                      </button>
                      {profileAvatar && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileAvatar(null);
                            localStorage.setItem(
                              `docgrounded_profile_${userEmail}`,
                              JSON.stringify({
                                name: profileName,
                                title: profileTitle,
                                org: profileOrg,
                                avatar: null,
                              })
                            );
                          }}
                          className="rounded-full border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-0.5 text-[11px] font-semibold text-red-600 cursor-pointer"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 px-5 py-2.5 text-xs font-bold text-red-700 cursor-pointer transition-colors"
                >
                  Sign Out
                </button>
              </div>

              {/* Personal Document Analytics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Your Documents", val: documents.length },
                  { label: "Completed", val: documents.filter(d => d.status === "completed").length },
                  { label: "Review Needed", val: documents.filter(d => d.status === "review_needed").length },
                  {
                    label: "Avg. Confidence",
                    val: documents.filter(d => d.confidence_score !== null).length > 0
                      ? `${Math.round(
                          (documents.reduce((acc, d) => acc + (d.confidence_score ?? 0), 0) /
                            documents.filter(d => d.confidence_score !== null).length) *
                            100
                        )}%`
                      : "—",
                  },
                ].map((item) => (
                  <div key={item.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                    <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                    <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{item.val}</p>
                  </div>
                ))}
              </div>

              {/* Two-column: Edit Profile Details + Search Personal Documents */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Profile Details</h3>
                    {profileSavedMsg && (
                      <span className="text-[11px] font-semibold text-emerald-600">{profileSavedMsg}</span>
                    )}
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Display Name</label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="e.g. Leelanjan S"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Role / Title</label>
                      <input
                        type="text"
                        value={profileTitle}
                        onChange={(e) => setProfileTitle(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Organization</label>
                      <input
                        type="text"
                        value={profileOrg}
                        onChange={(e) => setProfileOrg(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Account Email</label>
                      <input
                        type="text"
                        value={userEmail}
                        disabled
                        className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-slate-500 cursor-not-allowed"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.setItem(
                          `docgrounded_profile_${userEmail}`,
                          JSON.stringify({
                            name: profileName,
                            title: profileTitle,
                            org: profileOrg,
                            avatar: profileAvatar,
                          })
                        );
                        setProfileSavedMsg("Saved!");
                        setTimeout(() => setProfileSavedMsg(""), 2500);
                      }}
                      className="w-full rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] py-2.5 font-bold text-white cursor-pointer transition-colors"
                    >
                      Save Profile Details
                    </button>
                  </div>
                </div>

                {/* Search Your Documents & Activity */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Search Your Documents</h3>
                      <p className="text-xs text-slate-400">Filter your uploaded files by name, classification, or status</p>
                    </div>
                    <input
                      type="text"
                      value={profileSearch}
                      onChange={(e) => setProfileSearch(e.target.value)}
                      placeholder="Search your files..."
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {documents
                      .filter((d) => {
                        if (!profileSearch.trim()) return true;
                        const q = profileSearch.trim().toLowerCase();
                        return (
                          d.name.toLowerCase().includes(q) ||
                          (d.document_type?.name || d.doc_type_name || "").toLowerCase().includes(q) ||
                          d.status.toLowerCase().includes(q)
                        );
                      })
                      .slice(0, 8)
                      .map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{doc.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {doc.document_type?.name || doc.doc_type_name || "Unclassified"} · {formatDate(doc.created_at)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className={`rounded-full px-2 py-0.5 font-semibold ${
                              doc.status === "completed" ? "bg-emerald-50 text-emerald-700" :
                              doc.status === "review_needed" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"
                            }`}>
                              {doc.status.replace("_", " ")}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedDoc(doc);
                                setEditingData(doc.extracted_data || {});
                                setReviewComment("");
                              }}
                              className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                            >
                              Open
                            </button>
                          </div>
                        </div>
                      ))}
                    {documents.length === 0 && (
                      <p className="py-8 text-center text-xs text-slate-400">
                        No documents uploaded yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DOCUMENT DETAIL / REVIEW SPLIT VIEW */}
          {selectedDoc && (
            <div className="flex flex-col h-full space-y-6">
              {/* Top backbar */}
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedDoc(null)}
                    className="px-4 py-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-all cursor-pointer shadow-sm"
                  >
                    ← Return to Documents
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(selectedDoc.id)}
                    className="px-4 py-2 border border-red-200 bg-white rounded-xl hover:bg-red-50 text-red-600 text-sm font-semibold transition-all cursor-pointer shadow-sm active:scale-95 flex items-center gap-1.5"
                  >
                    <span>🗑️</span> Delete Document
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-400">Confidence Rating:</span>
                  <span className={`text-lg font-extrabold ${selectedDoc.confidence_score && selectedDoc.confidence_score >= 0.80 ? "text-emerald-600" : "text-amber-600"}`}>
                    {selectedDoc.confidence_score ? `${Math.round(selectedDoc.confidence_score * 100)}%` : "N/A"}
                  </span>
                </div>
              </div>

              {/* Split Screen Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 overflow-hidden">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col space-y-4 overflow-y-auto shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2 mb-1">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Extraction Insights</h3>
                    <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                      <button
                        onClick={() => setLeftPanelTab("document")}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                          leftPanelTab === "document"
                            ? "bg-white text-slate-800 shadow-sm"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        Original Doc
                      </button>
                      <button
                        onClick={() => setLeftPanelTab("ocr")}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                          leftPanelTab === "ocr"
                            ? "bg-white text-slate-800 shadow-sm"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        Raw OCR Text
                      </button>
                      <button
                        onClick={() => setLeftPanelTab("json")}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                          leftPanelTab === "json"
                            ? "bg-white text-slate-800 shadow-sm"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        JSON Payload
                      </button>
                    </div>
                  </div>
                  
                  {/* File Metadata info */}
                  <div className="flex gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                    <div>
                      <p className="font-bold text-slate-700">File Name</p>
                      <p className="mt-0.5 text-slate-800 truncate max-w-[140px]" title={selectedDoc.name}>{selectedDoc.name}</p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-700">Format</p>
                      <p className="mt-0.5 text-slate-800 uppercase">{selectedDoc.mime_type.split("/")[1]}</p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-700">File Size</p>
                      <p className="mt-0.5 text-slate-800">{Math.round(selectedDoc.file_size / 1024)} KB</p>
                    </div>
                  </div>

                  {leftPanelTab === "document" && (() => {
                    const activePreviewUrl = apiMode === "demo" ? selectedDoc.fileUrl : previewUrl;
                    return (
                    <div className="flex-1 border border-slate-200 rounded-xl p-4 bg-slate-50 flex items-center justify-center min-h-[350px] max-h-[400px] overflow-hidden">
                      {activePreviewUrl ? (
                        selectedDoc.mime_type.startsWith("image/") ? (
                          <Image
                            src={activePreviewUrl}
                            alt={selectedDoc.name}
                            width={600}
                            height={330}
                            unoptimized
                            className="max-w-full max-h-[330px] w-auto h-auto object-contain rounded-lg shadow-sm border border-slate-200"
                          />
                        ) : (
                          <iframe
                            src={activePreviewUrl}
                            title={selectedDoc.name}
                            className="w-full h-full min-h-[330px] border-0 rounded-lg"
                          />
                        )
                      ) : (
                        <div className="flex flex-col items-center justify-center p-8 text-center space-y-4 w-full h-full">
                          <div className="h-16 w-16 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl border border-slate-200 text-slate-400">
                            📄
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-700">{selectedDoc.name}</p>
                            <p className="text-xs text-slate-400">Preview not loaded (API storage link offline)</p>
                          </div>
                        </div>
                      )}
                    </div>
                    );
                  })()}

                  {leftPanelTab === "ocr" && (
                    /* OCR Text highlight box */
                    <div className="flex-1 border border-slate-200 rounded-xl p-4 bg-slate-50 font-mono text-xs overflow-y-auto max-h-[400px]">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200 mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">OCR Output Text</span>
                        <input
                          type="text"
                          placeholder="Search text..."
                          value={ocrTextFilter}
                          onChange={(e) => setOcrTextFilter(e.target.value)}
                          className="bg-white border border-slate-200 rounded px-2 py-0.5 text-[10px] text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-300"
                        />
                      </div>
                      <pre className="whitespace-pre-wrap leading-relaxed text-slate-700">
                        {ocrTextFilter 
                          ? (MOCK_OCR_TEMPLATES[selectedDoc.doc_type_name?.toLowerCase() as keyof typeof MOCK_OCR_TEMPLATES] || MOCK_OCR_TEMPLATES.invoice)
                              .split("\n")
                              .map((line, i) => {
                                if (line.toLowerCase().includes(ocrTextFilter.toLowerCase())) {
                                  return <mark key={i} className="bg-yellow-100 text-yellow-800 block">{line}</mark>;
                                }
                                return <span key={i} className="block">{line}</span>;
                              })
                          : (MOCK_OCR_TEMPLATES[selectedDoc.doc_type_name?.toLowerCase() as keyof typeof MOCK_OCR_TEMPLATES] || MOCK_OCR_TEMPLATES.invoice)
                        }
                      </pre>
                    </div>
                  )}

                  {leftPanelTab === "json" && (
                    /* JSON Payload box */
                    <div className="flex-1 border border-slate-200 rounded-xl p-4 bg-slate-50 font-mono text-xs overflow-y-auto max-h-[400px]">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200 mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Database JSON Payload</span>
                        <button
                          onClick={() => navigator.clipboard.writeText(JSON.stringify(selectedDoc.extracted_data || {}, null, 2))}
                          className="bg-white border border-slate-200 rounded px-2 py-0.5 text-[10px] text-slate-700 font-bold hover:bg-slate-100 cursor-pointer active:scale-95 transition-all"
                        >
                          Copy JSON
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap leading-relaxed text-slate-700 overflow-x-auto text-[11px]">
                        {JSON.stringify(selectedDoc.extracted_data || {}, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>

                {/* Right Side: Fields Form Editor */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col space-y-6 overflow-y-auto shadow-sm">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Extracted Metadata Fields</h3>
                    <p className="text-xs text-slate-500">Review and correct fields before saving validation to databases</p>
                  </div>

                  {selectedDoc.validation_errors && selectedDoc.validation_errors.length > 0 && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-1">
                      <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Validation Warnings</p>
                      <ul className="list-disc list-inside text-xs text-slate-700 space-y-0.5">
                        {selectedDoc.validation_errors.map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Schema fields form inputs */}
                  <div className="space-y-4">
                    {Object.keys(editingData).length === 0 ? (
                      <p className="text-sm text-slate-400 italic">No structured data found.</p>
                    ) : (
                      Object.entries(editingData).map(([key, val]) => {
                        const score = selectedDoc.field_confidences?.[key] ?? 1.0;
                        return (
                          <div key={key} className="space-y-1.5">
                            <div className="flex justify-between items-center">
                              <label htmlFor={key} className="text-xs font-bold text-slate-600 capitalize">
                                {key.replace(/_/g, " ")}
                              </label>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                score >= 0.85 ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-amber-50 text-amber-700 border border-amber-100"
                              }`}>
                                Conf: {Math.round(score * 100)}%
                              </span>
                            </div>
                            {FIELD_DESCRIPTIONS[key] && (
                              <p className="text-[11px] text-slate-500">{FIELD_DESCRIPTIONS[key]}</p>
                            )}
                            <input
                              id={key}
                              type={typeof val === "number" ? "number" : "text"}
                              value={val ?? ""}
                              onChange={(e) => handleEditField(key, e.target.type === "number" ? parseFloat(e.target.value) : e.target.value)}
                              className="block w-full min-h-[48px] px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                            />
                            {selectedDoc.field_citations?.[key] && selectedDoc.field_citations[key].length > 0 && (
                              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 space-y-1.5">
                                <p className="text-[10px] font-semibold text-slate-500">
                                  Supporting chunks ({selectedDoc.field_citations[key].length})
                                </p>
                                {selectedDoc.field_citations[key].map((cit, cIdx) => (
                                  <div key={cit.chunk_id || cIdx} className="text-[11px] text-slate-600 bg-white border border-slate-100 rounded p-2">
                                    <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                                      <span>Chunk #{(cit.chunk_index ?? cIdx) + 1}</span>
                                      {cit.score !== undefined && cit.score !== null && (
                                        <span>Score: {cit.score.toFixed(2)}</span>
                                      )}
                                    </div>
                                    <p className="line-clamp-3 whitespace-pre-wrap">{cit.text}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Review audit inputs */}
                  {selectedDoc.status === "review_needed" && (
                    <div className="space-y-4 border-t border-slate-100 pt-6 mt-6">
                      <div className="space-y-1.5">
                        <label htmlFor="comments" className="text-xs font-bold text-slate-600">
                          Auditing Notes / Comments
                        </label>
                        <textarea
                          id="comments"
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="State reasoning for edits or rejection notes here..."
                          className="block w-full px-3.5 py-2 min-h-[80px] bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                        />
                      </div>

                      {/* Action buttons */}
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          onClick={() => handleReviewSubmit("rejected")}
                          disabled={isSubmittingReview}
                          className="flex justify-center items-center min-h-[48px] rounded-xl bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 font-bold text-xs cursor-pointer active:scale-95 transition-all"
                        >
                          Reject Doc
                        </button>
                        <button
                          onClick={() => handleReviewSubmit("edited")}
                          disabled={isSubmittingReview}
                          className="flex justify-center items-center min-h-[48px] rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer active:scale-95 transition-all"
                        >
                          Save Changes
                        </button>
                        <button
                          onClick={() => handleReviewSubmit("accepted")}
                          disabled={isSubmittingReview}
                          className="flex justify-center items-center min-h-[48px] rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs cursor-pointer active:scale-95 transition-all"
                        >
                          Approve Doc
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
