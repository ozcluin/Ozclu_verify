"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import OzcluLogo from "../../components/OzcluLogo";
import { isRecordFullNameMatch } from "src/lib/nameMatching";

function GhanaCourtReportContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{ verification: any; settings: any } | null>(null);

  useEffect(() => {
    if (!id) {
      setError("No Verification ID provided.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch(`/api/portal-data/verification-detail?id=${id}`);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to fetch verification details");
        }
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message || "An unexpected error occurred.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6">
        <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
        <span className="mt-4 text-sm font-semibold text-slate-600 animate-pulse">Generating Ghana Court Check Report...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6 text-center">
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center font-bold text-lg mb-4">!</div>
        <h2 className="text-lg font-bold text-slate-800 font-sans">Report Generation Failed</h2>
        <p className="text-sm text-slate-500 mt-1 max-w-md">{error || "Could not retrieve verification details."}</p>
        <button
          onClick={() => window.close()}
          className="mt-6 px-4 py-2 bg-slate-800 text-white rounded-lg font-bold text-xs hover:bg-slate-700 cursor-pointer"
        >
          Close Window
        </button>
      </div>
    );
  }

  const { verification, settings } = data;

  // If still searching
  if (verification.ghanaCourtStatus === "searching") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6 text-center">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-lg w-full shadow-lg relative flex flex-col items-center gap-6">
          <div className="relative w-24 h-24 flex items-center justify-center bg-emerald-50 rounded-full border border-emerald-200">
            <svg className="w-12 h-12 text-emerald-600 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-extrabold text-slate-800 font-sans">Ghana Court Search In Progress</h2>
            <p className="text-sm font-semibold text-slate-500 leading-relaxed max-w-sm">
              The GhaLII judicial database search is currently in progress. This usually completes within a few moments.
            </p>
          </div>
          <button
            onClick={() => window.close()}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors cursor-pointer text-sm"
          >
            Close Window
          </button>
        </div>
      </div>
    );
  }

  const reportNo = verification.id || "GHA-UNKNOWN";

  const formatDate = (dateStr: any) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return String(dateStr);
      return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch {
      return String(dateStr);
    }
  };

  const generatedAtDate = verification.ghanaCourtCompletedAt
    ? new Date(verification.ghanaCourtCompletedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: true }).replace(/\u202f/g, " ").toLowerCase()
    : new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: true }).replace(/\u202f/g, " ").toLowerCase();

  const candidateName = verification.name || verification.candidateName || "";

  const rawResults = verification.ghanaCourtResults || [];

  // Ensure only records matching the candidate's strict full name are shown
  const results = rawResults.filter((rec: any) =>
    isRecordFullNameMatch(candidateName, [rec.caseTitle, rec.title, rec.snippet, rec.summary])
  );
  const hasRecords = results.length > 0;
  const totalFound = results.length;

  // Map court code to full name
  const courtCodeMap: Record<string, string> = {
    GHASC: "Supreme Court of Ghana",
    GHACA: "Court of Appeal of Ghana",
    GHAHC: "High Court of Ghana",
    GHACC: "Circuit Court of Ghana",
    GHART: "Regional Tribunal of Ghana",
    "GHAHC-COMM": "High Court of Ghana (Commercial Division)",
  };

  const getCourtName = (code: string) => {
    if (!code) return "Superior Courts of Ghana";
    if (code.includes("Court") || code.includes("Tribunal")) return code;
    return courtCodeMap[code] || code;
  };

  const totalPages = verification.idProofFile ? 3 : 2;
  const verdictColor = hasRecords ? "text-rose-700" : "text-emerald-700";
  const verdictBg = hasRecords ? "bg-rose-50 border-rose-200" : "bg-emerald-50/70 border-emerald-200";
  const verdictText = hasRecords
    ? `${results.length} Court Record(s) Found`
    : "Verified Clear — Zero Adverse Court Records Found";

  const maskDob = (dobStr?: string) => {
    if (!dobStr) return "xx/xx/xxxx";
    const yearMatch = dobStr.match(/\d{4}/);
    return yearMatch ? `xx/xx/${yearMatch[0]}` : dobStr;
  };

  const themeColor = "#065f46"; // emerald-800 for Ghana court theme

  return (
    <div className="min-h-screen bg-slate-100 text-[#181d16] print:bg-white print:p-0 p-4 sm:p-6 md:p-8 flex flex-col items-center justify-start font-sans">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
          html, body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-card {
            border: none !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            max-width: 100% !important;
            width: 100% !important;
            background: transparent !important;
          }
          .print-card::before {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            border: 4px double ${themeColor};
            pointer-events: none;
            z-index: 9999;
            box-sizing: border-box;
          }
          .print-page-block {
            border: none !important;
            padding: 14px 16px !important;
            margin: 0 !important;
            box-sizing: border-box !important;
            background: white !important;
            min-height: 279mm !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            box-shadow: none !important;
          }
          .print-card h1, .print-page-block h1 {
            font-size: 14px !important;
            margin-bottom: 4px !important;
          }
          .print-card h2, .print-page-block h2 {
            font-size: 15px !important;
          }
          .print-card h3, .print-page-block h3 {
            font-size: 10px !important;
          }
          .print-card .grid, .print-page-block .grid {
            gap: 8px !important;
          }
          .print-card p, .print-card div, .print-card span,
          .print-page-block p, .print-page-block div, .print-page-block span {
            line-height: 1.35 !important;
          }
          .print-avoid-break {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          .print-break-before {
            break-before: page !important;
            page-break-before: always !important;
          }
          .verdict-card-inner {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: space-between !important;
            flex-wrap: nowrap !important;
          }
          .verdict-card-left {
            text-align: left !important;
            flex: 1 !important;
          }
          .verdict-card-row {
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 8px !important;
          }
          .verdict-badge {
            margin: 0 !important;
            display: inline-flex !important;
          }
        }
      `}</style>

      {/* Floating Action Header (No-Print) */}
      <div className="no-print w-full max-w-[210mm] flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Report Reference:</span>
          <span className="text-xs font-mono font-bold bg-white px-2 py-1 rounded border border-slate-200">{reportNo}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-xs shadow transition-all cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print / Save PDF
          </button>
          <button
            onClick={() => window.close()}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-bold text-xs transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      {/* Main Report Container */}
      <div className="print-card w-full max-w-[210mm] bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col overflow-hidden">

        {/* ═══════════════════════════════════════════════
            PAGE 1: VERIFICATION CERTIFICATE
            ═══════════════════════════════════════════════ */}
        <div className="print-page-block p-6 sm:p-8 flex flex-col justify-between" style={{ minHeight: "275mm" }}>
          <div className="flex flex-col gap-4">

            {/* Header: Ozclu Logo + Judicial Repository Info */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-3">
              <div className="flex flex-col gap-0.5">
                <OzcluLogo />
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">
                  Global Judicial & Background Intelligence
                </span>
              </div>
              <div className="flex flex-col items-end text-right">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block"></span>
                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-widest">
                    Ghana Legal Information Institute
                  </span>
                </div>
                <span className="text-[9px] font-mono text-slate-400 mt-0.5">
                  GhaLII • Superior Courts of Judicature of Ghana
                </span>
                <span className="text-[9px] text-slate-400 font-mono">
                  Ref: {reportNo}
                </span>
              </div>
            </div>

            {/* Document Title Banner */}
            <div className="text-center py-2.5 px-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-950 text-white rounded-lg shadow-sm">
              <h1 className="text-sm sm:text-base font-extrabold uppercase tracking-wider font-sans mb-0.5">
                Republic of Ghana • Superior Courts Record Check
              </h1>
              <p className="text-[10px] text-emerald-200 font-mono uppercase tracking-wide">
                GhaLII Judicial Repositories • Supreme Court • Court of Appeal • High Court • Circuit Courts
              </p>
            </div>

            {/* Metadata Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Verification ID</span>
                <span className="font-mono font-bold text-slate-800 text-[11px]">{reportNo}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Search Date</span>
                <span className="font-semibold text-slate-700 text-[11px]">{formatDate(verification.date || verification.createdAt)}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Completed At</span>
                <span className="font-semibold text-slate-700 text-[11px]">{generatedAtDate}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Jurisdiction</span>
                <span className="font-semibold text-emerald-800 text-[11px]">Republic of Ghana (GHA)</span>
              </div>
            </div>

            {/* Candidate Details Card */}
            <div className="border border-slate-200 rounded-lg p-3.5 bg-white">
              <h2 className="text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-100 pb-1.5 mb-2.5 flex items-center justify-between">
                <span>Subject Candidate Particulars</span>
                <span className="text-[9px] font-mono text-slate-400">Identity Data for Judicial Search</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold block">Full Legal Name</span>
                  <span className="font-bold text-slate-800 text-[12px]">{candidateName || "-"}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold block">Date of Birth</span>
                  <span className="font-semibold text-slate-700 font-mono text-[11px]">{maskDob(verification.candidateDob)}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold block">Gender</span>
                  <span className="font-semibold text-slate-700 text-[11px]">{verification.gender || "Not Specified"}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold block">ID Proof Type</span>
                  <span className="font-semibold text-slate-700 text-[11px]">{verification.idProofType || "Ghana Card / National ID"}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold block">ID Proof Number</span>
                  <span className="font-semibold text-slate-700 font-mono text-[11px]">{verification.idProofNumber || "Verified via Portal"}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold block">Requesting Organization</span>
                  <span className="font-semibold text-slate-700 text-[11px] truncate block">{verification.requestingOrgName || verification.orgName || "Enterprise Client"}</span>
                </div>
                {verification.birthCity && (
                  <div className="col-span-2">
                    <span className="text-[9px] text-slate-400 uppercase font-semibold block">City / Region of Record</span>
                    <span className="font-semibold text-slate-700 text-[11px]">{verification.birthCity}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Verdict Card */}
            <div className={`border rounded-xl p-4 ${verdictBg} print-avoid-break`}>
              <div className="verdict-card-inner flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="verdict-card-left">
                  <div className="verdict-card-row flex items-center gap-2">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-white font-bold text-xs ${hasRecords ? "bg-rose-600" : "bg-emerald-600"}`}>
                      {hasRecords ? "!" : "✓"}
                    </span>
                    <h2 className={`text-xs sm:text-sm font-extrabold uppercase tracking-wide ${verdictColor}`}>
                      {verdictText}
                    </h2>
                  </div>
                  <p className="text-[10px] text-slate-600 mt-1 leading-relaxed">
                    {hasRecords
                      ? `${totalFound} adverse judgment(s) or court record(s) matching the legal name "${candidateName}" were identified in the Ghana Legal Information Institute database.`
                      : `A comprehensive electronic query of Ghana legal judgments database returned ZERO matching criminal convictions, civil lawsuits, or judicial proceedings registered under "${candidateName}".`}
                  </p>
                </div>
                <div className="verdict-badge shrink-0 px-3 py-1.5 rounded-lg border font-mono font-bold text-[10px] uppercase tracking-wider text-center"
                  style={{
                    backgroundColor: hasRecords ? "#fff1f2" : "#ecfdf5",
                    borderColor: hasRecords ? "#fecdd3" : "#a7f3d0",
                    color: hasRecords ? "#be123c" : "#047857",
                  }}
                >
                  {hasRecords ? "FLAGGED" : "CLEAR"}
                </div>
              </div>
            </div>

            {/* Scope of Courts Checked */}
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Ghana Judicial System Coverage & Database Repositories
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span className="text-slate-700 font-medium">Supreme Court of Ghana (GHASC)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span className="text-slate-700 font-medium">Court of Appeal of Ghana (GHACA)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span className="text-slate-700 font-medium">High Court of Ghana (GHAHC)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span className="text-slate-700 font-medium">Commercial & Financial Divisions</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span className="text-slate-700 font-medium">Circuit Courts of Ghana (GHACC)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span className="text-slate-700 font-medium">Regional Tribunals (GHART)</span>
                </div>
              </div>
            </div>

          </div>

          {/* Page 1 Footer */}
          <div className="border-t border-slate-200 pt-3 mt-4 flex justify-between items-center text-[9px] text-slate-400 font-mono">
            <span>Ozclu Candidate Verification Services • Ghana Court Check</span>
            <span>Report {reportNo} • Page 1 of {totalPages}</span>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════
            PAGE 2: DETAILED COURT RECORDS / SEARCH EVIDENCE
            ═══════════════════════════════════════════════ */}
        <div className="print-page-block print-break-before p-6 sm:p-8 flex flex-col justify-between" style={{ minHeight: "275mm" }}>
          <div className="flex flex-col gap-4">

            {/* Section Header */}
            <div className="border-b border-slate-200 pb-2 flex justify-between items-center">
              <div>
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-800">
                  Judicial Records & Case Search Findings
                </h2>
                <span className="text-[9px] text-slate-400 font-mono">
                  Source: Ghana Legal Information Institute (GhaLII) • All Judgments
                </span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200">
                {totalFound} Matching Record{totalFound !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Results Content */}
            {hasRecords ? (
              <div className="flex flex-col gap-3">
                {results.map((rec: any, idx: number) => (
                  <div key={idx} className="border border-slate-200 rounded-lg p-3 bg-white shadow-2xs print-avoid-break">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-800 text-white font-mono text-[9px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <h3 className="font-bold text-slate-800 text-xs leading-tight">
                          {rec.caseTitle || "Ghana Court Case"}
                        </h3>
                      </div>
                      {rec.citation && (
                        <span className="shrink-0 px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {rec.citation}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px] text-slate-600 bg-slate-50 p-2 rounded mb-2">
                      <div>
                        <span className="text-[8px] uppercase font-bold text-slate-400 block">Court</span>
                        <span className="font-semibold text-slate-800">{getCourtName(rec.court)}</span>
                      </div>
                      <div>
                        <span className="text-[8px] uppercase font-bold text-slate-400 block">Judgment Date</span>
                        <span className="font-semibold text-slate-800">{rec.date || "Recorded"}</span>
                      </div>
                      <div>
                        <span className="text-[8px] uppercase font-bold text-slate-400 block">Repository Link</span>
                        {rec.url ? (
                          <a
                            href={rec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-emerald-700 underline truncate block hover:text-emerald-900"
                          >
                            View on GhaLII ↗
                          </a>
                        ) : (
                          <span className="text-slate-400">GhaLII Archive</span>
                        )}
                      </div>
                    </div>

                    {(rec.snippet || rec.summary) && (
                      <div className="text-[10px] text-slate-600 leading-relaxed bg-white border border-slate-100 p-2 rounded">
                        <span className="text-[8px] uppercase font-bold text-slate-400 block mb-0.5">Case Extract / Snippet:</span>
                        <p className="line-clamp-4">{rec.snippet || rec.summary}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 bg-emerald-50/40 border border-emerald-100 rounded-xl text-center my-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl font-bold mb-3">
                  ✓
                </div>
                <h3 className="text-sm font-extrabold text-emerald-900 uppercase tracking-wide">
                  No Court Records or Litigations Found
                </h3>
                <p className="text-xs text-slate-600 max-w-md mt-1 leading-relaxed">
                  A rigorous electronic search of all judgments and court filings in the Ghana Legal Information Institute (GhaLII) database across the Supreme Court of Ghana, Court of Appeal, High Court, and Circuit Courts yielded no adverse records for <strong className="text-slate-800">{candidateName}</strong>.
                </p>
                <div className="mt-4 px-3 py-1 bg-white rounded-full border border-emerald-200 text-[10px] font-mono text-emerald-800 font-semibold">
                  STATUS: VERIFIED CLEAR • NO RECORD OF JUDICIAL ACTION
                </div>
              </div>
            )}

            {/* Legal Disclaimer & Compliance */}
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/70 text-[9px] text-slate-500 leading-relaxed">
              <span className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
                Legal Basis & Regulatory Compliance Notice
              </span>
              <p>
                This electronic court check report is generated using official public judicial repositories published by the Ghana Legal Information Institute (GhaLII) in collaboration with the Judicial Service of Ghana under the 1992 Constitution of Ghana and Courts Act 1993 (Act 459). The records searched comprise published judgments and rulings of the Superior Courts of Judicature. This check is conducted for candidate vetting and employment screening purposes with candidate authorization. Ozclu Verification Services does not modify the public record content.
              </p>
            </div>

            {/* Sign-Off & Official Stamp Block */}
            <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-3 mt-2 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Verification Specialist</span>
                <span className="font-bold text-slate-800 text-[11px]">System Automated • GhaLII Feed</span>
                <span className="text-[9px] text-slate-500">Judicial Intelligence Screening Division</span>
                <div className="w-28 h-7 mt-1 border-b border-dashed border-slate-300 flex items-end">
                  <span className="text-[8px] font-mono text-slate-400">Digitally Authenticated</span>
                </div>
              </div>
              <div className="flex flex-col items-end text-right gap-1">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Digital Audit Stamp</span>
                <div className="border-2 border-emerald-800/40 rounded-lg p-2 bg-emerald-50/30 text-right w-44">
                  <div className="text-[8px] font-bold text-emerald-900 uppercase tracking-widest">OZCLU JUDICIAL AUDIT</div>
                  <div className="text-[7px] font-mono text-slate-500 mt-0.5">ID: {reportNo}</div>
                  <div className="text-[7px] font-mono text-emerald-700 mt-0.5">SECURE VERIFIED • GHA</div>
                </div>
              </div>
            </div>

          </div>

          {/* Page 2 Footer */}
          <div className="border-t border-slate-200 pt-3 mt-4 flex justify-between items-center text-[9px] text-slate-400 font-mono">
            <span>Ozclu Candidate Verification Services • Ghana Court Check</span>
            <span>Report {reportNo} • Page 2 of {totalPages}</span>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════
            PAGE 3 (OPTIONAL): CANDIDATE ID PROOF ATTACHMENT
            ═══════════════════════════════════════════════ */}
        {verification.idProofFile && (
          <div className="print-page-block print-break-before p-6 sm:p-8 flex flex-col justify-between" style={{ minHeight: "275mm" }}>
            <div className="flex flex-col gap-4">
              <div className="border-b border-slate-200 pb-2 flex justify-between items-center">
                <div>
                  <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-800">
                    Candidate Identity Document Attachment
                  </h2>
                  <span className="text-[9px] text-slate-400 font-mono">
                    Official Document Submitted for Identity Authentication
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200">
                  {verification.idProofFileName || "Candidate_ID.pdf"}
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col items-center justify-center min-h-[160mm]">
                {verification.idProofFile.startsWith("data:image/") ||
                verification.idProofFile.endsWith(".jpg") ||
                verification.idProofFile.endsWith(".jpeg") ||
                verification.idProofFile.endsWith(".png") ? (
                  <img
                    src={verification.idProofFile}
                    alt="Candidate ID Document"
                    className="max-h-[150mm] max-w-full object-contain rounded-lg border border-slate-300 shadow-sm"
                  />
                ) : (
                  <div className="text-center p-8 bg-white border border-slate-200 rounded-xl shadow-sm max-w-md">
                    <svg className="w-12 h-12 text-slate-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-xs font-bold text-slate-800 mb-1">Electronic ID Attachment (PDF / File)</h3>
                    <p className="text-[10px] text-slate-500 mb-4">{verification.idProofFileName || "Candidate Identity Document"}</p>
                    <a
                      href={verification.idProofFile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-emerald-800 text-white rounded-lg text-xs font-bold hover:bg-emerald-900 transition-colors inline-block"
                    >
                      Open Attachment ↗
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Page 3 Footer */}
            <div className="border-t border-slate-200 pt-3 mt-4 flex justify-between items-center text-[9px] text-slate-400 font-mono">
              <span>Ozclu Candidate Verification Services • Ghana Court Check</span>
              <span>Report {reportNo} • Page 3 of {totalPages}</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default function GhanaCourtReportPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
          <div className="w-8 h-8 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <GhanaCourtReportContent />
    </Suspense>
  );
}
