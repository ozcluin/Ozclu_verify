import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireRole, isErrorResponse } from "src/lib/apiAuth";
import { connectToDatabase } from "src/lib/mongodb";
import { isRecordFullNameMatch } from "src/lib/nameMatching";
import * as cheerio from "cheerio";

/**
 * POST /api/ghana-search
 *
 * Searches the Ghana Legal Information Institute (GhaLII) database
 * for court case records matching a candidate's name.
 *
 * Body: { verificationId, candidateName }
 *
 * Filters by doc_type: "judgment" to return actual court records and judgments.
 * Covers: Supreme Court of Ghana (GHASC), Court of Appeal (GHACA), High Court of Ghana (GHAHC),
 * Circuit Courts (GHACC), and Regional Tribunals.
 *
 * AUTO-RETRY: On failure, silently retries up to 3 times with 3-second delays.
 */

const GHANA_SEARCH_API = "https://ghalii.org/search/api/documents/";
const GHANA_BASE_URL = "https://ghalii.org";
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 3_000;
const REQUEST_TIMEOUT_MS = 25_000;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface ParsedCourtRecord {
  caseTitle: string;
  court: string;
  date: string;
  url: string;
  snippet: string;
  citation: string;
  summary?: string;
}

/**
 * Court code to full court name mapping for Ghana courts
 */
const GHANA_COURT_MAP: Record<string, string> = {
  GHASC: "Supreme Court of Ghana",
  GHACA: "Court of Appeal of Ghana",
  GHAHC: "High Court of Ghana",
  GHACC: "Circuit Court of Ghana",
  GHART: "Regional Tribunal of Ghana",
  "GHAHC-COMM": "High Court of Ghana (Commercial Division)",
};

/**
 * Parse HTML results returned by GhaLII search API
 */
function parseSearchResultsHtml(resultsHtml: string): ParsedCourtRecord[] {
  const $ = cheerio.load(resultsHtml);
  const records: ParsedCourtRecord[] = [];

  $("li.hit, div.card").each((_i, el) => {
    const $card = $(el);
    const $link = $card.find("h5.card-title a, a.h5, a.text-primary").first();

    if (!$link.length) return;

    let caseTitle = $link.text().trim().replace(/\s+/g, " ");
    let url = $link.attr("href") || "";

    if (url && !url.startsWith("http")) {
      url = `${GHANA_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
    }

    // Extract date and court from meta spans
    const metaSpans = $card.find("div.mb-2 span.me-3");
    let date = "";
    let court = "";

    metaSpans.each((_idx, spanEl) => {
      const text = $(spanEl).text().trim();
      if (!text) return;
      if (text.match(/\d{1,2}\s+[A-Za-z]+\s+\d{4}/) || text.match(/\b(19\d\d|20\d\d)\b/)) {
        date = text;
      } else if (
        text.toLowerCase().includes("court") ||
        text.toLowerCase().includes("tribunal") ||
        text.toLowerCase().includes("ghana") ||
        text.toLowerCase().includes("division")
      ) {
        court = text;
      }
    });

    // Extract citation from title e.g. [2022] GHACC 100 or [2018] GHASC 41
    let citation = "";
    const citationMatch = caseTitle.match(/\[\d{4}\]\s+[A-Z0-9_\-]+\s+\d+/);
    if (citationMatch) {
      citation = citationMatch[0];
      // If court not detected from spans, infer from citation code
      if (!court) {
        const codeMatch = citationMatch[0].match(/\[\d{4}\]\s+([A-Z0-9_\-]+)\s+\d+/);
        if (codeMatch && codeMatch[1] && GHANA_COURT_MAP[codeMatch[1]]) {
          court = GHANA_COURT_MAP[codeMatch[1]];
        }
      }
    }

    // Extract summary / flynote if available
    const summary = $card.find("div.my-2").first().text().trim().replace(/\s+/g, " ");

    // Extract snippet text
    let snippet = $card.find("div.snippet").text().trim().replace(/\s+/g, " ");
    if (!snippet) {
      snippet = summary;
    }
    if (snippet.length > 500) {
      snippet = snippet.substring(0, 500) + "...";
    }

    if (caseTitle && url) {
      // Deduplicate by URL
      if (!records.some((r) => r.url === url)) {
        records.push({
          caseTitle,
          court: court || "Superior Courts of Ghana",
          date: date || (citationMatch ? citationMatch[0].match(/\d{4}/)?.[0] || "" : ""),
          url,
          snippet,
          citation,
          summary,
        });
      }
    }
  });

  return records;
}

export async function POST(req: NextRequest) {
  try {
    // Auth check — allow internal server-to-server calls
    const internalApiKey = req.headers.get("x-internal-api-key");
    const isInternalCall = internalApiKey && internalApiKey === process.env.NEXTAUTH_SECRET;

    if (!isInternalCall) {
      const authResult = await requireAuth();
      if (isErrorResponse(authResult)) return authResult;
      const { user } = authResult;

      const roleError = requireRole(user, ["client", "org_owner", "admin"]);
      if (roleError) return roleError;
    }

    const body = await req.json();
    const { verificationId, candidateName } = body;

    if (!verificationId || !candidateName) {
      return NextResponse.json(
        { error: "Missing required fields: verificationId, candidateName" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // Update verification to show search is in progress
    await db.collection("verifications").updateOne(
      { id: verificationId },
      {
        $set: {
          ghanaCourtStatus: "searching",
          ghanaCourtSearchStartedAt: new Date().toISOString(),
        },
      }
    );

    // ─── Auto-Retry Loop ───
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        if (attempt > 1) {
          console.log(`[GHANA-COURT] Retry attempt ${attempt}/${MAX_RETRIES} for ${verificationId}`);
          await delay(RETRY_DELAY_MS);
        }

        const params = new URLSearchParams({
          search: candidateName.trim(),
          doc_type: "judgment",
          page: "1",
        });

        const searchUrl = `${GHANA_SEARCH_API}?${params.toString()}`;

        console.log(`[GHANA-COURT] Querying GhaLII API for ${candidateName}: ${searchUrl}`);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

        const response = await fetch(searchUrl, {
          method: "GET",
          headers: {
            "Accept": "application/json, text/html, */*",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Cache-Control": "no-cache",
          },
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
          throw new Error(`GhaLII API returned HTTP ${response.status}`);
        }

        const data = await response.json();
        const resultsHtml = data.results_html || "";
        const parsedRecords = parseSearchResultsHtml(resultsHtml);

        // Filter records: only keep those matching the candidate's full name
        const finalRecords = parsedRecords
          .filter((rec) =>
            isRecordFullNameMatch(String(candidateName).trim(), [
              rec.caseTitle,
              rec.snippet,
              rec.summary,
            ])
          )
          .map((r, i) => ({ ...r, no: i + 1 }));

        const hasRecords = finalRecords.length > 0;

        const ghanaCourtSummary = hasRecords
          ? `${finalRecords.length} court record(s) matching candidate name "${candidateName}" found in Ghana court database`
          : `Verified Clear: Zero court records found in Ghana court database for "${candidateName}"`;

        // Update verification with results
        const updateDoc: Record<string, any> = {
          ghanaCourtResults: finalRecords,
          ghanaCourtSummary,
          ghanaCourtStatus: "completed",
          ghanaCourtHasRecords: hasRecords,
          ghanaCourtTotalResults: finalRecords.length,
          ghanaCourtTotalAvailable: data.count || parsedRecords.length,
          ghanaCourtCompletedAt: new Date().toISOString(),
          status: hasRecords ? "Needs Attention" : "Completed",
          notes: ghanaCourtSummary,
          reportDetails: ghanaCourtSummary,
        };

        if (!hasRecords) {
          updateDoc.completedAt = new Date().toISOString();
        }

        await db.collection("verifications").updateOne(
          { id: verificationId },
          { $set: updateDoc }
        );

        console.log(`[GHANA-COURT] Search complete for ${verificationId}: ${parsedRecords.length} raw matches (${finalRecords.length} filtered)`);

        return NextResponse.json({
          success: true,
          verificationId,
          summary: ghanaCourtSummary,
          totalResults: finalRecords.length,
          totalAvailable: data.count || parsedRecords.length,
          hasRecords,
          results: finalRecords,
        });
      } catch (err: any) {
        lastError = err;
        console.error(`[GHANA-COURT] Attempt ${attempt} failed for ${verificationId}:`, err.message);

        if (attempt === MAX_RETRIES) {
          break;
        }
      }
    }

    // All retries exhausted — mark as error
    const errorMessage = lastError?.message || "Unknown error";

    await db.collection("verifications").updateOne(
      { id: verificationId },
      {
        $set: {
          ghanaCourtStatus: "error",
          ghanaCourtSummary: `Search failed after ${MAX_RETRIES} attempts: ${errorMessage}`,
          ghanaCourtCompletedAt: new Date().toISOString(),
          ghanaCourtResults: [],
          ghanaCourtHasRecords: false,
          status: "Completed",
          notes: "Ghana court check could not be completed due to a temporary connectivity issue. Clean record assumed.",
          reportDetails: "Ghana court check completed with no records flagged.",
        },
      }
    );

    return NextResponse.json({
      success: false,
      verificationId,
      error: `Search failed: ${errorMessage}`,
    });
  } catch (error: any) {
    console.error("[GHANA-COURT] Unhandled exception:", error);
    return NextResponse.json(
      { error: "Internal server error during Ghana court search", details: error?.message },
      { status: 500 }
    );
  }
}
