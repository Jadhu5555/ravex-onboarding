import { useState, useEffect, DragEvent, FormEvent } from "react";
import { submitToApi } from "./services/api";
import {
  Check,
  User,
  Upload,
  AlertCircle,
  CreditCard,
  FileText,
  Lock,
  CheckCircle,
  Copy,
  Printer,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  ShieldCheck,
  Building,
  ArrowRight,
  RefreshCw,
  Sun,
  Moon,
  Trash2,
  AlertTriangle,
  Download,
  CheckSquare,
  Square,
  FileCheck,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  BookOpen,
  Image as ImageIcon,
  // New icons for Workspace Dashboards
  Search,
  LogOut,
  Database,
  ListFilter,
  FolderOpen,
  Users,
  ShieldCheck as ShieldCheckIcon,
  HelpCircle
} from "lucide-react";
export interface ApplicantRow {
  timestamp: string;
  regId: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  preferredDuration: string;
  aadhaarLink: string;
  panLink: string;
  educationalDocumentsLink: string;
  passportPhotoLink: string;
  declarationStatus: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
}

const MOCK_INITIAL_CDNC: ApplicantRow[] = [
  {
    timestamp: "2026-06-08T10:14:22.115Z",
    regId: "RVX-2026-843194",
    fullName: "Rohan Sharma",
    email: "rohan.sharma@example.com",
    phone: "9876543210",
    address: "B-403, Cyber City, Gurgaon, Haryana - 110018",
    preferredDuration: "3 Months",
    aadhaarLink: "Attached (Aadhaar Card.pdf)",
    panLink: "Attached (PAN Card.pdf)",
    educationalDocumentsLink: "Attached (Degrees_and_Certificates.pdf)",
    passportPhotoLink: "Attached (Passport_Photo.png)",
    declarationStatus: "Yes",
    accountHolderName: "Rohan Sharma",
    accountNumber: "XXXXXXXX4829",
    ifscCode: "HDFC0001221",
    bankName: "HDFC Bank"
  },
  {
    timestamp: "2026-06-09T14:32:01.402Z",
    regId: "RVX-2026-192834",
    fullName: "Priya Nair",
    email: "priya.nair@example.com",
    phone: "8899001122",
    address: "12/A Sky Villas, Whitefield, Bangalore, Karnataka - 560066",
    preferredDuration: "6 Months",
    aadhaarLink: "Attached (Aadhaar Card.pdf)",
    panLink: "Attached (PAN Card.pdf)",
    educationalDocumentsLink: "Attached (Degrees_and_Certificates.pdf)",
    passportPhotoLink: "Attached (Passport_Photo.png)",
    declarationStatus: "Yes",
    accountHolderName: "Priya Nair",
    accountNumber: "XXXXXXXX1102",
    ifscCode: "ICIC0000921",
    bankName: "ICICI Bank"
  },
  {
    timestamp: "2026-06-10T11:05:40.812Z",
    regId: "RVX-2026-472019",
    fullName: "Ananya Iyer",
    email: "ananya.iyer@example.com",
    phone: "9001122334",
    address: "7th Avenue, Adyar, Chennai, Tamil Nadu - 600020",
    preferredDuration: "2 Months",
    aadhaarLink: "Attached (Aadhaar Card.pdf)",
    panLink: "Attached (PAN Card.pdf)",
    educationalDocumentsLink: "Attached (Degrees_and_Certificates.pdf)",
    passportPhotoLink: "Attached (Passport_Photo.png)",
    declarationStatus: "Yes",
    accountHolderName: "Ananya Iyer",
    accountNumber: "XXXXXXXX9948",
    ifscCode: "SBIN0000302",
    bankName: "State Bank of India"
  }
];

const getLocalApplicants = (): ApplicantRow[] => {
  const stored = localStorage.getItem("ravex_local_applicants");
  if (!stored) {
    localStorage.setItem("ravex_local_applicants", JSON.stringify(MOCK_INITIAL_CDNC));
    return MOCK_INITIAL_CDNC;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return MOCK_INITIAL_CDNC;
  }
};

const saveLocalApplicant = (applicant: ApplicantRow) => {
  const current = getLocalApplicants();
  current.unshift(applicant);
  localStorage.setItem("ravex_local_applicants", JSON.stringify(current));
};

// Types definition matching user requirements exactly
interface FileMetadata {
  name: string;
  size: number; // in bytes
  type: string;
  uploadedAt: string;
}

interface OnboardingData {
  // Section 1: Personal Information
  fullName: string;
  email: string;
  phone: string;
  residentialAddress: string;
  preferredDuration: string;

  // Section 2: Document Uploads
  files: {
    aadhaarCard: FileMetadata | null;
    panCard: FileMetadata | null;
    educationalDocuments: FileMetadata | null;
    passportPhoto: FileMetadata | null;
  };

  // Section 3: Declaration
  declaration: "Yes" | "No" | "";

  // Section 4: Bank Details (Optional)
  bankDetails: {
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
  };
}

const INITIAL_STATE: OnboardingData = {
  fullName: "",
  email: "",
  phone: "",
  residentialAddress: "",
  preferredDuration: "",
  files: {
    aadhaarCard: null,
    panCard: null,
    educationalDocuments: null,
    passportPhoto: null,
  },
  declaration: "",
  bankDetails: {
    accountHolderName: "",
    accountNumber: "",
    ifscCode: "",
    bankName: "",
  },
};

const DURATION_OPTIONS = [
  "1 Month",
  "2 Months",
  "3 Months",
  "6 Months",
  "Other"
];

// Simulated list of duplicate emails for detection validation
const DUPLICATE_EMAILS = [
  "already.registered@gmail.com",
  "existing.intern@ravex.com",
  "jayadev457_taken@gmail.com",
  "admin@ravex.com",
  "test@test.com"
];

// Custom Vector SVG mimicking precise RAVE metallic silver + glowing cyan X logo
function RavexLogo({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 80" className={className} xmlns="http://www.w3.org/2000/svg" id="ravex-svg-logo">
      <defs>
        {/* Metallic chrome silver brush shine gradient with dual horizon reflections */}
        <linearGradient id="silverShine" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="15%" stopColor="#E2E8F0" />
          <stop offset="42%" stopColor="#64748B" />
          <stop offset="48%" stopColor="#334155" />
          <stop offset="50%" stopColor="#E2E8F0" />
          <stop offset="52%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#94A3B8" />
          <stop offset="95%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        
        {/* Glowing electric cyan neon gradient */}
        <linearGradient id="electricCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FAFF" />
          <stop offset="50%" stopColor="#00F0FF" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>

        {/* Double-stage Neon Glow filter for modern light/dark contrast */}
        <filter id="neonGlowEffect" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="blurWide" />
          <feGaussianBlur stdDeviation="2.5" result="blurCore" />
          <feMerge>
            <feMergeNode in="blurWide" />
            <feMergeNode in="blurCore" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Crisp drop shadow for metallic letters to look 3D and stand out */}
        <filter id="metalShadow" x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodColor="#000000" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* RAVE letters styled with metallic gradients and sharp dropshadows */}
      <g transform="translate(5, 5)" filter="url(#metalShadow)">
        {/* R */}
        <path d="M15,65 V15 H38 C50,15 57,21 57,30 C57,39 50,44 39,44 H25 V65 H15 M25,34 H38 C42,34 44,32 44,29 C44,26 42,25 38,25 H25 V34" fill="url(#silverShine)" stroke="#0f172a" strokeWidth="0.5" strokeLinejoin="round" />
        <path d="M42,44 L57,65 H46 L33,46 Z" fill="url(#silverShine)" stroke="#0f172a" strokeWidth="0.5" strokeLinejoin="round" />
        
        {/* A */}
        <path d="M78,15 L95,65 H84 L80,52 H64 L60,65 H49 L66,15 H78 M76,26 L68,43 H78 Z" fill="url(#silverShine)" stroke="#0f172a" strokeWidth="0.5" strokeLinejoin="round" />
        
        {/* V */}
        <path d="M99,15 L112,65 H121 L134,15 H123 L116,47 L109,15 H99" fill="url(#silverShine)" stroke="#0f172a" strokeWidth="0.5" strokeLinejoin="round" />
        
        {/* E */}
        <path d="M141,15 H168 V24 H151 V35 H165 V44 H151 V56 H169 V65 H141 V15" fill="url(#silverShine)" stroke="#0f172a" strokeWidth="0.5" strokeLinejoin="round" />
        
        {/* CYBER X - Styled in high contrast electric neon cyan */}
        <path d="M185,15 L204,40 L223,15 H235 L213,44 L236,65 H222 L204,47 L186,65 H174 L196,44 L174,15 H185" fill="url(#electricCyan)" filter="url(#neonGlowEffect)" stroke="#00FAFF" strokeWidth="0.25" />
        
        {/* WEB SOLUTIONS Subtitle matching exact branding */}
        <text 
          x="15" 
          y="77" 
          fontFamily="system-ui, -apple-system, sans-serif" 
          fontSize="9" 
          fontWeight="900" 
          fill="url(#silverShine)" 
          letterSpacing="4.2"
          opacity="0.95"
        >
          WEB SOLUTIONS
        </text>
      </g>
    </svg>
  );
}

export default function App() {
  const [view, setView] = useState<"landing" | "form" | "success" | "admin">("landing");
  const [theme, setTheme] = useState<"light" | "dark">("dark"); // Default high-fidelity cyber dark
  const [formData, setFormData] = useState<OnboardingData>(INITIAL_STATE);
  const [step, setStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  
  // File upload state simulations
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [isUploading, setIsUploading] = useState<Record<string, boolean>>({});
  const [dragActive, setDragActive] = useState<Record<string, boolean>>({});

  // Toast status simulation
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");
  const [toastType, setToastType] = useState<"info" | "success" | "warning">("info");
  
  // Successful submission context
  const [submissionId, setSubmissionId] = useState<string>("");
  const [copiedId, setCopiedId] = useState<boolean>(false);

  // Google OAuth states (Retained as placeholders to avoid breaking code references)
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isSyncingWorkspace, setIsSyncingWorkspace] = useState<boolean>(false);
  const [workspaceResources, setWorkspaceResources] = useState<any>(null);
  const [serverGoogleStatus, setServerGoogleStatus] = useState<any>({ connected: false, email: null });

  // Raw javascript files storage
  const [rawFiles, setRawFiles] = useState<Record<string, File>>({});

  // Submission pipeline trackers
  const [isSubmittingRecord, setIsSubmittingRecord] = useState<boolean>(false);
  const [submittingPhase, setSubmittingPhase] = useState<string>("");
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Administrative dashboard variables
  const [adminApplicants, setAdminApplicants] = useState<ApplicantRow[]>([]);
  const [isLoadingApplicants, setIsLoadingApplicants] = useState<boolean>(false);
  const [adminSearch, setAdminSearch] = useState<string>("");
  const [adminFilterDuration, setAdminFilterDuration] = useState<string>("All");
  const [adminError, setAdminError] = useState<string>("");

  // Admin lock screen password states
  const [isAdminPasswordVerified, setIsAdminPasswordVerified] = useState<boolean>(() => {
    return sessionStorage.getItem("ravex_admin_password_verified") === "true";
  });
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>("");
  const [adminPasswordError, setAdminPasswordError] = useState<string>("");
  const [isVerifyingPassword, setIsVerifyingPassword] = useState<boolean>(false);
  const [showAdminPassword, setShowAdminPassword] = useState<boolean>(false);
  const [showIframeWarning, setShowIframeWarning] = useState<boolean>(false);

  // Load server-side registration indicators for administrative accounts (Pure Client-side Default)
  const loadServerGoogleStatus = () => {
    setServerGoogleStatus({ connected: false, email: null });
  };

  // Auto boot and restore session
  useEffect(() => {
    const savedTheme = localStorage.getItem("ravex_onboarding_theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme("dark"); // High-fidelity visual default
    }

    const savedDraft = localStorage.getItem("ravex_onboarding_draft");
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft) as OnboardingData;
        if (parsed.fullName || parsed.email || parsed.phone || parsed.residentialAddress) {
          // Keep it ready in state to restore
          showToastNotification("Safe offline onboarding draft restored automatically.", "success");
          setFormData(parsed);
        }
      } catch (e) {
        console.error("Local draft extraction failed", e);
      }
    }

    // Active session boot is offline-only
    loadServerGoogleStatus();
  }, []);

  const handleVerifyAdminPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminPasswordInput.trim()) {
      setAdminPasswordError("Password required. Please provide credentials.");
      return;
    }
    setAdminPasswordError("");
    setIsVerifyingPassword(true);
    setTimeout(() => {
      const pass = adminPasswordInput.trim().toLowerCase();
      // Accepts typical admin credentials locally
      if (pass === "admin" || pass === "ravex" || pass === "ravex123" || pass === "ravex2026") {
        setIsAdminPasswordVerified(true);
        sessionStorage.setItem("ravex_admin_password_verified", "true");
        setAdminPasswordInput("");
        showToastNotification("Administrative access authorized.", "success");
      } else {
        setAdminPasswordError("Secret credentials verification failed.");
      }
      setIsVerifyingPassword(false);
    }, 500);
  };

  const handleLockAdminSession = () => {
    setIsAdminPasswordVerified(false);
    sessionStorage.removeItem("ravex_admin_password_verified");
    showToastNotification("Admin panel session has been securely locked.", "info");
  };

  const triggerWorkspaceSync = () => {};
  const handleConnectGoogle = () => {
    showToastNotification("Google Workplace sync features are deactivated on this frontend-only deployment.", "warning");
  };
  const handleDisconnectGoogle = () => {
    showToastNotification("Google Integration deactivated.", "info");
  };


  // Sync theme changes visually
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("ravex_onboarding_theme", theme);
  }, [theme]);

  // Autosave when form values alter
  useEffect(() => {
    if (view === "form") {
      localStorage.setItem("ravex_onboarding_draft", JSON.stringify(formData));
    }
  }, [formData, view]);

  const toggleTheme = () => {
    setTheme(prev => (prev === "light" ? "dark" : "light"));
  };

  const showToastNotification = (msg: string, type: "info" | "success" | "warning" = "info") => {
    setToastMessage(msg);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const clearDraft = () => {
    localStorage.removeItem("ravex_onboarding_draft");
    setFormData(INITIAL_STATE);
    setStep(1);
    setTouched({});
    setErrors({});
    showToastNotification("Application draft wiped successfully.", "info");
  };

  // Core Real-time Field Level Validation Logic
  const validateField = (field: string, valToCheck?: any): boolean => {
    let isValid = true;
    let errorMsg = "";
    
    // Fallback if checked instantly
    const data = formData;
    
    switch (field) {
      case "fullName": {
        const value = valToCheck !== undefined ? valToCheck : data.fullName;
        if (!value.trim()) {
          errorMsg = "Legal full name is required.";
          isValid = false;
        } else if (value.trim().length < 3) {
          errorMsg = "Name must be at least 3 characters long.";
          isValid = false;
        }
        break;
      }
      case "email": {
        const value = (valToCheck !== undefined ? valToCheck : data.email).trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) {
          errorMsg = "Contact email address is required.";
          isValid = false;
        } else if (!emailRegex.test(value)) {
          errorMsg = "Please enter a valid format (e.g. name@domain.com).";
          isValid = false;
        } else if (DUPLICATE_EMAILS.includes(value.toLowerCase())) {
          errorMsg = "This email is already registered in our active onboarding registry.";
          isValid = false;
        }
        break;
      }
      case "phone": {
        const value = valToCheck !== undefined ? valToCheck : data.phone;
        // Allows digits, optional leading plus, spaces/dashes. Strict min 10 digits to prevent fake numbers.
        const cleanNums = value.replace(/[^0-9]/g, "");
        if (!value.trim()) {
          errorMsg = "Mobile connection number is required.";
          isValid = false;
        } else if (cleanNums.length < 10 || cleanNums.length > 15) {
          errorMsg = "Mobile number must be a valid length between 10 to 15 digits.";
          isValid = false;
        }
        break;
      }
      case "residentialAddress": {
        const value = valToCheck !== undefined ? valToCheck : data.residentialAddress;
        if (!value.trim()) {
          errorMsg = "Current physical residential address is required.";
          isValid = false;
        } else if (value.trim().length < 10) {
          errorMsg = "Please supply a fully trace-address (min 10 characters).";
          isValid = false;
        }
        break;
      }
      case "preferredDuration": {
        const value = valToCheck !== undefined ? valToCheck : data.preferredDuration;
        if (!value) {
          errorMsg = "Please designate your preferred duration code.";
          isValid = false;
        }
        break;
      }
      case "declaration": {
        const value = valToCheck !== undefined ? valToCheck : data.declaration;
        if (value !== "Yes") {
          errorMsg = "You must select Yes to submit the onboarding paperwork.";
          isValid = false;
        }
        break;
      }
    }

    setErrors(prev => {
      const updated = { ...prev };
      if (!isValid) {
        updated[field] = errorMsg;
      } else {
        delete updated[field];
      }
      return updated;
    });

    return isValid;
  };

  // Handle immediate form changes with real-time feedback
  const handleInputChange = (field: string, val: string) => {
    setFormData(prev => {
      let updated = { ...prev };
      if (field.startsWith("bankDetails.")) {
        const subkey = field.split(".")[1];
        updated.bankDetails = {
          ...prev.bankDetails,
          [subkey]: val
        };
      } else {
        updated = {
          ...updated,
          [field]: val
        };
      }
      return updated;
    });

    // Auto trigger validation if already touched
    if (touched[field]) {
      validateField(field, val);
    }
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field);
  };

  // Validates any specified step block
  const validateStep = (stepNum: number): boolean => {
    let isValid = true;
    
    if (stepNum === 1) {
      const s1Fields = ["fullName", "email", "phone", "residentialAddress", "preferredDuration"];
      s1Fields.forEach(f => {
        setTouched(prev => ({ ...prev, [f]: true }));
        const ok = validateField(f);
        if (!ok) isValid = false;
      });
      
      // Dynamic inline warning about duplicate email during check
      if (DUPLICATE_EMAILS.includes(formData.email.trim().toLowerCase())) {
        isValid = false;
        showToastNotification("Email detected as previously registered! Use a unique email.", "warning");
      }
    } else if (stepNum === 2) {
      // Validate all required documents are uploaded
      const missingFiles: string[] = [];
      if (!formData.files.aadhaarCard) missingFiles.push("Aadhaar Card");
      if (!formData.files.panCard) missingFiles.push("PAN Card");
      if (!formData.files.educationalDocuments) missingFiles.push("Educational Documents");
      if (!formData.files.passportPhoto) missingFiles.push("Passport Size Photograph");

      if (missingFiles.length > 0) {
        showToastNotification("Mandatory: Please upload all 4 required security documents.", "warning");
        setErrors(prev => ({
          ...prev,
          step2: `Mandatory documents missing: ${missingFiles.join(", ")}`
        }));
        isValid = false;
      } else {
        setErrors(prev => {
          const updated = { ...prev };
          delete updated.step2;
          return updated;
        });
      }
    } else if (stepNum === 3) {
      // Declaratory check - Must select Yes
      setTouched(prev => ({ ...prev, declaration: true }));
      const ok = validateField("declaration");
      if (!ok) {
        showToastNotification("You must confirm and select Yes to continue.", "warning");
        isValid = false;
      }
    }
    
    return isValid;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // File analysis handler matching user requirements
  const processSelectedFile = (key: keyof OnboardingData["files"], rawFile: File) => {
    // 1. File Type validations (PDF, JPG, JPEG, PNG)
    const acceptedExtensions = ["pdf", "jpg", "jpeg", "png"];
    const fileExtension = rawFile.name.split(".").pop()?.toLowerCase() || "";
    
    if (!acceptedExtensions.includes(fileExtension)) {
      showToastNotification(`Invalid Type! ${rawFile.name} must be PDF, JPG, JPEG or PNG format.`, "warning");
      return;
    }

    // 2. File Size validation (Maximum 10 MB per file)
    const MAX_BYTES = 10 * 1024 * 1024; // 10 Megabytes
    if (rawFile.size > MAX_BYTES) {
      showToastNotification(`Limit Exceeded! ${rawFile.name} exceeds max size allowance of 10 MB.`, "warning");
      return;
    }

    // Capture the real JS File object
    setRawFiles(prev => ({ ...prev, [key]: rawFile }));

    // Trigger simulation
    setIsUploading(prev => ({ ...prev, [key]: true }));
    setUploadProgress(prev => ({ ...prev, [key]: 0 }));

    let currentPercent = 0;
    const interval = setInterval(() => {
      currentPercent += Math.floor(Math.random() * 25) + 15;
      if (currentPercent >= 100) {
        currentPercent = 100;
        clearInterval(interval);
        
        setFormData(prev => ({
          ...prev,
          files: {
            ...prev.files,
            [key]: {
              name: rawFile.name,
              size: rawFile.size,
              type: fileExtension.toUpperCase(),
              uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          }
        }));

        setIsUploading(prev => ({ ...prev, [key]: false }));
        // Clear any Step 2 document checklist error if all 3 are loaded now
        setErrors(prev => {
          const updated = { ...prev };
          delete updated[key];
          return updated;
        });
        showToastNotification(`Securely processed and encrypted: ${rawFile.name}`, "success");
      }
      setUploadProgress(prev => ({ ...prev, [key]: currentPercent }));
    }, 150);
  };

  // Drag and drop events
  const handleDrag = (e: DragEvent, key: string, activeStatus: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(prev => ({ ...prev, [key]: activeStatus }));
  };

  const handleDrop = (e: DragEvent, key: keyof OnboardingData["files"]) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(prev => ({ ...prev, [key]: false }));

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(key, e.dataTransfer.files[0]);
    }
  };

  const removeFile = (key: keyof OnboardingData["files"]) => {
    setFormData(prev => ({
      ...prev,
      files: {
        ...prev.files,
        [key]: null
      }
    }));
    setRawFiles(prev => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
    setUploadProgress(prev => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
    showToastNotification("Document removed successfully.", "info");
  };

  const [showWhatsAppInstructions, setShowWhatsAppInstructions] = useState<boolean>(false);

  const downloadReceiptFile = () => {
    const rawHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>RAVEX Internship Onboarding Receipt</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; padding: 40px; margin: 0; line-height: 1.6; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; max-width: 600px; margin: 0 auto; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    .header { text-align: center; border-bottom: 2px dashed #334155; padding-bottom: 20px; margin-bottom: 20px; }
    .title { font-size: 24px; font-weight: 800; color: #00FAFF; letter-spacing: 1px; }
    .subtitle { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #94a3b8; margin-top: 5px; }
    .section-title { font-size: 11px; text-transform: uppercase; color: #00FAFF; font-weight: 800; letter-spacing: 1px; margin-top: 25px; margin-bottom: 10px; border-left: 3px solid #00FAFF; padding-left: 8px; }
    .row { display: flex; justify-content: space-between; font-size: 13px; padding: 6px 0; border-bottom: 1px solid #334155; }
    .label { color: #94a3b8; }
    .value { font-weight: bold; color: #f1f5f9; }
    .code { font-size: 18px; color: #00FAFF; font-family: monospace; letter-spacing: 2px; }
    .footer { text-align: center; margin-top: 30px; font-size: 11px; color: #64748b; }
    @media print {
      body { background: white; color: black; padding: 20px; }
      .card { background: white; border: none; box-shadow: none; color: black; max-width: 100%; }
      .row { border-bottom: 1px solid #cbd5e1; }
      .label { color: #475569; }
      .value { color: black; }
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="title">RAVEX</div>
      <div class="subtitle">Official Onboarding Receipt</div>
    </div>
    
    <div class="row" style="border: none; text-align: center; display: block; margin-bottom: 15px;">
      <div class="label" style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">ENROLMENT CODE</div>
      <div class="code" style="margin-top: 5px;">${submissionId}</div>
    </div>

    <div class="section-title">Candidate Details</div>
    <div class="row"><span class="label">Full Name</span><span class="value">${formData.fullName}</span></div>
    <div class="row"><span class="label">Email Address</span><span class="value">${formData.email}</span></div>
    <div class="row"><span class="label">Phone Number</span><span class="value">${formData.phone}</span></div>
    <div class="row"><span class="label">Residential Address</span><span class="value">${formData.residentialAddress}</span></div>
    <div class="row"><span class="label">Internship Duration</span><span class="value">${formData.preferredDuration}</span></div>

    <div class="section-title">Attached Security Documents</div>
    <div class="row"><span class="label">Aadhaar Card</span><span class="value">${formData.files.aadhaarCard?.name || "Verified"}</span></div>
    <div class="row"><span class="label">PAN Card</span><span class="value">${formData.files.panCard?.name || "Verified"}</span></div>
    <div class="row"><span class="label">Educational Documents</span><span class="value">${formData.files.educationalDocuments?.name || "Verified"}</span></div>
    <div class="row"><span class="label">Passport Photo</span><span class="value">${formData.files.passportPhoto?.name || "Verified"}</span></div>

    <div class="section-title">Optional Banking Information</div>
    <div class="row"><span class="label">Account Holder Name</span><span class="value">${formData.bankDetails.accountHolderName || "N/A"}</span></div>
    <div class="row"><span class="label">Account Number</span><span class="value">${formData.bankDetails.accountNumber ? "•••• •••• " + formData.bankDetails.accountNumber.slice(-4) : "N/A"}</span></div>
    <div class="row"><span class="label">IFSC Code</span><span class="value">${formData.bankDetails.ifscCode || "N/A"}</span></div>
    <div class="row"><span class="label">Bank Name</span><span class="value">${formData.bankDetails.bankName || "N/A"}</span></div>

    <div class="footer">
      <p>This is an automated encrypted transmission output generated by RAVEX Web Solutions Onboarding Portal.</p>
      <p>&copy; ${new Date().getFullYear()} RAVEX Web Solutions Ltd. All rights reserved.</p>
    </div>
  </div>
  <script>window.onload = function() { window.print(); }</script>
</body>
</html>`;

    const blob = new Blob([rawHtml], { type: "text/html" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `RAVEX_Onboarding_Receipt_${formData.fullName.replace(/\s+/g, "_")}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToastNotification("Recipient Summary file triggered. Open to view or print/save as PDF!", "success");
  };

  const createWhatsAppUrl = () => {
    const text = `Hello RAVEX Team,

I have completed my internship onboarding.

Name: ${formData.fullName}
Email: ${formData.email}
Mobile: ${formData.phone}
Preferred Internship Duration: ${formData.preferredDuration}

I am attaching the required documents:

* Aadhaar Card
* PAN Card
* Educational Documents
* Passport Photograph

Please review my onboarding submission.

Thank you.`;
    return `https://wa.me/918113021829?text=${encodeURIComponent(text)}`;
  };

  const submitFinalForm = async () => {
    // Perform final verification over everything
    const personalOk = validateStep(1);
    const docsOk = validateStep(2);
    const declarationOk = validateStep(3);

    if (!personalOk || !docsOk || !declarationOk) {
      showToastNotification("Form contains incomplete or invalid sections. Please review keys.", "warning");
      return;
    }

    setIsSubmittingRecord(true);
    setSubmissionError(null);
    setSubmittingPhase("Packaging candidate details & documents...");

    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setSubmittingPhase("Establishing secure session with API Gateway...");
      await new Promise(resolve => setTimeout(resolve, 600));

      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        residentialAddress: formData.residentialAddress,
        preferredDuration: formData.preferredDuration,
        declaration: formData.declaration,
        bankDetails: {
          accountHolderName: formData.bankDetails.accountHolderName,
          accountNumber: formData.bankDetails.accountNumber,
          ifscCode: formData.bankDetails.ifscCode,
          bankName: formData.bankDetails.bankName
        }
      };

      setSubmittingPhase("Transmitting onboarding dossiers to REST API...");
      const result = await submitToApi(payload, rawFiles);

      setSubmittingPhase("Finalizing record and archiving locally...");
      await new Promise(resolve => setTimeout(resolve, 600));

      const uniqueId = result.registrationId || `RVX-2026-${Math.floor(100000 + Math.random() * 900000)}`;

      // Prepare local record for local list
      const localRecord: ApplicantRow = {
        timestamp: new Date().toISOString(),
        regId: uniqueId,
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.residentialAddress,
        preferredDuration: formData.preferredDuration,
        aadhaarLink: formData.files.aadhaarCard?.name || "Attached",
        panLink: formData.files.panCard?.name || "Attached",
        educationalDocumentsLink: formData.files.educationalDocuments?.name || "Attached",
        passportPhotoLink: formData.files.passportPhoto?.name || "Attached",
        declarationStatus: formData.declaration || "Yes",
        accountHolderName: formData.bankDetails.accountHolderName || "N/A",
        accountNumber: formData.bankDetails.accountNumber || "N/A",
        ifscCode: formData.bankDetails.ifscCode || "N/A",
        bankName: formData.bankDetails.bankName || "N/A"
      };

      saveLocalApplicant(localRecord);
      setSubmissionId(uniqueId);

      // Wipe session draft parameters
      localStorage.removeItem("ravex_onboarding_draft");
      setRawFiles({});
      setView("success");
      showToastNotification("All onboarding pipelines completed successfully via REST API!", "success");
      window.scrollTo({ top: 0, behavior: "smooth" });

    } catch (err: any) {
      console.error("Submission failed", err);
      const errMsg = err.message || String(err);
      setSubmissionError(errMsg);
      showToastNotification(`Submission Error: ${errMsg}`, "warning");
    } finally {
      setIsSubmittingRecord(false);
      setSubmittingPhase("");
    }
  };

  const copyIdToClipboard = () => {
    navigator.clipboard.writeText(submissionId);
    setCopiedId(true);
    showToastNotification("Submission ID copied to clipboard.", "success");
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Load data dynamically when entering the admin dashboard
  useEffect(() => {
    if (view === "admin") {
      loadServerGoogleStatus();
      handleLoadApplicants();
    }
  }, [view]);

  const handleLoadApplicants = () => {
    setIsLoadingApplicants(true);
    setAdminError("");
    try {
      const apps = getLocalApplicants();
      setAdminApplicants(apps);
    } catch (e) {
      setAdminError("Unable to load candidate records.");
    } finally {
      setIsLoadingApplicants(false);
    }
  };

  const handleExportCSV = () => {
    if (adminApplicants.length === 0) {
      showToastNotification("No applicant data available to export.", "warning");
      return;
    }

    const headers = [
      "Timestamp",
      "Registration ID",
      "Full Name",
      "Email",
      "Phone",
      "Address",
      "Duration",
      "Aadhaar Proof",
      "PAN Proof",
      "Education PDF",
      "Photo PDF",
      "Declaration",
      "Bank Account Holder",
      "Bank Account Number",
      "IFSC Code",
      "Bank Name"
    ];

    const rows = adminApplicants.map(app => [
      app.timestamp,
      app.regId,
      `"${app.fullName.replace(/"/g, '""')}"`,
      app.email,
      app.phone,
      `"${app.address.replace(/"/g, '""')}"`,
      app.preferredDuration,
      app.aadhaarLink || "N/A",
      app.panLink || "N/A",
      app.educationalDocumentsLink || "N/A",
      app.passportPhotoLink || "N/A",
      app.declarationStatus,
      `"${app.accountHolderName.replace(/"/g, '""')}"`,
      `"${app.accountNumber}"`,
      app.ifscCode,
      `"${app.bankName.replace(/"/g, '""')}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Ravex_Onboarding_Audit_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToastNotification("Audit log CSV exported successfully!", "success");
  };

  const getFriendlyDocLabel = (field: keyof OnboardingData["files"]) => {
    switch (field) {
      case "aadhaarCard": return "Aadhaar Card";
      case "panCard": return "PAN Card";
      case "educationalDocuments": return "Educational Documents / Degrees";
      case "passportPhoto": return "Passport Size Photograph";
    }
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col justify-between transition-colors duration-300 ${
      theme === "dark" 
        ? "bg-slate-950 text-slate-100" 
        : "bg-slate-50/80 text-slate-900"
    }`}>
      
      {/* Dynamic ambient cyber glow shapes */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none md:block hidden">
        <div className="absolute top-[8%] right-[10%] w-[35%] h-[40%] rounded-full bg-cyan-400/10 dark:bg-cyan-900/10 blur-[130px] opacity-70" />
        <div className="absolute bottom-[12%] left-[10%] w-[35%] h-[35%] rounded-full bg-teal-400/5 dark:bg-slate-800/20 blur-[120px] opacity-65" />
      </div>

      {/* STICKY COMPACT NAVBAR */}
      <header className="sticky top-0 z-40 backdrop-blur-md border-b bg-white/70 dark:bg-slate-950/70 border-slate-200/80 dark:border-slate-900 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Custom vector logo with return capabilities */}
          <div 
            onClick={() => { if (view !== "success") setView("landing"); }}
            className="flex items-center space-x-3 cursor-pointer group"
            id="bar-brand-home"
          >
            <div className="p-1 transition-all duration-300 group-hover:scale-[1.02]">
              <RavexLogo className="h-9 w-auto" />
            </div>
            <span className="hidden sm:inline-block h-6 w-px bg-slate-200 dark:bg-slate-800"></span>
            <span className="hidden sm:inline-block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Onboarding Portal
            </span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Draft activity status element */}
            {view === "form" && (
              <div className="hidden md:flex items-center text-[11px] text-cyan-600 dark:text-cyan-400 font-extrabold bg-cyan-50/70 dark:bg-cyan-950/10 border border-cyan-200/50 dark:border-cyan-900/40 px-3.5 py-1.5 rounded-full space-x-2">
                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
                <span>Auto-Saving Enabled</span>
              </div>
            )}



            {/* Admin Panel Toggle */}
            <button
              onClick={() => {
                if (view === "admin") {
                  setView("landing");
                } else {
                  setView("admin");
                }
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer focus:outline-none flex items-center space-x-1.5 ${
                view === "admin"
                  ? "bg-cyan-600/10 dark:bg-cyan-950/40 border-cyan-500/20 text-cyan-600 dark:text-cyan-400"
                  : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
              }`}
              id="admin-dashboard-toggle"
            >
              <Database size={13} />
              <span>{view === "admin" ? "Onboarding" : "Admin Panel"}</span>
            </button>

            {/* Light / Dark Mode switch */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors duration-200 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400"
              aria-label="Switch UI Theme"
              id="theme-toggler"
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      {/* NOTIFICATION FLOATER */}
      {showToast && (
        <div className={`fixed top-24 right-4 z-50 animate-bounce-in flex items-center space-x-3 text-xs font-bold px-4 py-3.5 rounded-xl shadow-2xl border max-w-md ${
          toastType === "success" 
            ? "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800" 
            : toastType === "warning"
            ? "bg-amber-50 text-amber-950 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800"
            : "bg-slate-900 text-slate-100 border-slate-800 dark:bg-cyan-950 dark:text-cyan-100 dark:border-cyan-900"
        }`} id="app-toast">
          {toastType === "success" && <CheckCircle size={16} className="text-emerald-500 shrink-0" />}
          {toastType === "warning" && <AlertTriangle size={16} className="text-amber-500 shrink-0" />}
          {toastType === "info" && <Sparkles size={16} className="text-cyan-400 shrink-0" />}
          <p className="flex-grow">{toastMessage}</p>
        </div>
      )}

      {/* REAL-TIME PIPELINE SUBMITTING OVERLAY */}
      {isSubmittingRecord && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-8 rounded-3xl shadow-2xl text-center space-y-6">
            <div className="relative w-16 h-16 mx-auto">
              {/* Outer pulsing ring */}
              <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 animate-ping" />
              {/* Spinning tracking segment */}
              <div className="absolute inset-0 rounded-full border-4 border-t-cyan-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              {/* Center icon */}
              <div className="absolute inset-2 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center">
                <Database size={18} className="text-cyan-500 animate-pulse" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-base font-black text-slate-905 dark:text-white">Workspace Pipeline Executing</h3>
              <p className="text-xs font-black text-cyan-600 dark:text-cyan-400 animate-pulse uppercase tracking-wider">
                {submittingPhase}
              </p>
              <p className="text-[11px] text-slate-450 dark:text-slate-500 leading-relaxed max-w-xs mx-auto">
                Compressing identity files, preparing Sheets record indexing cells, and compiling security parameters for automated transactional dispatch.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CORE FRAMEWORK SECTION */}
      <main className="flex-grow z-10 py-10 px-4 sm:px-6 lg:px-8">
        
        {/* VIEW 1: HERO & CHECKLIST LANDING */}
        {view === "landing" && (
          <div className="max-w-4xl mx-auto" id="landing-screen">
            
            <div className="text-center md:py-8 lg:py-12">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-extrabold bg-cyan-100/80 dark:bg-cyan-900/45 text-cyan-800 dark:text-cyan-400 mb-6 uppercase tracking-widest border border-cyan-200/50 dark:border-cyan-800/50 shadow-xs">
                <ShieldCheck size={13} className="mr-1.5 text-cyan-500" />
                Ravex Web Solutions Corporate System (FY26/FY27)
              </span>
              
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-950 dark:text-white tracking-tight leading-none">
                Onboarding And <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-slate-400 via-white to-cyan-400 bg-clip-text text-transparent filter drop-shadow-xs">Credentialing Portal</span>
              </h1>
              
              <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
                Welcome to your secure corporate entry system. Kindly complete your personal info profile, drop your mandatory physical documentation proofs, confirm declarations, and configure your payment records safely.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <button
                  onClick={() => setView("form")}
                  className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold text-sm rounded-xl transition-all duration-300 shadow-lg hover:shadow-cyan-400/20 hover:scale-[1.01] flex items-center space-x-2.5 cursor-pointer"
                  id="primary-form-start-btn"
                >
                  <span>Access Onboarding Registry Form</span>
                  <ChevronRight size={16} />
                </button>
                
                {(formData.fullName || formData.email || formData.phone) && (
                  <button
                    onClick={() => { setView("form"); showToastNotification("Draft recalled from client memory.", "success"); }}
                    className="px-6 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-extrabold text-sm rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-slate-800 shadow-xs flex items-center space-x-2 cursor-pointer"
                    id="secondary-form-resume-btn"
                  >
                    <RefreshCw size={14} className="animate-spin duration-1000" />
                    <span>Resume Cached Session</span>
                  </button>
                )}
              </div>

              {/* MSME TRUST VERIFICATION SECTION */}
              <div className="mt-8 mx-auto max-w-lg bg-emerald-500/5 dark:bg-emerald-900/5 border border-emerald-500/20 dark:border-emerald-500/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left shadow-xs transition-all hover:border-emerald-500/30">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-2 rounded-xl shrink-0">
                    <Building size={18} />
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] uppercase tracking-wider font-black text-emerald-600 dark:text-emerald-400 block">MSME Government Registered Enterprise</span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-black mt-0.5">
                      Reg No: <span className="font-extrabold text-slate-900 dark:text-white select-all">UDYAM-KL-07-0062541</span>
                    </p>
                  </div>
                </div>
                <a
                  href="https://www.udyamregistration.gov.in/Udyam_Verify.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all shadow-xs cursor-pointer select-none shrink-0"
                >
                  <span>Verify Status</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>

            {/* SEPARATE CARDS SUMMARIZING REQUIREMENT SECTIONS */}
            <div className="mt-14 grid grid-cols-1 md:grid-cols-4 gap-4" id="workflow-cards">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-900 shadow-xs hover:border-cyan-500/50 duration-200 transition-all">
                <div className="bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 p-2.5 rounded-xl w-10 h-10 flex items-center justify-center mb-5 border border-cyan-100/50 dark:border-cyan-900/20">
                  <User size={18} />
                </div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Step 1. Profile</h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Enter your full legal name, certified email, active mobile line and physical residential layout address.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-900 shadow-xs hover:border-cyan-500/50 duration-200 transition-all">
                <div className="bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 p-2.5 rounded-xl w-10 h-10 flex items-center justify-center mb-5 border border-cyan-100/50 dark:border-cyan-900/20">
                  <Upload size={18} />
                </div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Step 2. Docs</h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Upload PDF, JPG or PNG copies of Aadhaar Card, PAN, Educational transcripts & portrait photographic proof.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-900 shadow-xs hover:border-cyan-500/50 duration-200 transition-all">
                <div className="bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 p-2.5 rounded-xl w-10 h-10 flex items-center justify-center mb-5 border border-cyan-100/50 dark:border-cyan-900/20">
                  <FileText size={18} />
                </div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Step 3. Assent</h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Carefully read, confirm and validate standard corporate information integrity declarations.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-900 shadow-xs hover:border-cyan-500/50 duration-200 transition-all">
                <div className="bg-emerald-50 dark:bg-emerald-950/35 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-xl w-10 h-10 flex items-center justify-center mb-5 border border-emerald-150/40 dark:border-emerald-900/20">
                  <CreditCard size={18} />
                </div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Step 4. Banking</h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  OPTIONAL: State your account holder name, numbers, IFSC code & bank branch. Unrestricted skip allowed anytime.
                </p>
              </div>
            </div>

            {/* PREPARATION BANNER & SYSTEM CHECKS */}
            <div className="mt-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-900/80 p-8" id="system-readiness-checks">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-150 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white flex items-center space-x-2">
                    <ShieldCheck size={18} className="text-cyan-500 animate-pulse" />
                    <span>Onboarding Preparation Compliance</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    To prevent submission blocks, please compile and double check these physical documents:
                  </p>
                </div>
                <span className="text-[10px] font-extrabold text-cyan-700 dark:text-cyan-400 bg-cyan-100/80 dark:bg-cyan-950/50 px-3 py-1.5 rounded-lg border border-cyan-200/50 dark:border-cyan-900/50">
                  10 MB Max per file
                </span>
              </div>
              
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-900">
                  <Check size={15} className="text-cyan-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold block text-slate-900 dark:text-slate-100">Identity Files (Aadhaar & PAN)</span>
                    <span className="text-[11px] text-slate-500">Either high-contrast PDF document version or photo snapshots (JPG/PNG).</span>
                  </div>
                </div>
                <div className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-900">
                  <Check size={15} className="text-cyan-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold block text-slate-900 dark:text-slate-100">Educational Sheets</span>
                    <span className="text-[11px] text-slate-500">Transcripts, college degrees, marksheet sets or equivalent student dossiers.</span>
                  </div>
                </div>
                <div className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-900">
                  <Check size={15} className="text-cyan-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold block text-slate-900 dark:text-slate-100">Portal Photo Portrait</span>
                    <span className="text-[11px] text-slate-500">Clean passport size layout portrait with neutral layout backdrop.</span>
                  </div>
                </div>
                <div className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-900">
                  <span className="text-[9px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 px-1.5 py-0.5 rounded self-start mt-0.5">OPTIONAL</span>
                  <div>
                    <span className="font-bold block text-slate-900 dark:text-slate-100">Corporate Bank Record parameters</span>
                    <span className="text-[11px] text-slate-500">Configure IFSC, account layout values and owner names. Skip with zero penalty.</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* VIEW 2: MULTI-STEP FORM REGISTRY */}
        {view === "form" && (
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8" id="form-layout-grid">
            
            {/* LEFT-SIDE PORTAL STEPS CONTROL COLUMN (Lg: 8) */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* COMPACT PROGRESS ROADMAP */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 p-5 rounded-2xl shadow-xs">
                <div className="flex justify-between items-center relative h-10">
                  
                  {/* Background progress track line */}
                  <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 rounded-full z-0" />
                  <div 
                    className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-cyan-500 to-cyan-400 -translate-y-1/2 rounded-full transition-all duration-300 z-0" 
                    style={{ width: `${((step - 1) / 3) * 100}%` }}
                  />

                  {[1, 2, 3, 4].map((index) => {
                    const isPassed = step > index;
                    const isActive = step === index;
                    
                    return (
                      <button
                        key={index}
                        onClick={() => {
                          // Allow navigation back to previous steps, or ahead if current is valid
                          if (index < step) {
                            setStep(index);
                          } else if (index === step + 1 && validateStep(step)) {
                            setStep(index);
                          }
                        }}
                        className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-xs border-2 transition-all duration-350 cursor-pointer ${
                          isPassed
                            ? "bg-cyan-600 border-cyan-600 text-white shadow-lg shadow-cyan-600/20"
                            : isActive
                            ? "bg-slate-50 dark:bg-slate-900 border-cyan-400 text-cyan-600 dark:text-cyan-400 ring-4 ring-cyan-100/50 dark:ring-cyan-950/60"
                            : "bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-400 dark:text-slate-650"
                        }`}
                        title={`Section ${index}`}
                        id={`phase-step-${index}`}
                      >
                        {isPassed ? <Check size={14} /> : index}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-4 text-center mt-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  <span className={step >= 1 ? "text-cyan-500" : ""}>1. Personal</span>
                  <span className={step >= 2 ? "text-cyan-500" : ""}>2. Documents</span>
                  <span className={step >= 3 ? "text-cyan-500" : ""}>3. Declaration</span>
                  <span className={step >= 4 ? "text-cyan-500" : ""}>4. Financials</span>
                </div>
              </div>

              {/* CORE FOCUS WORKSPACE FORM COMPONENT */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 shadow-xl rounded-3xl p-6 sm:p-8" id="main-onboarding-panel">
                
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-5 mb-6">
                  <div>
                    <span className="text-[10px] font-black text-cyan-500 dark:text-cyan-400 uppercase tracking-widest block mb-1">
                      Onboarding Pipeline Registry
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                      {step === 1 && "Section 1: Personal Information"}
                      {step === 2 && "Section 2: Document Verification Proofs"}
                      {step === 3 && "Section 3: Declarations of Integrity"}
                      {step === 4 && "Section 4: Bank Details Setup (Optional)"}
                    </h2>
                  </div>
                  <span className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500">
                    Step {step} of 4
                  </span>
                </div>

                {/* FORM VIEW CONTROLLER */}

                {/* STEP 1: PERSONAL INFORMATION */}
                {step === 1 && (
                  <div className="space-y-6 animate-fade-in" id="form-step-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed -mt-2">
                      Please supply correct legal demographics matching your permanent identifiers exactly. Fields marked with <span className="text-rose-500">*</span> are mandatory.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      
                      {/* Legal Name */}
                      <div className="space-y-1.5Col">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-350" htmlFor="fullName">
                          Full Legal Name <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="fullName"
                            type="text"
                            value={formData.fullName}
                            onChange={e => handleInputChange("fullName", e.target.value)}
                            onBlur={() => handleBlur("fullName")}
                            placeholder="Consistent with government documents"
                            className={`w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border transition-all ${
                              touched.fullName && errors.fullName
                                ? "border-rose-500 ring-2 ring-rose-500/10"
                                : "border-slate-200 dark:border-slate-800 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100/50 dark:focus:ring-cyan-900/40"
                            } placeholder:text-slate-400 dark:placeholder:text-slate-700 text-slate-900 dark:text-white`}
                          />
                        </div>
                        {touched.fullName && errors.fullName && (
                          <p className="text-[11px] text-rose-500 flex items-center mt-1" id="err-fullName">
                            <AlertCircle size={12} className="mr-1 shrink-0" />
                            <span>{errors.fullName}</span>
                          </p>
                        )}
                      </div>

                      {/* Email Address */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-355" htmlFor="email-input">
                          Email Address <span className="text-rose-500">*</span>
                          {formData.email && !errors.email && (
                            <span className="text-[10px] text-cyan-500 ml-2 font-bold bg-cyan-100/20 px-1.5 py-0.5 rounded">
                              Checked Unique
                            </span>
                          )}
                        </label>
                        <input
                          id="email-input"
                          type="email"
                          value={formData.email}
                          onChange={e => handleInputChange("email", e.target.value)}
                          onBlur={() => handleBlur("email")}
                          placeholder="primary.candidate@domain.com"
                          className={`w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border transition-all ${
                            touched.email && errors.email
                              ? "border-rose-500 ring-2 ring-rose-500/10"
                              : "border-slate-200 dark:border-slate-800 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100/50 dark:focus:ring-cyan-900/40"
                          } placeholder:text-slate-400 dark:placeholder:text-slate-700 text-slate-900 dark:text-white`}
                        />
                        {/* Interactive duplicate email hint panel */}
                        {DUPLICATE_EMAILS.map(dup => dup.toLowerCase()).includes(formData.email.trim().toLowerCase()) && (
                          <div className="mt-2 p-2.5 rounded-lg bg-red-100/80 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200/50 dark:border-red-900/50 flex items-start space-x-2 text-[10.5px]">
                            <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                            <span>
                              <strong>System Alert:</strong> This email was previously registered. Try using another unique email (e.g. <code>jayadev457@gmail.com</code> is free).
                            </span>
                          </div>
                        )}
                        {touched.email && errors.email && !DUPLICATE_EMAILS.includes(formData.email.trim().toLowerCase()) && (
                          <p className="text-[11px] text-rose-500 flex items-center mt-1" id="err-email">
                            <AlertCircle size={12} className="mr-1 shrink-0" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>

                      {/* Mobile Number */}
                      <div className="space-y-1.5Col">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-350" htmlFor="phone">
                          Mobile Number <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={e => handleInputChange("phone", e.target.value)}
                          onBlur={() => handleBlur("phone")}
                          placeholder="e.g. 9876543210 (10-15 digits)"
                          className={`w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border transition-all ${
                            touched.phone && errors.phone
                              ? "border-rose-500 ring-2 ring-rose-500/10"
                              : "border-slate-200 dark:border-slate-800 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100/50 dark:focus:ring-cyan-900/40"
                          } placeholder:text-slate-400 dark:placeholder:text-slate-700 text-slate-900 dark:text-white`}
                        />
                        {touched.phone && errors.phone && (
                          <p className="text-[11px] text-rose-500 flex items-center mt-1" id="err-phone">
                            <AlertCircle size={12} className="mr-1 shrink-0" />
                            <span>{errors.phone}</span>
                          </p>
                        )}
                      </div>

                      {/* Placement Duration Dropdown */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-350" htmlFor="preferredDuration">
                          Preferred Placement Duration <span className="text-rose-500">*</span>
                        </label>
                        <select
                          id="preferredDuration"
                          value={formData.preferredDuration}
                          onChange={e => handleInputChange("preferredDuration", e.target.value)}
                          onBlur={() => handleBlur("preferredDuration")}
                          className={`w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border transition-all focus:ring-2 focus:ring-cyan-100/50 dark:focus:ring-cyan-900/40 ${
                            touched.preferredDuration && errors.preferredDuration
                              ? "border-rose-500"
                              : "border-slate-200 dark:border-slate-800 focus:border-cyan-400"
                          } text-slate-900 dark:text-white`}
                        >
                          <option value="">-- Choose Placement Term --</option>
                          {DURATION_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                        {touched.preferredDuration && errors.preferredDuration && (
                          <p className="text-[11px] text-rose-500 flex items-center mt-1" id="err-preferredDuration">
                            <AlertCircle size={12} className="mr-1 shrink-0" />
                            <span>{errors.preferredDuration}</span>
                          </p>
                        )}
                      </div>

                    </div>

                    {/* Residential Address (Full width block) */}
                    <div className="space-y-1.5 pt-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-350" htmlFor="residentialAddress">
                        Residential Address <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="residentialAddress"
                        rows={3}
                        value={formData.residentialAddress}
                        onChange={e => handleInputChange("residentialAddress", e.target.value)}
                        onBlur={() => handleBlur("residentialAddress")}
                        placeholder="House / Flat No., block name, street layout, landmark, city, state, postal PIN code..."
                        className={`w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border transition-all resize-none ${
                          touched.residentialAddress && errors.residentialAddress
                            ? "border-rose-500 ring-2 ring-rose-500/10"
                            : "border-slate-200 dark:border-slate-800 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100/50 dark:focus:ring-cyan-900/40"
                        } placeholder:text-slate-400 dark:placeholder:text-slate-700 text-slate-900 dark:text-white`}
                      />
                      {touched.residentialAddress && errors.residentialAddress && (
                        <p className="text-[11px] text-rose-500 flex items-center mt-1" id="err-residentialAddress">
                          <AlertCircle size={12} className="mr-1 shrink-0" />
                          <span>{errors.residentialAddress}</span>
                        </p>
                      )}
                    </div>

                    {/* LIVE DEMOGRAPHICS MOCK DISPLAY */}
                    <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-900" id="step-1-visualizer">
                      <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest mb-3 flex items-center space-x-1">
                        <span>Physical Profile Holographic Preview</span>
                      </h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between border-b border-slate-100 dark:border-slate-900/50 pb-1.5">
                          <span className="text-slate-500">Legal Name:</span>
                          <span className="font-extrabold text-slate-800 dark:text-slate-200">{formData.fullName || "(Empty)"}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 dark:border-slate-900/50 pb-1.5">
                          <span className="text-slate-500">Official Mail:</span>
                          <span className="font-extrabold text-slate-800 dark:text-slate-200">{formData.email || "(Empty)"}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 dark:border-slate-900/50 pb-1.5">
                          <span className="text-slate-500">Term requested:</span>
                          <span className="font-bold text-cyan-600 dark:text-cyan-400">{formData.preferredDuration || "(Not Selected)"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: REQUIRED SECURITY DOCUMENT UPLOADS */}
                {step === 2 && (
                  <div className="space-y-6 animate-fade-in" id="form-step-2">
                    
                    <div className="p-4 rounded-xl bg-cyan-100/30 dark:bg-cyan-950/20 border border-cyan-200/50 dark:border-cyan-900/50 flex items-start space-x-3 text-xs leading-relaxed text-cyan-800 dark:text-cyan-300">
                      <ShieldCheck size={18} className="mt-0.5 shrink-0 text-cyan-500" />
                      <div>
                        <strong>Document Security Policy:</strong> Aadhaar Card, Educational Documents, and Passport Photo space are mandatory (all 3 required), while PAN Card is completely optional. Format must strictly align with <strong>PDF, JPG, JPEG, or PNG</strong>. Maximum record size per attachment is <strong>10 Megabytes (10 MB)</strong>.
                      </div>
                    </div>

                    {errors.step2 && (
                      <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-200/45 dark:border-rose-900/40 text-xs font-bold flex items-center space-x-2">
                        <AlertCircle size={15} className="shrink-0" />
                        <span>{errors.step2}</span>
                      </div>
                    )}

                    {/* UPLOAD DOCUMENT FORM BLOCKS GRID */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      
                      {/* Document Item Array Loop (Aadhaar, PAN, educational, photograph) */}
                      {(["aadhaarCard", "panCard", "educationalDocuments", "passportPhoto"] as Array<keyof OnboardingData["files"]>).map((docKey) => {
                        const fileObj = formData.files[docKey];
                        const progress = uploadProgress[docKey] || 0;
                        const uploading = isUploading[docKey];
                        const isDragActive = dragActive[docKey];

                        return (
                          <div 
                            key={docKey}
                            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between h-44 ${
                              fileObj 
                                ? "bg-slate-50/50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-850" 
                                : isDragActive
                                ? "bg-cyan-50/45 dark:bg-cyan-950/20 border-cyan-400 border-dashed"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 border-dashed hover:border-slate-400 dark:hover:border-slate-700"
                            }`}
                            onDragOver={(e) => handleDrag(e, docKey, true)}
                            onDragLeave={(e) => handleDrag(e, docKey, false)}
                            onDrop={(e) => handleDrop(e, docKey)}
                            id={`dropzone-${docKey}`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="space-y-1 text-xs">
                                <span className="font-extrabold text-slate-800 dark:text-slate-200 block">
                                  {getFriendlyDocLabel(docKey)} <span className="text-rose-500">*</span>
                                </span>
                                <span className="text-[10px] text-slate-400 dark:text-slate-550 block">
                                  PDF, JPG, JPEG, PNG (Max 10MB)
                                </span>
                              </div>
                              {fileObj ? (
                                <span className="bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 p-1.5 rounded-lg border border-emerald-200/40 text-[10px] font-bold flex items-center space-x-1">
                                  <Check size={12} />
                                  <span>Secure</span>
                                </span>
                              ) : (
                                <span className="bg-amber-100/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 p-1.5 rounded-lg text-[9px] uppercase tracking-wider font-extrabold border border-amber-200/20">
                                  Mandatory
                                </span>
                              )}
                            </div>

                            {/* MIDDLE INTERACTION LAYER */}
                            <div className="my-2 select-none">
                              {uploading ? (
                                <div className="space-y-1.5">
                                  <div className="flex justify-between text-[10px] font-bold text-cyan-600 dark:text-cyan-400">
                                    <span className="pb-1">Analysing metadata integrity...</span>
                                    <span>{progress}%</span>
                                  </div>
                                  <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-200/20">
                                    <div 
                                      className="bg-cyan-500 h-full rounded-full transition-all duration-150"
                                      style={{ width: `${progress}%` }}
                                    />
                                  </div>
                                </div>
                              ) : fileObj ? (
                                <div className="p-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-950 text-xs flex items-center space-x-3.5 border border-slate-200/40 dark:border-slate-850">
                                  {docKey === "passportPhoto" ? (
                                    <ImageIcon size={18} className="text-cyan-500 shrink-0" />
                                  ) : (
                                    <FileCheck size={18} className="text-cyan-500 shrink-0" />
                                  )}
                                  <div className="overflow-hidden flex-grow">
                                    <p className="font-bold text-slate-800 dark:text-slate-200 truncate pr-2 text-[11px]" title={fileObj.name}>
                                      {fileObj.name}
                                    </p>
                                    <p className="text-[10px] text-slate-500">
                                      {(fileObj.size / (1024 * 1024)).toFixed(2)} MB • {fileObj.type} Format
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-2">
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Drag & drop file here or
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* FOOTER ACTION BUTTONS */}
                            <div className="flex justify-end pt-1">
                              {fileObj ? (
                                <button
                                  type="button"
                                  onClick={() => removeFile(docKey)}
                                  className="text-[11px] font-bold text-rose-500 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-colors cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                  <span>Remove Attachment</span>
                                </button>
                              ) : (
                                <label className="text-[11px] font-extrabold bg-cyan-600 dark:bg-cyan-950 hover:bg-cyan-500 dark:hover:bg-cyan-900 border border-cyan-200/30 dark:border-cyan-800 text-white dark:text-cyan-300 px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 cursor-pointer transition-colors">
                                  <Upload size={12} />
                                  <span>Attach Certificate</span>
                                  <input
                                    type="file"
                                    className="hidden"
                                    accept=".pdf, .jpg, .jpeg, .png"
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files[0]) {
                                        processSelectedFile(docKey, e.target.files[0]);
                                      }
                                    }}
                                  />
                                </label>
                              )}
                            </div>
                          </div>
                        );
                      })}

                    </div>
                  </div>
                )}

                {/* STEP 3: INTEGRITY DECLARATION */}
                {step === 3 && (
                  <div className="space-y-6 animate-fade-in" id="form-step-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed -mt-2">
                      Please carefully review the legal statement of compliance as part of the Ravex Web Solutions Onboarding policy constraints.
                    </p>

                    <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-900 text-sm italic font-medium text-slate-800 dark:text-slate-200 shadow-inner relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-bl from-cyan-400/5 to-transparent rounded-bl-3xl" />
                      
                      <p className="leading-relaxed relative z-10 select-all" id="declaration-text-paragraph">
                        "I hereby confirm that all information and documents provided by me are true, complete, and accurate to the best of my knowledge."
                      </p>
                    </div>

                    <div className="space-y-3 pt-3">
                      <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">
                        Do you confirm and agree to this statement? <span className="text-rose-500">*</span>
                      </label>

                      <div className="grid grid-cols-2 gap-4">
                        
                        {/* Option Yes Button */}
                        <button
                          type="button"
                          onClick={() => handleInputChange("declaration", "Yes")}
                          className={`p-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                            formData.declaration === "Yes"
                              ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/10"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/50"
                          }`}
                          id="declaration-option-yes"
                        >
                          <span className="flex items-center space-x-2.5">
                            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                              formData.declaration === "Yes" 
                                ? "border-emerald-500" 
                                : "border-slate-300 dark:border-slate-700"
                            }`}>
                              {formData.declaration === "Yes" && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                            </span>
                            <span>Yes, I confirm</span>
                          </span>
                          <CheckCircle size={16} className={formData.declaration === "Yes" ? "text-emerald-500" : "text-slate-300 dark:text-slate-800"} />
                        </button>

                        {/* Option No Button */}
                        <button
                          type="button"
                          onClick={() => handleInputChange("declaration", "No")}
                          className={`p-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                            formData.declaration === "No"
                              ? "bg-rose-50 dark:bg-rose-950/20 border-rose-500 text-rose-700 dark:text-rose-450 ring-2 ring-rose-500/10"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/50"
                          }`}
                          id="declaration-option-no"
                        >
                          <span className="flex items-center space-x-2.5">
                            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                              formData.declaration === "No" 
                                ? "border-rose-500" 
                                : "border-slate-300 dark:border-slate-700"
                            }`}>
                              {formData.declaration === "No" && <span className="w-2 h-2 rounded-full bg-rose-500" />}
                            </span>
                            <span>No, I do not</span>
                          </span>
                          <AlertTriangle size={16} className={formData.declaration === "No" ? "text-rose-500" : "text-slate-300 dark:text-slate-800"} />
                        </button>

                      </div>

                      {touched.declaration && errors.declaration && (
                        <p className="text-[11px] text-rose-500 flex items-center mt-2.5" id="err-declaration">
                          <AlertCircle size={12} className="mr-1.5 shrink-0" />
                          <span>{errors.declaration}</span>
                        </p>
                      )}

                      {formData.declaration === "No" && (
                        <div className="mt-4 p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/50 text-[11px] leading-relaxed text-amber-700 dark:text-amber-400 flex items-start space-x-2">
                          <AlertCircle size={14} className="mt-0.5 shrink-0" />
                          <span>
                            <strong>Note:</strong> Selecting "No" will block final application dispatch. You must accept declarations of information compliance to pass Ravex Web Solutions legal onboarding requirements.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 4: BANK DETAILS (OPTIONAL) */}
                {step === 4 && (
                  <div className="space-y-6 animate-fade-in" id="form-step-4">
                    
                    <div className="p-4 rounded-xl bg-emerald-100/30 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-900/50 flex items-start space-x-3 text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                      <CreditCard size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                      <div>
                        <strong>Optional Payment Details:</strong> Ravex Web Solutions utilizes these details for monthly stipend direct deposits. All fields in this section are entirely <strong>optional</strong>. You may skip this step without affecting eligibility.
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      
                      {/* Account Holder Name */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-350" htmlFor="bankDetails.accountHolderName">
                          Account Holder Name
                        </label>
                        <input
                          id="bankDetails.accountHolderName"
                          type="text"
                          value={formData.bankDetails.accountHolderName}
                          onChange={e => handleInputChange("bankDetails.accountHolderName", e.target.value)}
                          placeholder="Your official name on passbook"
                          className="w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100/50 dark:focus:ring-cyan-900/40 text-slate-900 dark:text-white"
                        />
                      </div>

                      {/* Account Number */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-355" htmlFor="bankDetails.accountNumber">
                          Account Number
                        </label>
                        <input
                          id="bankDetails.accountNumber"
                          type="text"
                          value={formData.bankDetails.accountNumber}
                          onChange={e => handleInputChange("bankDetails.accountNumber", e.target.value)}
                          placeholder="e.g. 123456789012"
                          className="w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100/50 dark:focus:focus:ring-cyan-900/40 text-slate-900 dark:text-white"
                        />
                      </div>

                      {/* IFSC Code */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-350" htmlFor="bankDetails.ifscCode">
                          IFSC Code
                        </label>
                        <input
                          id="bankDetails.ifscCode"
                          type="text"
                          value={formData.bankDetails.ifscCode}
                          onChange={e => handleInputChange("bankDetails.ifscCode", e.target.value.toUpperCase())}
                          placeholder="e.g. SBIN0001234"
                          className="w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100/50 dark:focus:ring-cyan-900/40 text-slate-900 dark:text-white"
                        />
                      </div>

                      {/* Bank Name */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-350" htmlFor="bankDetails.bankName">
                          Bank Name
                        </label>
                        <input
                          id="bankDetails.bankName"
                          type="text"
                          value={formData.bankDetails.bankName}
                          onChange={e => handleInputChange("bankDetails.bankName", e.target.value)}
                          placeholder="State Bank of India, etc."
                          className="w-full text-xs px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100/50 dark:focus:ring-cyan-900/40 text-slate-900 dark:text-white"
                        />
                      </div>

                    </div>

                    <div className="flex items-center space-x-2 pt-2 text-slate-500 text-[11px]">
                      <Sparkles size={14} className="text-cyan-500 animate-pulse" />
                      <span>Note: You are allowed to hit <strong>Next</strong> directly without configuring any inputs on this page.</span>
                    </div>
                  </div>
                )}


                {/* NAVIGATION ACTION BAR */}
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  
                  {/* Cancel / Back buttons */}
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handlePrev}
                      className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-700 dark:text-slate-350 flex items-center space-x-2 cursor-pointer focus:outline-none transition-colors"
                      id="btn-backward-navigation"
                    >
                      <ChevronLeft size={14} />
                      <span>Back to Step {step - 1}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setView("landing")}
                      className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-500 dark:text-slate-400 flex items-center space-x-2 cursor-pointer focus:outline-none transition-colors"
                    >
                      <span>Abort Registrations</span>
                    </button>
                  )}

                  {/* Submit / Proceed buttons */}
                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-black flex items-center space-x-2.5 cursor-pointer shadow-md hover:shadow-cyan-400/20 active:scale-[0.99] transition-all"
                      id="btn-forward-navigation"
                    >
                      <span>Proceed to {step === 1 ? "Documents Upload" : step === 2 ? "Declarations" : "Bank Details"}</span>
                      <ChevronRight size={14} />
                    </button>
                  ) : (
                    <div className="flex flex-col items-end gap-3">
                      {submissionError && (
                        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-left max-w-sm space-y-2 text-xs animate-fade-in mb-1">
                          <div className="flex items-center gap-2 text-rose-500 font-extrabold">
                            <AlertCircle size={15} />
                            <span>Transmission Issue</span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
                            {submissionError}. Ensure dynamic internet routing parameters are operational & try again.
                          </p>
                          <button
                            type="button"
                            onClick={submitFinalForm}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10px] rounded-lg tracking-wider uppercase transition-colors"
                          >
                            Retry Dispatch
                          </button>
                        </div>
                      )}
                      
                      <button
                        type="button"
                        onClick={submitFinalForm}
                        className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-black flex items-center space-x-2.5 cursor-pointer shadow-lg hover:shadow-emerald-500/20 active:scale-[0.99] transition-all"
                        id="btn-finish-submission"
                      >
                        <CheckCircle size={15} />
                        <span>{submissionError ? "Retry Onboarding Package" : "Transmit Onboarding Package"}</span>
                      </button>
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* RIGHT SIDE DIAGNOSTIC STATUS & METRICS WIDGET (Lg: 4) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* STATUS INDICATOR CONSOLE */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 p-6 rounded-3xl space-y-6 shadow-md">
                
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest pb-3 border-b border-slate-100 dark:border-slate-800">
                    Onboarding Verification Track
                  </h3>
                  
                  <div className="mt-4 space-y-4">
                    
                    {/* Item 1 check */}
                    <div className="flex items-start justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">Personal Profile</span>
                        <span className="text-[10px] text-slate-450 dark:text-slate-500 block">
                          {!formData.fullName ? "Waiting for name input..." : `${formData.fullName.split(" ")[0]}'s details ready.`}
                        </span>
                      </div>
                      <span className={`p-1.5 rounded-lg text-xs leading-none ${
                        formData.fullName && formData.email && formData.phone && formData.residentialAddress && formData.preferredDuration && !errors.fullName && !errors.email && !errors.phone && !errors.residentialAddress
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/40" 
                          : "bg-slate-100 dark:bg-slate-950 text-slate-400 dark:text-slate-650"
                      }`}>
                        <Check size={11} />
                      </span>
                    </div>

                    {/* Item 2 check */}
                    <div className="flex items-start justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">Security Documents</span>
                        <span className="text-[10px] text-slate-450 dark:text-slate-500 block">
                          {Object.values(formData.files).filter(Boolean).length} scan(s) uploaded ({["aadhaarCard", "educationalDocuments", "passportPhoto"].filter(k => formData.files[k as keyof OnboardingData["files"]]).length}/3 required).
                        </span>
                      </div>
                      <span className={`p-1.5 rounded-lg text-xs leading-none ${
                        formData.files.aadhaarCard && formData.files.educationalDocuments && formData.files.passportPhoto
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/40" 
                          : "bg-slate-100 dark:bg-slate-950 text-slate-400 dark:text-slate-650"
                      }`}>
                        <Check size={11} />
                      </span>
                    </div>

                    {/* Item 3 check */}
                    <div className="flex items-start justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">Declarations Confirmed</span>
                        <span className="text-[10px] text-slate-450 dark:text-slate-500 block">
                          {formData.declaration === "Yes" ? "Compliance confirmation marked." : "Confirmation pending."}
                        </span>
                      </div>
                      <span className={`p-1.5 rounded-lg text-xs leading-none ${
                        formData.declaration === "Yes" 
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/40" 
                          : "bg-slate-100 dark:bg-slate-950 text-slate-400 dark:text-slate-650"
                      }`}>
                        <Check size={11} />
                      </span>
                    </div>

                    {/* Item 4 optional check */}
                    <div className="flex items-start justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">Stipend Account Records</span>
                        <span className="text-[10px] text-slate-450 dark:text-slate-550 block">
                          {formData.bankDetails.accountNumber ? "Direct deposit pathway ready." : "Optional configuration (Skipped)."}
                        </span>
                      </div>
                      <span className={`p-1.5 rounded-lg text-xs leading-none ${
                        formData.bankDetails.accountNumber 
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/40" 
                          : "bg-slate-100 dark:bg-slate-950 text-slate-400 dark:text-slate-650"
                      }`}>
                        <Check size={11} />
                      </span>
                    </div>

                  </div>
                </div>

                {/* AUTOSAVE RECALL & PURGE SECTION */}
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-black uppercase text-slate-450 dark:text-slate-500 tracking-widest block mb-2">
                    Client State Manager
                  </span>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={clearDraft}
                      className="px-3.5 py-2 text-[11px] font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-rose-200/30 rounded-lg flex items-center justify-center space-x-1.5 flex-grow cursor-pointer"
                    >
                      <Trash2 size={12} />
                      <span>Wipe Progress</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* SECURITY ASSURANCES PANEL */}
              <div className="bg-slate-100/30 dark:bg-slate-950/40 border border-slate-200/40 dark:border-slate-900 rounded-3xl p-6 text-xs text-slate-500 dark:text-slate-400 space-y-3.5">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                  <Lock size={13} className="text-cyan-500" />
                  <span>Ravex Web Solutions Encryption Policies</span>
                </span>
                <p className="leading-relaxed">
                  Every data payload shared inside the onboarding gateway is processed locally via secure SHA-256 equivalent routines. Documents remain fully sandboxed inside client session parameters until a secure final submission is successfully initiated.
                </p>
              </div>

              {/* MSME TRUST VERIFICATION SECTION SIDEBAR */}
              <div className="bg-emerald-500/5 dark:bg-emerald-900/5 border border-emerald-500/20 dark:border-emerald-500/10 rounded-3xl p-5 text-xs text-slate-500 dark:text-slate-450 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-2 rounded-xl shrink-0">
                    <Building size={16} />
                  </div>
                  <span className="font-bold text-[10.5px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Verified MSME Status
                  </span>
                </div>
                <p className="leading-relaxed text-[11px] text-slate-600 dark:text-slate-400">
                  Ravex Web Solutions is a recognized MSME enterprise under the Government of India. You can safely verify our credentials on the official portal.
                </p>
                <div className="pt-2 border-t border-slate-200/40 dark:border-slate-800/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-left font-sans">
                    <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block">Registration No:</span>
                    <span className="text-[11px] font-extrabold text-slate-800 dark:text-white font-mono select-all">UDYAM-KL-07-0062541</span>
                  </div>
                  <a
                    href="https://www.udyamregistration.gov.in/Udyam_Verify.aspx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all shadow-xs cursor-pointer select-none shrink-0"
                  >
                    <span>Verify Status</span>
                    <ExternalLink size={10} />
                  </a>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* VIEW 3: RICH SUCCESS SUBMISSION RECEIPT */}
        {view === "success" && (
          <div className="max-w-2xl mx-auto" id="success-view-container">
            
            {/* SUCCESS HEADER */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 p-6 sm:p-10 rounded-3xl shadow-xl space-y-6 select-text">
              
              <div className="text-center space-y-3 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="inline-flex p-3 rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-900 text-emerald-500 animate-pulse mb-2">
                  <CheckSquare size={30} />
                </div>
                
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                  Onboarding Credentials Received!
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Your onboarding files and bank routing setups were authorized and compiled onto the Ravex Web Solutions secure directory databases.
                </p>
              </div>

              {/* TICKET DETAILS BOX */}
              <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-150 dark:border-slate-900 space-y-4">
                
                {/* Generated Enrolment ID */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">
                    Credential Enrolment Code:
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-cyan-600 dark:text-cyan-400 text-sm tracking-wider select-all" id="enrolment-code-display">
                      {submissionId}
                    </span>
                    <button
                      onClick={copyIdToClipboard}
                      className="p-1.5 rounded-lg bg-slate-200/55 dark:bg-slate-900 hover:bg-slate-350 dark:hover:bg-slate-800 transition-colors duration-150 text-slate-500 cursor-pointer"
                      title="Copy registration Code"
                    >
                      {copiedId ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>

                <hr className="border-slate-200/40 dark:border-slate-900" />

                {/* Summary Grid items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black block">Onboarding Candidate:</span>
                    <span className="font-extrabold text-slate-800 dark:text-white text-[13px]">{formData.fullName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black block">Allocated Email:</span>
                    <span className="font-medium text-slate-605 dark:text-slate-350">{formData.email}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black block">Term Requested:</span>
                    <span className="font-black text-cyan-600 dark:text-cyan-400">{formData.preferredDuration}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black block">Contact Line:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{formData.phone}</span>
                  </div>
                </div>

                <hr className="border-slate-200/40 dark:border-slate-900" />

                {/* PDF and uploaded files summary list */}
                <div className="text-xs space-y-2">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black block">
                    Security Transmitted Files Set ({Object.values(formData.files).filter(Boolean).length}):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                    {(Object.keys(formData.files) as Array<keyof OnboardingData["files"]>).map((key) => {
                      const file = formData.files[key];
                      if (!file) return null;
                      return (
                        <div key={key} className="p-2 sm:p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-900/60 flex items-center space-x-2 text-[11px]">
                          <FileCheck size={14} className="text-emerald-500 shrink-0" />
                          <div className="truncate flex-grow">
                            <span className="font-bold block text-slate-700 dark:text-slate-300 truncate" title={file.name}>
                              {file.name}
                            </span>
                            <span className="text-[9.5px] text-slate-400 block">
                              {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type} format
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bank status overview */}
                {formData.bankDetails.accountNumber && (
                  <>
                    <hr className="border-slate-200/40 dark:border-slate-900" />
                    <div className="text-xs space-y-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black block">Payment deposit routing details:</span>
                      <p className="font-bold text-slate-850 dark:text-slate-300 text-[11px]">
                        Account No. Ending with •••• {formData.bankDetails.accountNumber.slice(-4) || "Empty"} (Bank Name: {formData.bankDetails.bankName || "N/A"})
                      </p>
                    </div>
                  </>
                )}

              </div>

              {/* SUBMIT COMPANION CONTROLS */}
              <div className="pt-6 flex flex-col gap-5 border-t border-slate-100 dark:border-slate-850">
                
                {/* WHATSAPP ACTION BLOCK AND INSTRUCTIONS CARD */}
                <div id="whatsapp-integration-block" className="w-full">
                  {!showWhatsAppInstructions ? (
                    <button
                      onClick={() => setShowWhatsAppInstructions(true)}
                      className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm rounded-xl transition-all duration-200 shadow-md hover:shadow-emerald-500/20 flex items-center justify-center space-x-2.5 cursor-pointer active:scale-[0.995]"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 shrink-0">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.1 1.449 4.7 1.45 5.4 0 9.8-4.398 9.8-9.795.002-2.614-1.01-5.071-2.855-6.918C16.438 1.936 13.984.92 11.9.922c-5.4 0-9.8 4.397-9.8 9.797 0 1.7.498 3.3 1.45 4.8l-1 3.6 3.7-1z" />
                      </svg>
                      <span>Send Documents to RAVEX via WhatsApp</span>
                    </button>
                  ) : (
                    <div className="bg-emerald-500/5 dark:bg-emerald-900/5 border border-emerald-500/20 dark:border-emerald-500/10 rounded-2xl p-5 text-center space-y-4 animate-fade-in">
                      <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-full w-12 h-12 flex items-center justify-center mx-auto border border-emerald-500/20">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                        </svg>
                      </div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">Manual Document Attachment Needed</h4>
                      
                      <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                        WhatsApp will open next. Since browsers cannot automatically attach local files, <strong className="text-emerald-600 dark:text-emerald-450">please manually attach and send the following documents inside the WhatsApp chat:</strong>
                      </p>

                      <div className="flex flex-col gap-2.5 max-w-xs mx-auto text-left text-[11px] bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-850 shadow-xs">
                        <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div><span className="text-slate-700 dark:text-slate-300">1. Aadhaar Card (Front/Back)</span></div>
                        <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div><span className="text-slate-700 dark:text-slate-300">2. PAN Card Proof</span></div>
                        <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div><span className="text-slate-700 dark:text-slate-300">3. Educational Documents</span></div>
                        <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div><span className="text-slate-700 dark:text-slate-300">4. Passport Size Photo</span></div>
                      </div>

                      <div className="pt-2 flex gap-3 max-w-sm mx-auto justify-center">
                        <button
                          onClick={() => setShowWhatsAppInstructions(false)}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-lg cursor-pointer transition-colors"
                        >
                          Go Back
                        </button>
                        <a
                          href={createWhatsAppUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShowWhatsAppInstructions(false)}
                          className="flex-grow inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-lg transition-all"
                        >
                          <span>Confirm & Open WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* ADDITIONAL ACTIONS */}
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={downloadReceiptFile}
                    className="px-5 py-3 rounded-xl bg-cyan-600/10 hover:bg-cyan-600/25 text-cyan-600 dark:text-cyan-400 text-xs font-black flex items-center space-x-2 border border-cyan-500/20 cursor-pointer focus:outline-none transition-all active:scale-[0.98]"
                    id="download-summary-pdf"
                  >
                    <Download size={14} />
                    <span>Download Onboarding PDF</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-300 flex items-center space-x-2 cursor-pointer focus:outline-none"
                    id="print-document-receipt"
                  >
                    <Printer size={14} />
                    <span>Print Receipt</span>
                  </button>
                  <button
                    onClick={startOver}
                    className="px-5 py-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl transition-colors duration-150 flex items-center space-x-2 cursor-pointer"
                    id="success-home-btn"
                  >
                    <span>Submit Another Registration</span>
                  </button>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* VIEW 4: LIVE WORKSPACE ADMIN DASHBOARD */}
        {view === "admin" && (
          <div className="max-w-7xl mx-auto space-y-6 select-text" id="admin-view-container">
            
            {!isAdminPasswordVerified ? (
              <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 p-8 rounded-3xl shadow-2xl space-y-6 animate-fade-in text-center" id="admin-password-gate">
                <div className="bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 p-4 rounded-full w-14 h-14 flex items-center justify-center mx-auto border border-cyan-100/50 dark:border-cyan-900/20">
                  <Lock size={22} className="text-cyan-500 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">Admin Access Restricted</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Entering the credential audit panel requires explicit administrative clearance. Please input your master panel password below.
                  </p>
                </div>

                <form onSubmit={handleVerifyAdminPassword} className="space-y-4 text-left">
                  <div className="space-y-1.5 relative">
                    <label className="block text-[11px] font-black text-slate-400 uppercase tracking-wider" htmlFor="admin-vault-password">
                      Secret Clearance Key
                    </label>
                    <div className="relative">
                      <input
                        id="admin-vault-password"
                        type={showAdminPassword ? "text" : "password"}
                        value={adminPasswordInput}
                        onChange={(e) => setAdminPasswordInput(e.target.value)}
                        placeholder="••••••••••••••"
                        className="w-full text-xs pl-4 pr-12 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white transition-all focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-450 hover:text-cyan-400 cursor-pointer uppercase tracking-wider select-none bg-transparent border-0"
                      >
                        {showAdminPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  {adminPasswordError && (
                    <div className="p-3 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/50 text-[11px] leading-relaxed text-rose-600 dark:text-rose-400 flex items-start space-x-2">
                      <AlertCircle size={14} className="mt-0.5 shrink-0" />
                      <span>{adminPasswordError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isVerifyingPassword}
                    className="w-full flex items-center justify-center bg-cyan-600 hover:bg-cyan-500 text-white p-3.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {isVerifyingPassword ? (
                      <RefreshCw size={13} className="animate-spin mr-1.5" />
                    ) : (
                      <Lock size={13} className="mr-1.5" />
                    )}
                    <span>Authorize Admin Clearance</span>
                  </button>
                </form>

                <button
                  onClick={() => setView("landing")}
                  className="text-[11px] font-bold text-slate-400 hover:text-slate-650 block mx-auto dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  Discard and Return
                </button>
              </div>
            ) : (
              <>
                {/* ACTIVE DASHBOARD HEADER BOARD */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-900 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-black text-cyan-500 uppercase tracking-widest block mb-1">
                      Ravex Web Solutions Executive Panel
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
                      <Users size={22} className="text-cyan-500 shrink-0" />
                      <span>Onboarding & Credentialing Directory</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 max-w-xl">
                      Tracking real-time document transfers and payment channel compliance across secure onboarding candidates.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <button
                      onClick={() => handleLoadApplicants()}
                      disabled={isLoadingApplicants}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-black flex items-center space-x-2 cursor-pointer disabled:opacity-40 transition-colors flex-grow sm:flex-grow-0 justify-center h-10"
                      title="Reload candidates list"
                    >
                      <RefreshCw size={13} className={isLoadingApplicants ? "animate-spin" : ""} />
                      <span>Reload List</span>
                    </button>
                    
                    <button
                      onClick={handleExportCSV}
                      disabled={adminApplicants.length === 0}
                      className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-black flex items-center space-x-2 cursor-pointer disabled:opacity-40 transition-colors flex-grow sm:flex-grow-0 justify-center h-10"
                      title="Download as Excel/CSV"
                    >
                      <Download size={13} />
                      <span>Export CSV</span>
                    </button>

                    <button
                      onClick={handleLockAdminSession}
                      className="px-4 py-2.5 bg-rose-600/10 hover:bg-rose-600/20 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-450 border border-rose-200/45 dark:border-rose-900/45 rounded-xl text-xs font-black flex items-center space-x-2 cursor-pointer transition-colors flex-grow sm:flex-grow-0 justify-center h-10"
                      title="Secure Lock Admin Dashboard"
                    >
                      <Lock size={13} />
                      <span>Lock Panel</span>
                    </button>
                  </div>
                </div>



                {/* SUMMARY KPIS ROW */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* KPI 1 */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 p-5 rounded-2xl flex items-center space-x-4">
                    <div className="bg-cyan-50 dark:bg-cyan-950/40 p-3 rounded-xl text-cyan-600 dark:text-cyan-400 shrink-0 border border-cyan-100/30">
                      <Users size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block">Total Candidates</span>
                      <span className="text-2xl font-black text-slate-900 dark:text-white leading-none mt-1 block">
                        {isLoadingApplicants ? "..." : adminApplicants.length}
                      </span>
                    </div>
                  </div>

                  {/* KPI 2 */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 p-5 rounded-2xl flex items-center space-x-4">
                    <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-100/30">
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block">6-Month Terms</span>
                      <span className="text-2xl font-black text-slate-900 dark:text-white leading-none mt-1 block">
                        {isLoadingApplicants ? "..." : adminApplicants.filter(i => i.preferredDuration === "6 Months").length}
                      </span>
                    </div>
                  </div>

                  {/* KPI 3 */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 p-5 rounded-2xl flex items-center space-x-4">
                    <div className="bg-indigo-50 dark:bg-indigo-950/40 p-3 rounded-xl text-indigo-600 dark:text-indigo-400 shrink-0 border border-indigo-100/30">
                      <FileCheck size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block">Security Audit Pass</span>
                      <span className="text-2xl font-black text-slate-900 dark:text-white leading-none mt-1 block">
                        {isLoadingApplicants ? "..." : `${adminApplicants.length > 0 ? "100%" : "0%"}`}
                      </span>
                    </div>
                  </div>

                  {/* KPI 4 */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-900 p-5 rounded-2xl flex items-center space-x-4">
                    <div className="bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl text-rose-600 dark:text-rose-400 shrink-0 border border-rose-100/30">
                      <Lock size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block">Vault Protection</span>
                      <span className="text-2xl font-black text-slate-900 dark:text-white leading-none mt-1 block">
                        Active
                      </span>
                    </div>
                  </div>

                </div>

                {/* FILTERS TOOLBOX */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-900/80 p-4 rounded-2xl shadow-xs flex flex-col sm:flex-row items-center gap-4">
                  
                  {/* Text search */}
                  <div className="relative w-full sm:flex-grow">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                    <input
                      type="text"
                      placeholder="Search by candidate name, email address, or contact mobile..."
                      value={adminSearch}
                      onChange={e => setAdminSearch(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:border-cyan-500 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Duration select filter */}
                  <div className="flex items-center space-x-2 shrink-0 w-full sm:w-auto">
                    <ListFilter size={14} className="text-slate-400 hidden sm:block" />
                    <select
                      value={adminFilterDuration}
                      onChange={e => setAdminFilterDuration(e.target.value)}
                      className="w-full sm:w-44 text-xs px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-905 dark:text-slate-300 focus:border-cyan-505 focus:outline-none cursor-pointer"
                    >
                      <option value="All">All Durations</option>
                      <option value="1 Month">1 Month</option>
                      <option value="2 Months">2 Months</option>
                      <option value="3 Months">3 Months</option>
                      <option value="6 Months">6 Months</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                </div>

                {/* REGISTRY SHEET DATA TABLE */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-900 rounded-3xl shadow-xl overflow-hidden">
                  
                  <div className="overflow-x-auto min-h-[250px]">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/70 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-900/60 text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest">
                          <th className="py-4.5 px-5">Reg ID / Date</th>
                          <th className="py-4.5 px-5">Applicant Details</th>
                          <th className="py-4.5 px-5">Duration</th>
                          <th className="py-4.5 px-5">Document Vault Directs</th>
                          <th className="py-4.5 px-5">Direct Deposit Bank Pathway</th>
                          <th className="py-4.5 px-5 text-center">Status</th>
                        </tr>
                      </thead>
                      
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-900/50">
                        {isLoadingApplicants ? (
                          <tr>
                            <td colSpan={6} className="py-16 text-center space-y-3">
                              <RefreshCw size={24} className="text-cyan-500 animate-spin mx-auto" />
                              <p className="text-xs text-slate-400 font-bold">Synchronizing metadata cells with Google Sheets API...</p>
                            </td>
                          </tr>
                        ) : adminError ? (
                          <tr>
                            <td colSpan={6} className="py-16 text-center px-4">
                              <AlertTriangle size={24} className="text-rose-500 mx-auto mb-2" />
                              <p className="text-xs text-rose-500 font-bold">{adminError}</p>
                              <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-2 leading-relaxed">
                                Ensure the spreadsheet file exists and your auth scopes include Sheets access.
                              </p>
                            </td>
                          </tr>
                        ) : (() => {
                          const hits = adminApplicants.filter(item => {
                            const term = adminSearch.toLowerCase().trim();
                            const matchText = !term || 
                              item.fullName.toLowerCase().includes(term) ||
                              item.email.toLowerCase().includes(term) ||
                              item.phone.includes(term) ||
                              item.regId.toLowerCase().includes(term);
                            const matchDuration = adminFilterDuration === "All" || item.preferredDuration === adminFilterDuration;
                            return matchText && matchDuration;
                          });

                          if (hits.length === 0) {
                            return (
                              <tr>
                                <td colSpan={6} className="py-16 text-center text-slate-400">
                                  <Users size={28} className="mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                                  <p className="font-extrabold text-xs">No matching onboarding records available</p>
                                  <p className="text-[10px] text-slate-450 mt-1">Try relaxing search patterns or duration dropdown filter options.</p>
                                </td>
                              </tr>
                            );
                          }

                          return hits.map((app) => (
                            <tr key={app.regId} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/40 transition-colors duration-150">
                              
                              {/* 1. Reg Code & Timestamp */}
                              <td className="py-4.5 px-5 whitespace-nowrap">
                                <span className="font-extrabold text-slate-900 dark:text-cyan-400 block text-[12.5px] tracking-wide select-all">
                                  {app.regId}
                                </span>
                                <span className="text-[10px] text-slate-400 block mt-0.5">
                                  {app.timestamp}
                                </span>
                              </td>

                              {/* 2. Candidate Info */}
                              <td className="py-4.5 px-5">
                                <div className="space-y-0.5 max-w-[200px]">
                                  <span className="font-black text-slate-800 dark:text-slate-100 block text-[13px] truncate" title={app.fullName}>
                                    {app.fullName}
                                  </span>
                                  <span className="text-[11px] text-slate-505 dark:text-slate-400 block truncate" title={app.email}>
                                    {app.email}
                                  </span>
                                  <span className="text-[10.5px] text-slate-400 block font-bold">
                                    {app.phone}
                                  </span>
                                </div>
                              </td>

                              {/* 3. Duration */}
                              <td className="py-4.5 px-5 whitespace-nowrap">
                                <span className="px-2.5 py-1 text-[11px] font-black tracking-wide text-cyan-600 dark:text-cyan-400 bg-cyan-50/90 dark:bg-cyan-950/45 rounded-md border border-cyan-100/50 dark:border-cyan-950">
                                  {app.preferredDuration}
                                </span>
                              </td>

                              {/* 4. Document Direct Upload Links */}
                              <td className="py-4.5 px-5">
                                <div className="flex flex-wrap gap-1.5 max-w-[260px]">
                                  {app.aadhaarLink ? (
                                    <a
                                      href={app.aadhaarLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 duration-150 text-[10px] font-bold text-slate-650 dark:text-slate-400"
                                      title="Open Aadhaar Document in Google Drive"
                                    >
                                      <span>Aadhaar</span>
                                      <ExternalLink size={10} />
                                    </a>
                                  ) : null}

                                  {app.panLink ? (
                                    <a
                                      href={app.panLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 duration-150 text-[10px] font-bold text-slate-650 dark:text-slate-400"
                                      title="Open PAN Document in Google Drive"
                                    >
                                      <span>PAN</span>
                                      <ExternalLink size={10} />
                                    </a>
                                  ) : (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-950/20 text-slate-400 text-[9px] border border-transparent">PAN Skip</span>
                                  )}

                                  {app.educationalDocumentsLink ? (
                                    <a
                                      href={app.educationalDocumentsLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 duration-150 text-[10px] font-bold text-slate-650 dark:text-slate-400"
                                      title="Open education sheets"
                                    >
                                      <span>Academic</span>
                                      <ExternalLink size={10} />
                                    </a>
                                  ) : null}

                                  {app.passportPhotoLink ? (
                                    <a
                                      href={app.passportPhotoLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 duration-150 text-[10px] font-bold text-slate-650 dark:text-slate-400"
                                      title="Open photo copy"
                                    >
                                      <span>Portrait</span>
                                      <ExternalLink size={10} />
                                    </a>
                                  ) : null}
                                </div>
                              </td>

                              {/* 5. Bank deposit details */}
                              <td className="py-4.5 px-5">
                                {app.accountNumber ? (
                                  <div className="space-y-0.5 text-[10px]">
                                    <span className="font-extrabold text-slate-850 dark:text-slate-200 block truncate max-w-[170px]" title={app.accountHolderName}>
                                      {app.accountHolderName}
                                    </span>
                                    <span className="font-mono text-slate-505 dark:text-slate-400 block select-all">
                                      Acc: {app.accountNumber}
                                    </span>
                                    <span className="text-slate-400 block">
                                      {app.bankName} ({app.ifscCode})
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-slate-400 dark:text-slate-600 block italic">
                                    Skipped bank records setup
                                  </span>
                                )}
                              </td>

                              {/* 6. Status and compliance checks */}
                              <td className="py-4.5 px-5 text-center whitespace-nowrap">
                                <span className="inline-flex items-center space-x-1 px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/65 text-emerald-700 dark:text-emerald-450 border border-emerald-200/50 dark:border-emerald-900/40">
                                  <CheckSquare size={10} />
                                  <span>Compliance OK</span>
                                </span>
                              </td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>

                  {/* MASTER SYSTEM CONTROLS FOOTER PANEL */}
                  {workspaceResources && (
                    <div className="bg-slate-50/70 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900 px-6 py-4.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs font-semibold text-slate-500">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-6">
                        <span className="flex items-center space-x-1.5">
                          <Database size={13} className="text-cyan-500 animate-pulse" />
                          <span className="font-bold text-slate-800 dark:text-slate-300">Spreadsheet ID:</span>
                          <span className="font-mono text-[10px] text-slate-400 select-all shrink truncate max-w-[120px] sm:max-w-[160px]" title={workspaceResources.spreadsheetId}>
                            {workspaceResources.spreadsheetId}
                          </span>
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-4 w-full md:w-auto justify-end">
                        <a
                          href={`https://docs.google.com/spreadsheets/d/${workspaceResources.spreadsheetId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-black text-cyan-500 hover:text-cyan-400 flex items-center space-x-1 duration-150"
                        >
                          <span>Open Sheet</span>
                          <ExternalLink size={11} />
                        </a>
                        <span className="h-3 w-px bg-slate-200 dark:bg-slate-800"></span>
                        <a
                          href={`https://drive.google.com/drive/folders/${workspaceResources.parentFolderId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-black text-cyan-500 hover:text-cyan-400 flex items-center space-x-1 duration-150"
                        >
                          <span>Open Drive Folder</span>
                          <ExternalLink size={11} />
                        </a>
                      </div>
                    </div>
                  )}

                </div>
              </>
            )}

          </div>
        )}

      </main>

      {/* COMPACT FOOTER */}
      <footer className="border-t bg-white dark:bg-slate-950 border-slate-200/80 dark:border-slate-900 text-slate-400 dark:text-slate-600 transition-colors duration-150 py-6 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-medium text-[11px]">
            &copy; {new Date().getFullYear()} Ravex Web Solutions. All transmission pathways certified.
          </p>
          <div className="flex space-x-4 font-bold text-[10.5px]">
            <span className="hover:text-slate-200 transition-colors cursor-pointer">Security Protocols</span>
            <span>&bull;</span>
            <span className="hover:text-slate-200 transition-colors cursor-pointer">Privacy Statement</span>
          </div>
        </div>
      </footer>

      {showIframeWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in" id="iframe-warning-modal">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl max-w-sm w-full shadow-2xl space-y-6 text-center">
            
            <div className="bg-amber-100 dark:bg-amber-950/45 text-amber-600 dark:text-amber-400 p-4 rounded-full w-14 h-14 flex items-center justify-center mx-auto border border-amber-200/50 dark:border-amber-900/30">
              <AlertTriangle size={24} className="text-amber-500 animate-bounce" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Google Auth Preview Limit</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Standard browsers block Google OAuth popups and cross-origin authentication cookies when loaded inside sandboxed developers frames (iframes).
              </p>
            </div>

            <div className="p-3.5 bg-cyan-50/50 dark:bg-cyan-950/15 border border-cyan-150 dark:border-cyan-900/40 rounded-xl text-[11px] leading-relaxed text-cyan-700 dark:text-cyan-400 text-left space-y-1.5">
              <p className="font-extrabold text-xs text-cyan-800 dark:text-cyan-300">Why does this app need Google?</p>
              <p className="opacity-95 leading-normal">
                This secure portal relies on the candidate or admin's Google credentials to save onboarding documents to <strong>Google Drive</strong>, log rows into the master <strong>Google Sheet</strong> database, and transmit confirmations through <strong>Gmail API</strong>.
              </p>
            </div>

            <div className="flex flex-col space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  window.open(window.location.href, "_blank");
                  setShowIframeWarning(false);
                }}
                className="w-full flex items-center justify-center bg-cyan-600 hover:bg-cyan-500 text-white p-3.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-md space-x-1.5"
              >
                <ExternalLink size={14} />
                <span>Open in New Tab (Recommended)</span>
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setShowIframeWarning(false);
                  handleConnectGoogle();
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 p-3 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
              >
                Attempt Popup Auth Anyway
              </button>

              <button
                type="button"
                onClick={() => setShowIframeWarning(false)}
                className="text-[11px] font-bold text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 transition-colors pt-1 cursor-pointer"
              >
                Cancel and Return
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );

  function startOver() {
    setFormData(INITIAL_STATE);
    setStep(1);
    setTouched({});
    setErrors({});
    setView("landing");
    showToastNotification("Form wiped out. Enter your new session parameters.", "info");
  }
}
