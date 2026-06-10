import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import Busboy from "busboy";

const app = express();
const PORT = 3000;

// Middleware to parse incoming request bodies with sufficient limits for files
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Serve local upload files with static routing
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express.static(uploadsDir));

const tokenFilePath = path.join(process.cwd(), "admin-token.json");
const workspaceConfigPath = path.join(process.cwd(), "workspace-config.json");
const localDbPath = path.join(process.cwd(), "local-applicants.json");

// Helper to load present local submissions
function getLocalApplicants() {
  if (fs.existsSync(localDbPath)) {
    try {
      return JSON.parse(fs.readFileSync(localDbPath, "utf-8"));
    } catch (e) {
      return [];
    }
  }
  return [];
}

// Helper to save a single local submission
function saveLocalApplicant(applicant: any) {
  const list = getLocalApplicants();
  list.push(applicant);
  fs.writeFileSync(localDbPath, JSON.stringify(list, null, 2), "utf-8");
}

// Helper to save current Google Auth admin credentials
function saveAdminToken(token: string, email: string) {
  fs.writeFileSync(
    tokenFilePath,
    JSON.stringify({ token, email, timestamp: Date.now() }),
    "utf-8"
  );
}

// Helper to get present admin credentials
function getAdminToken() {
  if (fs.existsSync(tokenFilePath)) {
    try {
      return JSON.parse(fs.readFileSync(tokenFilePath, "utf-8"));
    } catch (e) {
      return null;
    }
  }
  return null;
}

// Helper to remove admin Google credentials
function clearSavedAdminToken() {
  if (fs.existsSync(tokenFilePath)) {
    try {
      fs.unlinkSync(tokenFilePath);
    } catch (e) {
      console.error("Failed to delete admin token file:", e);
    }
  }
}

// ------------------------------------------------------------------------
// SECURE WORKSPACE INFRASTRUCTURE SETUP (GOOGLE DRIVE + SHEETS DIRECTORY)
// ------------------------------------------------------------------------
async function getOrSetupWorkspace(token: string) {
  let sheetId = "";
  let folderId = "";

  if (fs.existsSync(workspaceConfigPath)) {
    try {
      const config = JSON.parse(fs.readFileSync(workspaceConfigPath, "utf-8"));
      sheetId = config.spreadsheetId;
      folderId = config.parentFolderId;

      // Verify spreadsheet and folder both exist
      const sheetCheck = await fetch(`https://www.googleapis.com/drive/v3/files/${sheetId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const folderCheck = await fetch(`https://www.googleapis.com/drive/v3/files/${folderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (sheetCheck.ok && folderCheck.ok) {
        return { spreadsheetId: sheetId, parentFolderId: folderId };
      }
    } catch (e) {
      console.warn("Workspace verification exception occurred, recreating...", e);
    }
  }

  // Find or create master Google Drive directory
  const folderSearchUrl = `https://www.googleapis.com/drive/v3/files?q=name='Ravex Web Solutions Onboarding Documents' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const folderSearchRes = await fetch(folderSearchUrl, { headers: { Authorization: `Bearer ${token}` } });
  if (folderSearchRes.ok) {
    const list = await folderSearchRes.json();
    if (list.files && list.files.length > 0) {
      folderId = list.files[0].id;
    }
  }

  if (!folderId) {
    const createFolderRes = await fetch("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Ravex Web Solutions Onboarding Documents",
        mimeType: "application/vnd.google-apps.folder"
      })
    });
    if (!createFolderRes.ok) {
      throw new Error(`Google Drive folder creation failed: ${await createFolderRes.text()}`);
    }
    const data = await createFolderRes.json();
    folderId = data.id;
  }

  // Find or create master Google Sheets Database
  const sheetSearchUrl = `https://www.googleapis.com/drive/v3/files?q=name='Ravex Web Solutions Onboarding Directory' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`;
  const sheetSearchRes = await fetch(sheetSearchUrl, { headers: { Authorization: `Bearer ${token}` } });
  if (sheetSearchRes.ok) {
    const list = await sheetSearchRes.json();
    if (list.files && list.files.length > 0) {
      sheetId = list.files[0].id;
    }
  }

  if (!sheetId) {
    const createSheetRes = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        properties: {
          title: "Ravex Web Solutions Onboarding Directory"
        }
      })
    });
    if (!createSheetRes.ok) {
      throw new Error(`Google Sheets creation failed: ${await createSheetRes.text()}`);
    }
    const data = await createSheetRes.json();
    sheetId = data.spreadsheetId;

    // Write Sheets Headers
    const cols = [
      "Timestamp",
      "Registration ID",
      "Full Name",
      "Email",
      "Mobile Number",
      "Address",
      "Preferred Placement Duration",
      "Aadhaar File Link",
      "PAN File Link",
      "Educational Document Link",
      "Passport Photo Link",
      "Declaration Status",
      "Account Holder Name",
      "Account Number",
      "IFSC Code",
      "Bank Name"
    ];

    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/Sheet1!A1:P1?valueInputOption=RAW`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        values: [cols]
      })
    });
  }

  // Persist config state
  fs.writeFileSync(
    workspaceConfigPath,
    JSON.stringify({ spreadsheetId: sheetId, parentFolderId: folderId }),
    "utf-8"
  );

  return { spreadsheetId: sheetId, parentFolderId: folderId };
}

// ------------------------------------------------------------------------
// CREATE CANDIDATE SUB-FOLDER UNDER MASTER DIRECTORY
// ------------------------------------------------------------------------
async function createApplicantFolderServer(token: string, parentFolderId: string, fullName: string) {
  const formattedDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).replace(/\//g, "-");

  const folderName = `${fullName} - ${formattedDate}`;

  const res = await fetch("https://www.googleapis.com/drive/v3/files", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: folderName,
      mimeType: "application/vnd.google-apps.folder",
      parents: [parentFolderId]
    })
  });

  if (!res.ok) {
    throw new Error(`Failed establishing applicant-specific Drive subfolder: ${await res.text()}`);
  }

  const folderData = await res.json();
  return folderData.id;
}

// ------------------------------------------------------------------------
// SECURE FILE UPLOADS DIRECT TO GOOGLE DRIVE FROM BASE64 PLUGINS
// ------------------------------------------------------------------------
async function uploadFileToFolderServer(
  token: string,
  folderId: string,
  customName: string,
  filePayload: { base64: string; name: string; type: string }
) {
  const { base64, name, type } = filePayload;

  const boundary = "ravex_upload_boundary";
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelim = `\r\n--${boundary}--`;

  const fileExtension = name.split(".").pop() || "";
  const finalFileName = `${customName}.${fileExtension}`;
  const contentType = type || "application/octet-stream";

  const metadata = {
    name: finalFileName,
    mimeType: contentType,
    parents: [folderId]
  };

  const multipartBody =
    delimiter +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata) +
    delimiter +
    "Content-Transfer-Encoding: base64\r\n" +
    `Content-Type: ${contentType}\r\n\r\n` +
    base64 +
    closeDelim;

  const response = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body: multipartBody
    }
  );

  if (!response.ok) {
    throw new Error(`Upload failed for ${customName}: ${await response.text()}`);
  }

  const data = await response.json();
  return data.webViewLink || data.alternateLink || `https://drive.google.com/open?id=${data.id}`;
}

// ------------------------------------------------------------------------
// WRITE DATA ROW TO GOOGLE SHEETS
// ------------------------------------------------------------------------
async function saveOnboardingRecordServer(
  token: string,
  spreadsheetId: string,
  regId: string,
  onboarding: any,
  fileLinks: {
    aadhaarCard: string;
    panCard: string;
    educationalDocuments: string;
    passportPhoto: string;
  }
) {
  const timestamp = new Date().toISOString();

  const values = [
    [
      timestamp,
      regId,
      onboarding.fullName,
      onboarding.email,
      onboarding.phone,
      onboarding.residentialAddress,
      onboarding.preferredDuration,
      fileLinks.aadhaarCard || "N/A",
      fileLinks.panCard || "Optional/None",
      fileLinks.educationalDocuments || "N/A",
      fileLinks.passportPhoto || "N/A",
      onboarding.declaration,
      onboarding.bankDetails?.accountHolderName || "N/A",
      onboarding.bankDetails?.accountNumber || "N/A",
      onboarding.bankDetails?.ifscCode || "N/A",
      onboarding.bankDetails?.bankName || "N/A"
    ]
  ];

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ values })
    }
  );

  if (!res.ok) {
    throw new Error(`Google Sheets appending error: ${await res.text()}`);
  }

  return await res.json();
}

// ------------------------------------------------------------------------
// TRANSMIT CONFIRMATION AND NOTIFICATION EMAILS THROUGH ADMIN GMAIL NODE
// ------------------------------------------------------------------------
async function transmitEmailServer(token: string, toEmail: string, subject: string, htmlContent: string) {
  const messageLines = [
    `To: ${toEmail}`,
    `Subject: ${subject}`,
    `Content-Type: text/html; charset=utf-8`,
    `MIME-Version: 1.0`,
    ``,
    htmlContent
  ];

  const emailRaw = messageLines.join("\r\n");

  const encodedEmail = Buffer.from(emailRaw, "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ raw: encodedEmail })
  });

  if (!response.ok) {
    console.error(`Gmail API raw email sending failed to ${toEmail}:`, await response.text());
  }
}

async function sendTransactionEmailsServer(
  token: string,
  regId: string,
  onboarding: any,
  fileLinks: {
    aadhaarCard: string;
    panCard: string;
    educationalDocuments: string;
    passportPhoto: string;
  },
  adminEmail: string
) {
  const candidateMail = onboarding.email;
  const candidateSubject = `Confirmation: Ravex Web Solutions Onboarding Registration [${regId}]`;
  const candidateBodyHtml = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
      <div style="background-color: #0f172a; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h2 style="color: #22d3ee; margin: 0; font-weight: 800; letter-spacing: 0.5px;">RAVEX WEB SOLUTIONS</h2>
        <p style="color: #94a3b8; font-size: 13px; margin: 5px 0 0 0;">Candidate Onboarding Confirmation</p>
      </div>
      <div style="padding: 24px 20px;">
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">Dear <strong>${onboarding.fullName}</strong>,</p>
        <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">Thank you for completing the secure onboarding registration pipeline. Your credentials have been registered successfully, and documentation has been archived under our secure security custody folders.</p>
        
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <h4 style="margin: 0 0 10px 0; font-size: 12px; color: #0284c7; text-transform: uppercase; letter-spacing: 1px;">Onboarding Dossier Keys</h4>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 4px 0; color: #64748b; width: 45%;">Registration ID:</td>
              <td style="padding: 4px 0; font-weight: bold; color: #0f172a;">${regId}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Requested Duration:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.preferredDuration}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Registered Email:</td>
              <td style="padding: 4px 0; font-weight: bold;">${candidateMail}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Verification Status:</td>
              <td style="padding: 4px 0; color: #059669; font-weight: bold;">PENDING SCREENING</td>
            </tr>
          </table>
        </div>

        <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px 0;">Our human resources credentialing team will evaluate your uploaded documents. Should any additional verifications be needed, we shall notify you on this email address.</p>
        
        <p style="font-size: 13px; color: #94a3b8; font-style: italic; border-top: 1px solid #f1f5f9; padding-top: 16px; margin: 0;">This is an automated communication dispatched from the Ravex Web Solutions HR automation platform.</p>
      </div>
    </div>
  `;

  const adminSubject = `[URGENT SCREENING] New Onboarding Submission - ${onboarding.fullName} [${regId}]`;
  const adminBodyHtml = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
       <div style="background-color: #0284c7; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h2 style="color: #ffffff; margin: 0; font-weight: 800;">ADMIN NOTIFICATION</h2>
        <p style="color: #e0f2fe; font-size: 13px; margin: 5px 0 0 0;">New Onboarding Registrant Logged</p>
      </div>
      <div style="padding: 24px 20px;">
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">Hi Admin,</p>
        <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">An onboarding and credential package has been submitted on the portal for screening. All legal records and physical files have been saved to Google Sheets and Google Drive.</p>
        
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <h4 style="margin: 0 0 10px 0; font-size: 12px; color: #0284c7; text-transform: uppercase;">Applicant Demographics</h4>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 4px 0; color: #64748b; width: 45%;">Full Name:</td>
              <td style="padding: 4px 0; font-weight: bold; color: #0f172a;">${onboarding.fullName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Registration ID:</td>
              <td style="padding: 4px 0; font-weight: bold; color: #0b2545;">${regId}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Email Address:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.email}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Mobile Number:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.phone}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Address:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.residentialAddress}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Duration Option Chosen:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.preferredDuration}</td>
            </tr>
          </table>
        </div>

        <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <h4 style="margin: 0 0 10px 0; font-size: 12px; color: #15803d; text-transform: uppercase;">Accompanying Documents (Google Drive)</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 13px; line-height: 1.8;">
            <li>Aadhaar Card Proof: <a href="${fileLinks.aadhaarCard}" target="_blank" style="color: #0284c7; font-weight: bold;">View Aadhaar Link</a></li>
            <li>PAN Card Proof: ${fileLinks.panCard !== "Optional/None" ? `<a href="${fileLinks.panCard}" target="_blank" style="color: #0284c7; font-weight: bold;">View PAN Link</a>` : `<em>Not Provided (Skipped)</em>`}</li>
            <li>Educational Sheets: <a href="${fileLinks.educationalDocuments}" target="_blank" style="color: #0284c7; font-weight: bold;">View Education PDF</a></li>
            <li>Portrait Photo: <a href="${fileLinks.passportPhoto}" target="_blank" style="color: #0284c7; font-weight: bold;">View Photograph</a></li>
          </ul>
        </div>

        <div style="background-color: #fbfbfe; border: 1px solid #e0e0f0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <h4 style="margin: 0 0 10px 0; font-size: 12px; color: #4338ca; text-transform: uppercase;">Bank Accounts parameters (Optional Section)</h4>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 4px 0; color: #64748b; width: 45%;">Holder Name:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.bankDetails?.accountHolderName || "Skipped"}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Account Number:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.bankDetails?.accountNumber || "Skipped"}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">IFSC Code:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.bankDetails?.ifscCode || "Skipped"}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Bank Name:</td>
              <td style="padding: 4px 0; font-weight: bold;">${onboarding.bankDetails?.bankName || "Skipped"}</td>
            </tr>
          </table>
        </div>

        <p style="font-size: 14px; color: #475569; margin: 0 0 20px 0;">All audit logs have been validated and transaction is recorded.</p>
        <p style="font-size: 13px; color: #94a3b8; font-style: italic; border-top: 1px solid #f1f5f9; padding-top: 10px; margin: 0;">Ravex Web Solutions HR Automators</p>
      </div>
    </div>
  `;

  // Send Candidate Confirmation Email
  await transmitEmailServer(token, candidateMail, candidateSubject, candidateBodyHtml);

  // Send Admin Notification Email
  if (adminEmail) {
    await transmitEmailServer(token, adminEmail, adminSubject, adminBodyHtml);
  }
}

// ------------------------------------------------------------------------
// EXPOSED API ENDPOINTS FOR FRONTEND INTEGRATION
// ------------------------------------------------------------------------

// Secure API endpoint for checking admin password without exposing it to client code
app.post("/api/verify-password", (req, res) => {
  const { password } = req.body;
  const expectedPassword = process.env.ADMIN_PASSWORD || "RavexAdmin2026!";
  if (password === expectedPassword) {
    return res.json({ success: true });
  }
  return res.status(401).json({ error: "Invalid administrative password" });
});

// Endpoint to retrieve admin Google Link status
app.get("/api/admin-status", async (req, res) => {
  const adminData = getAdminToken();
  if (!adminData || !adminData.token) {
    return res.json({ connected: false, email: null });
  }

  try {
    const checkRes = await fetch(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${adminData.token}`
    );
    if (!checkRes.ok) {
      return res.json({
        connected: true,
        expired: true,
        email: adminData.email,
        error: "Sync Session Expired. Google integration requires admin refresh inside the dashboard."
      });
    }
    return res.json({
      connected: true,
      expired: false,
      email: adminData.email
    });
  } catch (err: any) {
    return res.json({
      connected: true,
      expired: true,
      email: adminData.email,
      error: "Error verifying sync token: Connection to Google timing out."
    });
  }
});

// Endpoint to register the admin Google access token in memory/file storage
app.post("/api/save-admin-token", (req, res) => {
  const { token, email } = req.body;
  if (!token || !email) {
    return res.status(400).json({ error: "Required parameters 'token' and 'email' are missing." });
  }
  saveAdminToken(token, email);
  return res.json({ success: true, email });
});

// Endpoint to disconnect the admin's saved Google details
app.post("/api/disconnect-admin-token", (req, res) => {
  clearSavedAdminToken();
  return res.json({ success: true });
});

// Endpoint to read candidates database directly from Google Sheet (called by Admin Dashboard)
app.get("/api/applicants", async (req, res) => {
  const adminData = getAdminToken();
  const localApplicants = getLocalApplicants();

  if (!adminData || !adminData.token) {
    // If no Google configuration, return local database records directly
    return res.json({ applicants: localApplicants, source: "local" });
  }

  try {
    const ws = await getOrSetupWorkspace(adminData.token);
    const googleRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${ws.spreadsheetId}/values/Sheet1!A2:P1000`,
      {
        headers: { Authorization: `Bearer ${adminData.token}` }
      }
    );

    if (!googleRes.ok) {
      return res.json({ applicants: localApplicants, source: "local", warning: "Google sheet offline. Viewing local submissions." });
    }

    const data = await googleRes.json();
    if (!data.values || data.values.length === 0) {
      return res.json({ applicants: localApplicants, source: "local" });
    }

    // Map sheets array rows directly to our standardized JSON schema
    const googleApplicants = data.values.map((row: any[]) => ({
      timestamp: row[0] || "",
      regId: row[1] || "",
      fullName: row[2] || "",
      email: row[3] || "",
      phone: row[4] || "",
      address: row[5] || "",
      preferredDuration: row[6] || "",
      aadhaarLink: row[7] || "",
      panLink: row[8] || "",
      educationalDocumentsLink: row[9] || "",
      passportPhotoLink: row[10] || "",
      declarationStatus: row[11] || "",
      accountHolderName: row[12] || "",
      accountNumber: row[13] || "",
      ifscCode: row[14] || "",
      bankName: row[15] || ""
    }));

    // Merge both databases, preferring any synchronized spreadsheet links or newly received rows
    const uniqueMap = new Map<string, any>();
    localApplicants.forEach((item: any) => uniqueMap.set(item.regId, item));
    googleApplicants.forEach((item: any) => uniqueMap.set(item.regId, item));

    const merged = Array.from(uniqueMap.values());
    merged.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return res.json({ applicants: merged, source: "google" });
  } catch (err: any) {
    console.error("fetch applicants server-side error:", err);
    return res.json({ applicants: localApplicants, source: "local", warning: "Fetch timed out. Viewing local submissions." });
  }
});

// ------------------------------------------------------------------------
// PUBLIC ENDPOINT FOR ENTIRE CANDIDATE ONBOARDING PROCESS (FULLY ACCESSIBLE)
// ------------------------------------------------------------------------
interface LocalParsedForm {
  fields: Record<string, string>;
  files: Record<string, { buffer: Buffer; filename: string; mimeType: string }>;
}

const parseMultipartFormLocal = (req: express.Request): Promise<LocalParsedForm> => {
  return new Promise((resolve, reject) => {
    const busboy = Busboy({ headers: req.headers });
    const fields: Record<string, string> = {};
    const files: Record<string, { buffer: Buffer; filename: string; mimeType: string }> = {};
    const activeUploads: Promise<void>[] = [];

    busboy.on("file", (name, fileStream, info) => {
      const { filename, mimeType } = info;
      const chunks: Buffer[] = [];
      const filePromise = new Promise<void>((fileResolve) => {
        fileStream.on("data", (data) => {
          chunks.push(data);
        });
        fileStream.on("end", () => {
          files[name] = {
            buffer: Buffer.concat(chunks),
            filename,
            mimeType,
          };
          fileResolve();
        });
      });
      activeUploads.push(filePromise);
    });

    busboy.on("field", (name, val) => {
      fields[name] = val;
    });

    busboy.on("finish", async () => {
      try {
        await Promise.all(activeUploads);
        resolve({ fields, files });
      } catch (err) {
        reject(err);
      }
    });

    busboy.on("error", (err) => {
      reject(err);
    });

    req.pipe(busboy);
  });
};

app.post("/api/submit-onboarding", async (req, res) => {
  try {
    const { fields, files } = await parseMultipartFormLocal(req);

    if (!fields || !fields.fullName || !fields.email) {
      return res.status(400).json({ error: "Required fields in onboarding data are missing." });
    }

    const onboarding = {
      fullName: fields.fullName,
      email: fields.email,
      phone: fields.phone || "",
      residentialAddress: fields.residentialAddress || "",
      preferredDuration: fields.preferredDuration || "",
      declaration: fields.declaration || "Accepted",
      bankDetails: {
        accountHolderName: fields.accountHolderName || "",
        accountNumber: fields.accountNumber || "",
        ifscCode: fields.ifscCode || "",
        bankName: fields.bankName || ""
      }
    };

    // 1. Assign unique Registration ID upfront
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const uniqueId = `RVX-2026-${randomSuffix}`;

    // 2. Prepare local files directory & save files internally
    const finalLinks: Record<string, string> = {
      aadhaarCard: "",
      panCard: "",
      educationalDocuments: "",
      passportPhoto: ""
    };

    const friendlyLabels: Record<string, string> = {
      aadhaarCard: "Aadhaar Card Proof",
      panCard: "PAN Card Proof",
      educationalDocuments: "Educational Certificates",
      passportPhoto: "Portrait Photograph"
    };

    for (const [key, file] of Object.entries(files)) {
      if (!file || !file.buffer) continue;
      try {
        const ext = file.filename.split(".").pop() || "png";
        const localFileName = `${uniqueId}-${key}.${ext}`;
        fs.writeFileSync(path.join(uploadsDir, localFileName), file.buffer);
        finalLinks[key] = `/uploads/${localFileName}`;
      } catch (saveErr) {
        console.error(`Local upload save failed for ${key}:`, saveErr);
        finalLinks[key] = `/uploads/fallback-placeholder.png`;
      }
    }

    // 3. Save submission into master local JSON backup
    const localRecord = {
      timestamp: new Date().toISOString(),
      regId: uniqueId,
      fullName: onboarding.fullName,
      email: onboarding.email,
      phone: onboarding.phone,
      address: onboarding.residentialAddress,
      preferredDuration: onboarding.preferredDuration,
      aadhaarLink: finalLinks.aadhaarCard,
      panLink: finalLinks.panCard || "Optional/None",
      educationalDocumentsLink: finalLinks.educationalDocuments,
      passportPhotoLink: finalLinks.passportPhoto,
      declarationStatus: onboarding.declaration,
      accountHolderName: onboarding.bankDetails?.accountHolderName || "N/A",
      accountNumber: onboarding.bankDetails?.accountNumber || "N/A",
      ifscCode: onboarding.bankDetails?.ifscCode || "N/A",
      bankName: onboarding.bankDetails?.bankName || "N/A"
    };

    saveLocalApplicant(localRecord);

    // Retrieve admin Google token
    const adminData = getAdminToken();

    // If credentials exist, synchronously sync to Google Sheets + Google Drive + Email alerts
    if (adminData && adminData.token) {
      const token = adminData.token;
      try {
        // Setup folders and sheets on admin's connected account
        const ws = await getOrSetupWorkspace(token);

        // Create Candidate storage subfolder under parent Drive directory
        const folderId = await createApplicantFolderServer(token, ws.parentFolderId, onboarding.fullName);

        // Upload attached files to Google Drive
        for (const [key, file] of Object.entries(files)) {
          if (!file || !file.buffer) continue;
          const payload = {
            base64: file.buffer.toString("base64"),
            name: file.filename,
            type: file.mimeType
          };
          const gLink = await uploadFileToFolderServer(token, folderId, friendlyLabels[key] || key, payload);
          finalLinks[key] = gLink;
        }

        // Append candidate row to Master Google Spreadsheet
        await saveOnboardingRecordServer(token, ws.spreadsheetId, uniqueId, onboarding, {
          aadhaarCard: finalLinks.aadhaarCard,
          panCard: finalLinks.panCard,
          educationalDocuments: finalLinks.educationalDocuments,
          passportPhoto: finalLinks.passportPhoto
        });

        // Transmit emails (Confirmation to candidate and Admin notice to admin email)
        await sendTransactionEmailsServer(
          token,
          uniqueId,
          onboarding,
          {
            aadhaarCard: finalLinks.aadhaarCard,
            panCard: finalLinks.panCard,
            educationalDocuments: finalLinks.educationalDocuments,
            passportPhoto: finalLinks.passportPhoto
          },
          adminData.email
        );

        // Update local storage record with Google Drive URLs
        const list = getLocalApplicants();
        const idx = list.findIndex((x: any) => x.regId === uniqueId);
        if (idx !== -1) {
          list[idx].aadhaarLink = finalLinks.aadhaarCard;
          list[idx].panLink = finalLinks.panCard || "Optional/None";
          list[idx].educationalDocumentsLink = finalLinks.educationalDocuments;
          list[idx].passportPhotoLink = finalLinks.passportPhoto;
          fs.writeFileSync(localDbPath, JSON.stringify(list, null, 2), "utf-8");
        }
      } catch (gErr: any) {
        console.warn("Submissions saved locally but Google Cloud sync failed:", gErr.message || gErr);
      }
    } else {
      console.log(`Onboarding registered locally as ID '${uniqueId}'. Google Account sync is currently inactive.`);
    }

    return res.json({ success: true, registrationId: uniqueId });
  } catch (parseError: any) {
    console.error("Local submission parsing error:", parseError);
    return res.status(500).json({ error: "Failed to parse local multipart request." });
  }
});


// Old proxy email endpoint kept for fallback backwards compatibility
app.post("/api/send-email", async (req, res) => {
  const { token, toEmail, subject, htmlContent } = req.body;

  if (!token || !toEmail || !subject || !htmlContent) {
    return res.status(400).json({ error: "Missing required parameters: token, toEmail, subject, and htmlContent are required." });
  }

  try {
    await transmitEmailServer(token, toEmail, subject, htmlContent);
    return res.json({ success: true });
  } catch (err: any) {
    console.error("Internal mail delivery exception:", err);
    return res.status(500).json({ error: err.message || "Failed to route email through mail relay" });
  }
});

// Vite integration middleware setup and server startup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static assets from dist/ folder.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server launched successfully at http://0.0.0.0:${PORT}`);
  });
}

startServer();
