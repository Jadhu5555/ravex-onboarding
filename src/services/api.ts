/**
 * Service Layer for Onboarding REST API Integration
 * Handles submitting candidate onboarding dossiers directly to a production API endpoint.
 */

export interface OnboardingSubmitPayload {
  fullName: string;
  email: string;
  phone: string;
  residentialAddress: string;
  preferredDuration: string;
  declaration: string;
  bankDetails: {
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
  };
}

export const submitToApi = async (
  payload: OnboardingSubmitPayload,
  files: Record<string, File>
): Promise<{ success: boolean; registrationId?: string; message?: string }> => {
  const VITE_API_URL = (import.meta as any).env?.VITE_API_URL;

  if (!VITE_API_URL) {
    console.error("VITE_API_URL is not configured in the environment setup.");
    throw new Error(
      "The Onboarding API integration endpoint are not configured. Please define VITE_API_URL in your environment variables to run this pipeline."
    );
  }

  // Ensure trailing slash is handled gracefully
  const baseUrl = VITE_API_URL.endsWith("/") ? VITE_API_URL.slice(0, -1) : VITE_API_URL;
  const endpoint = `${baseUrl}/submit-onboarding`;

  // Create standard FormData payload
  const formData = new FormData();
  
  // Attach individual form elements
  formData.append("fullName", payload.fullName);
  formData.append("email", payload.email);
  formData.append("phone", payload.phone);
  formData.append("residentialAddress", payload.residentialAddress);
  formData.append("preferredDuration", payload.preferredDuration);
  formData.append("declaration", payload.declaration);

  // Attach optional banking details (subscribing elements directly)
  formData.append("accountHolderName", payload.bankDetails.accountHolderName || "");
  formData.append("accountNumber", payload.bankDetails.accountNumber || "");
  formData.append("ifscCode", payload.bankDetails.ifscCode || "");
  formData.append("bankName", payload.bankDetails.bankName || "");

  // Attach document files as individual parts
  if (files.aadhaarCard) {
    formData.append("aadhaarCard", files.aadhaarCard);
  }
  if (files.panCard) {
    formData.append("panCard", files.panCard);
  }
  if (files.educationalDocuments) {
    formData.append("educationalDocuments", files.educationalDocuments);
  }
  if (files.passportPhoto) {
    formData.append("passportPhoto", files.passportPhoto);
  }

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`The remote API endpoint responded with status code: ${response.status}`);
  }

  const textResponse = await response.text();
  let data: any = {};
  try {
    data = JSON.parse(textResponse);
  } catch {
    data = { message: textResponse };
  }

  return {
    success: true,
    registrationId: data.registrationId || data.id,
    message: data.message || "Onboarding record submitted successfully!"
  };
};
