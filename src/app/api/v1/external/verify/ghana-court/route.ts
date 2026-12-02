/**
 * External API: Ghana Court (GhaLII) Judgments Check
 * POST /api/v1/external/verify/ghana-court
 */

import { NextRequest } from "next/server";
import { processExternalApiRequest, generateVerificationId, formatDateForVerification } from "src/lib/externalApiHelpers";

export async function POST(req: NextRequest) {
  return processExternalApiRequest(req, "ghana_court", async (db, auth, body) => {
    const {
      candidateName,
      candidateDob,
      birthCity,
      requestingOrgName,
      candidateFatherName,
      candidateMotherName,
      candidateIsMarried,
      candidateHusbandName,
      gender,
      idProofType,
      idProofNumber,
      addresses
    } = body;

    if (!candidateName?.trim()) {
      return { data: { error: "candidateName is required" }, statusCode: 400 };
    }

    const orgName = auth.org.name;
    const finalId = await generateVerificationId(db, "GHA");

    await db.collection("verifications").insertOne({
      id: finalId,
      name: candidateName.trim(),
      email: "",
      orgName,
      requestingOrgName: requestingOrgName?.trim() || orgName,
      date: formatDateForVerification(),
      status: "Processing",
      verifier: "System",
      notes: "Ghana Court Check initiated via API. Querying GhaLII judicial database...",
      type: "ghana_court",
      candidateDob: candidateDob || "",
      birthCity: birthCity?.trim() || "",
      candidateFatherName: candidateFatherName?.trim() || "",
      candidateMotherName: candidateMotherName?.trim() || "",
      candidateIsMarried: !!candidateIsMarried,
      candidateHusbandName: candidateIsMarried ? (candidateHusbandName?.trim() || "") : "",
      gender: gender || "",
      idProofType: idProofType || "",
      idProofNumber: idProofNumber?.trim() || "",
      addresses: addresses || [],
      ghanaCourtStatus: "searching",
      ghanaCourtHasRecords: false,
      ghanaCourtResults: [],
      ghanaCourtTotalResults: 0,
      ghanaCourtCompletedAt: null,
      source: "api",
      createdAt: new Date().toISOString(),
    });

    // Fire-and-forget: trigger Ghana Court search in background
    const baseUrl = req.nextUrl.origin || process.env.NEXTAUTH_URL || "http://localhost:3000";
    fetch(`${baseUrl}/api/ghana-search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-api-key": process.env.NEXTAUTH_SECRET || "",
      },
      body: JSON.stringify({
        verificationId: finalId,
        candidateName: candidateName.trim(),
      }),
    }).catch((err) => {
      console.error(`[GHANA_COURT_API] Failed to trigger search for ${finalId}:`, err.message);
    });

    return {
      data: {
        success: true,
        requestId: finalId,
        status: "processing",
        message: "Ghana Court check initiated. Results will be available via the status endpoint.",
      },
    };
  });
}
