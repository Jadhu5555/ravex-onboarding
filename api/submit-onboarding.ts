import { IncomingMessage, ServerResponse } from "http";
import { google } from "googleapis";
import Busboy from "busboy";
import { Readable } from "stream";

// Disable default bodyParser to allow streams (multipart/form-data)
export const config = {
  api: {
    bodyParser: false,
  },
};

interface ParsedForm {
  fields: Record<string, string>;
  files: Record<
    string,
    {
      buffer: Buffer;
      filename: string;
      mimeType: string;
    }
  >;
}

const parseMultipartForm = (req: IncomingMessage): Promise<ParsedForm> => {
  return new Promise((resolve, reject) => {
    const busboy = Busboy({ headers: req.headers });
    const fields: Record<string, string> = {};
    const files: Record<
      string,
      { buffer: Buffer; filename: string; mimeType: string }
    > = {};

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

export default async function handler(req: any, res: any) {
  // Handle CORS standard setup
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: `Method ${req.method} not allowed` });
    return;
  }

  try {
    // 1. Parsing Form Data
    const { fields, files } = await parseMultipartForm(req);

    // 2. Input Validation
    const requiredFields = [
      "fullName",
      "email",
      "phone",
      "residentialAddress",
      "preferredDuration",
      "declaration",
    ];

    const missingFields = requiredFields.filter((f) => !fields[f]);
    if (missingFields.length > 0) {
      res.status(400).json({
        error: `Missing required form fields: ${missingFields.join(", ")}`,
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(fields.email)) {
      res.status(400).json({ error: "Invalid email address format" });
      return;
    }

    // 3. File Validation (Aadhaar, Educational Docs, Passport Photo are required)
    const requiredFiles = ["aadhaarCard", "educationalDocuments", "passportPhoto"];
    const missingFiles = requiredFiles.filter((f) => !files[f] || files[f].buffer.length === 0);
    if (missingFiles.length > 0) {
      res.status(400).json({
        error: `Missing required documents: ${missingFiles.join(", ")}`,
      });
      return;
    }

    // Allowed types: image or pdf
    const allowedMimeTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    // File type and size validations (Max 10MB)
    const MAX_FILE_SIZE_B = 10 * 1024 * 1024; // 10MB
    for (const [key, file] of Object.entries(files)) {
      if (!allowedMimeTypes.includes(file.mimeType.toLowerCase())) {
        res.status(400).json({
          error: `Unacceptable file type for '${key}'. Supported formats: PDF, PNG, JPG, WEBP.`,
        });
        return;
      }
      if (file.buffer.length > MAX_FILE_SIZE_B) {
        res.status(400).json({
          error: `Document scale validation: '${key}' exceeds 10MB file size limit.`,
        });
        return;
      }
    }

    // 4. Resolve environment credentials
    const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY;
    const driveFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    const sheetId = process.env.GOOGLE_SHEET_ID;

    if (!clientEmail || !privateKey || !driveFolderId || !sheetId) {
      res.status(500).json({
        error: "Google integration configs are missing on the production environment variables.",
      });
      return;
    }

    // Authenticate with Google
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey.replace(/\\n/g, "\n"),
      },
      scopes: [
        "https://www.googleapis.com/auth/drive",
        "https://www.googleapis.com/auth/spreadsheets",
      ],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const drive = google.drive({ version: "v3", auth });

    // 5. Generate Enrollment ID sequentially from Sheet
    let rowCount = 0;
    try {
      const getResponse = await sheets.spreadsheets.values.get({
        spreadsheetId: sheetId,
        range: "Sheet1!A2:A",
      });
      if (getResponse.data.values) {
        rowCount = getResponse.data.values.length;
      }
    } catch (sheetErr: any) {
      console.warn("Retreiving row count failed, fallback to 0 count:", sheetErr.message || sheetErr);
    }

    const currentYear = new Date().getFullYear();
    const formattedSeq = String(rowCount + 1).padStart(4, "0");
    const enrollmentId = `RVX-${currentYear}-${formattedSeq}`;

    // 6. Create Google Drive subfolder inside parents directory
    const formattedDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).replace(/\//g, "-");

    const folderName = `RAVEX Onboarding/${fields.fullName}-${formattedDate}`;
    
    let subFolderId = "";
    try {
      const createFolderRes = await drive.files.create({
        requestBody: {
          name: folderName,
          mimeType: "application/vnd.google-apps.folder",
          parents: [driveFolderId],
        },
        fields: "id",
      });
      subFolderId = createFolderRes.data.id || "";
    } catch (driveFoldErr: any) {
      throw new Error(`Google Drive category creation failed: ${driveFoldErr.message || driveFoldErr}`);
    }

    // 7. Upload all available documents into Google Drive subfolder
    const fileUrls: Record<string, string> = {
      aadhaarCard: "",
      panCard: "",
      educationalDocuments: "",
      passportPhoto: "",
    };

    const friendlyLabels: Record<string, string> = {
      aadhaarCard: "Aadhaar Card",
      panCard: "PAN Card",
      educationalDocuments: "Educational Documents",
      passportPhoto: "Passport Photo",
    };

    for (const [key, file] of Object.entries(files)) {
      const ext = file.filename.split(".").pop() || "pdf";
      const customizedName = `${enrollmentId} - ${friendlyLabels[key] || key}.${ext}`;

      try {
        const createRes = await drive.files.create({
          requestBody: {
            name: customizedName,
            parents: [subFolderId],
          },
          media: {
            mimeType: file.mimeType,
            body: Readable.from(file.buffer),
          },
          fields: "id, webViewLink",
        });

        const fileId = createRes.data.id;
        
        // Share file permissions so links can be viewed by anyone with credentials
        if (fileId) {
          try {
            await drive.permissions.create({
              fileId,
              requestBody: {
                role: "reader",
                type: "anyone",
              },
            });
          } catch (permErr: any) {
            console.warn(`Permission setup skipped for file '${customizedName}':`, permErr.message || permErr);
          }
        }

        fileUrls[key] = createRes.data.webViewLink || `https://drive.google.com/file/d/${fileId}/view`;
      } catch (uploadErr: any) {
        throw new Error(`Failed to transmit form document '${key}': ${uploadErr.message || uploadErr}`);
      }
    }

    // 8. Append record row to Google Spreadsheet
    const appendValues = [
      new Date().toISOString(),
      enrollmentId,
      fields.fullName,
      fields.email,
      fields.phone,
      fields.residentialAddress,
      fields.preferredDuration,
      fileUrls.aadhaarCard || "N/A",
      fileUrls.panCard || "Optional/None",
      fileUrls.educationalDocuments || "N/A",
      fileUrls.passportPhoto || "N/A",
      fields.declaration || "Accepted",
      fields.accountHolderName || "N/A",
      fields.accountNumber || "N/A",
      fields.ifscCode || "N/A",
      fields.bankName || "N/A",
    ];

    try {
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: "Sheet1!A1:P1",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [appendValues],
        },
      });
    } catch (sheetAppendErr: any) {
      throw new Error(`Google Spreadsheet database mapping failed: ${sheetAppendErr.message || sheetAppendErr}`);
    }

    // 9. Successfully completed
    res.status(200).json({
      success: true,
      enrollmentId,
    });
  } catch (err: any) {
    console.error("Critical submission flow exception:", err);
    res.status(500).json({ error: err.message || "Failed processing submission pipelines" });
  }
}
