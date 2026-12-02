"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { usePortal } from "src/context/PortalContext";
import { getCurrencySymbol } from "src/lib/currencies";
import OzcluLogo from "../../components/OzcluLogo";

function BillableSummaryContent() {
  const searchParams = useSearchParams();
  const { settings, verifications, organisation, ozcluSettings, invoices } = usePortal();
  const [loaded, setLoaded] = useState(false);

  // Determine billing month and year
  const now = new Date();
  const monthName = searchParams.get("month") || now.toLocaleDateString("en-US", { month: "long" });
  const yearStr = searchParams.get("year") || String(now.getFullYear());
  const year = parseInt(yearStr);

  const clientCompany = settings?.companyName || "";

  const matchingInvoice = invoices.find(
    (inv) =>
      inv.month?.toLowerCase() === monthName.toLowerCase() &&
      inv.year === year &&
      (inv.organisationId === organisation?.id || inv.orgName.toLowerCase() === clientCompany.toLowerCase())
  );

  // Month index mapping
  const monthsList = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december"
  ];
  const monthIndex = monthsList.indexOf(monthName.toLowerCase());
  const activeMonthIndex = monthIndex !== -1 ? monthIndex : now.getMonth();

  // Billing period dates
  const daysInMonth = new Date(year, activeMonthIndex + 1, 0).getDate();
  const monthShort = new Date(year, activeMonthIndex, 1).toLocaleDateString("en-US", { month: "short" });
  const startDateStr = `1 ${monthShort} ${year}`;
  const endDateStr = `${daysInMonth} ${monthShort} ${year}`;

  // Filter completed verifications for the selected month/year
  const filteredVerifications = verifications.filter((v) => {
    if (v.status !== "Completed") return false;
    if (v.orgName.toLowerCase() !== clientCompany.toLowerCase()) return false;
    try {
      const d = new Date(v.completedAt || v.date);
      if (isNaN(d.getTime())) return false;
      return d.getMonth() === activeMonthIndex && d.getFullYear() === year;
    } catch {
      return false;
    }
  });

  const perVerificationRate = organisation?.monthlyRate || 100.00;
  const subTotal = filteredVerifications.reduce((sum, v) => {
    const verType = (v.type as string) || "identity";
    // For employment/education, use the stored serviceCharge (which already accounts for per-item country pricing)
    if ((verType === "employment" || verType === "education") && (v as any).serviceCharge !== undefined) {
      return sum + (v as any).serviceCharge;
    }
    const rate = (v as any).price || (verType === "court_record"
      ? (organisation?.courtRecordRate !== undefined ? organisation.courtRecordRate : perVerificationRate)
      : verType === "passport"
      ? (organisation?.passportRate !== undefined ? organisation.passportRate : 8)
      : verType === "digital_address"
      ? (organisation?.digitalAddressRate !== undefined ? organisation.digitalAddressRate : 5)
      : verType === "rednotice_worldwide"
      ? (organisation?.rednoticeWorldwideRate !== undefined ? organisation.rednoticeWorldwideRate : 15)
      : verType === "saflii_court"
      ? (organisation?.safliiCourtRate !== undefined ? organisation.safliiCourtRate : 15)
      : verType === "saps_wanted"
      ? (organisation?.sapsWantedRate !== undefined ? organisation.sapsWantedRate : 15)
      : verType === "uk_court"
      ? (organisation?.ukCourtRate !== undefined ? organisation.ukCourtRate : 25)
      : verType === "malaysia_court"
      ? (organisation?.malaysiaCourtRate !== undefined ? organisation.malaysiaCourtRate : 20)
      : verType === "singapore_court"
      ? (organisation?.singaporeCourtRate !== undefined ? organisation.singaporeCourtRate : 20)
      : verType === "philippines_court"
      ? ((organisation as any)?.philippinesCourtRate !== undefined ? (organisation as any).philippinesCourtRate : 20)
      : verType === "eswatini_court"
      ? ((organisation as any)?.eswatiniCourtRate !== undefined ? (organisation as any).eswatiniCourtRate : 20)
      : verType === "ghana_court"
      ? ((organisation as any)?.ghanaCourtRate !== undefined ? (organisation as any).ghanaCourtRate : 20)
      : verType === "interpol"
      ? (organisation?.interpolRate !== undefined ? organisation.interpolRate : 10)
      : verType === "employment"
      ? (organisation?.employmentRate !== undefined ? organisation.employmentRate : 5)
      : verType === "education"
      ? (organisation?.educationRate !== undefined ? organisation.educationRate : 5)
      : (organisation?.identityRate !== undefined ? organisation.identityRate : perVerificationRate));
    return sum + rate;
  }, 0);

  useEffect(() => {
    if (settings && organisation && verifications.length > 0) {
      setLoaded(true);
    } else if (settings && organisation) {
      // Allow loading even if there are no verifications
      setLoaded(true);
    }
  }, [settings, organisation, verifications]);



  if (!loaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6">
        <div className="w-10 h-10 border-4 border-[#00450e] border-t-transparent rounded-full animate-spin"></div>
        <span className="mt-4 text-sm font-semibold text-slate-600 animate-pulse">Loading Billable Summary...</span>
      </div>
    );
  }

  // Address helper
  const customerAddress = [settings.address, settings.city, settings.postalCode]
    .filter(Boolean)
    .join(", ");

  const ozcluAddress = ozcluSettings
    ? [ozcluSettings.address, ozcluSettings.city, ozcluSettings.postalCode].filter(Boolean).join(", ")
    : "Evoma #14, Old Madras Road, Near Garden City College,, Bhattarahalli, Binna Mangala, Krishnarajapuram,, Bengaluru, Karnataka, 560049";

  return (
    <div className="min-h-screen bg-white p-4 sm:p-8 font-sans text-slate-800 printable-area">
      {/* Outer Border Frame */}
      <div className="border-[3px] border-double border-[#8C1D40] p-6 max-w-6xl mx-auto rounded-xs outer-border-container">
        
        {/* Top Header Row */}
        <div className="flex flex-col md:flex-row justify-between items-start border-b border-[#f0f5ea]/60 pb-6 mb-6 gap-6">
          <div className="flex-1 text-left">
            <h1 className="text-[#00450e] text-2xl font-extrabold tracking-tight mb-2">Billable Requests Summary</h1>
            <div className="space-y-1 text-xs text-slate-600 font-semibold">
              <p>Billing Month: <span className="text-[#181d16] font-bold">{monthName} {year}</span></p>
              <p>Billing Period: <span className="text-[#181d16] font-bold">{startDateStr} to {endDateStr}</span></p>
              <p>Total Billable Requests: <span className="text-[#181d16] font-bold">{filteredVerifications.length}</span></p>
              {matchingInvoice && (
                <p>Invoice Number: <span className="text-[#181d16] font-bold font-mono">{matchingInvoice.id}</span></p>
              )}
            </div>
          </div>
          
          {/* Ozclu Logo */}
          <div className="self-center md:self-start shrink-0">
            <OzcluLogo size="sm" />
          </div>
        </div>

        {/* Customer Details vs Ozclu Details Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-200 rounded-xl overflow-hidden mb-8 shadow-3xs">
          
          {/* Customer Details */}
          <div className="p-5 bg-white text-left border-r border-slate-200">
            <h3 className="font-extrabold text-sm text-[#00450e] border-b border-slate-100 pb-2 mb-3">Customer Details - Enterprise Details</h3>
            <table className="w-full text-xs font-semibold text-slate-600 space-y-2.5">
              <tbody>
                <tr>
                  <td className="w-1/3 py-1 font-bold">Company Name:</td>
                  <td className="w-2/3 py-1 text-slate-900">{settings.companyName || "Custent"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Login Email:</td>
                  <td className="py-1 text-slate-900">{settings.contactEmail || "cust@test.com"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">State Tax ID / Sales Tax ID:</td>
                  <td className="py-1 text-slate-900">{settings.gstin || "-"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Employer Identification Number (EIN):</td>
                  <td className="py-1 text-slate-900">{settings.cin || "-"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Address:</td>
                  <td className="py-1 text-slate-900 leading-tight">{customerAddress || "-"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Invoice Email:</td>
                  <td className="py-1 text-slate-900">{settings.invoiceEmail || settings.contactEmail || "cust@test.com"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Billing same as company:</td>
                  <td className="py-1 text-slate-900">{settings.billingSameAsCompany ? "Yes" : "No"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Billing Address:</td>
                  <td className="py-1 text-slate-900 leading-tight">
                    {settings.billingSameAsCompany ? "-" : settings.billingAddress || "-"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Ozclu Details */}
          <div className="p-5 bg-white text-left">
            <h3 className="font-extrabold text-sm text-[#00450e] border-b border-slate-100 pb-2 mb-3">Ozclu Details</h3>
            <table className="w-full text-xs font-semibold text-slate-600 space-y-2.5">
              <tbody>
                <tr>
                  <td className="w-1/3 py-1 font-bold">Company Name:</td>
                  <td className="w-2/3 py-1 text-slate-900">{ozcluSettings?.companyName || "Ozclu Private Limited"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Login Email:</td>
                  <td className="py-1 text-slate-900">{ozcluSettings?.contactEmail || "indiaops@ozclu.com"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">State Tax ID / Sales Tax ID:</td>
                  <td className="py-1 text-slate-900">{ozcluSettings?.gstin || "29AADCC1935C1ZZ"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Employer Identification Number (EIN):</td>
                  <td className="py-1 text-slate-900">{ozcluSettings?.cin || "U74140KA2007PTC042369"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">DUNS Number:</td>
                  <td className="py-1 text-slate-900">{ozcluSettings?.sac || "U72900GJ2018PTC654321"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">State of Incorporation:</td>
                  <td className="py-1 text-slate-900">{ozcluSettings?.lut || "LUT12345"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Address:</td>
                  <td className="py-1 text-slate-900 leading-tight">{ozcluAddress}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Invoice Email:</td>
                  <td className="py-1 text-slate-900">{ozcluSettings?.invoiceEmail || ozcluSettings?.contactEmail || "indiaops@ozclu.com"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Billing same as company:</td>
                  <td className="py-1 text-slate-950">{ozcluSettings?.billingSameAsCompany ? "Yes" : "No"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Billing Address:</td>
                  <td className="py-1 text-slate-900 leading-tight">
                    {ozcluSettings?.billingSameAsCompany ? "-" : ozcluSettings?.billingAddress || "-"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table Section Header */}
        <h2 className="text-[#00450e] text-sm font-extrabold tracking-wide uppercase text-left mb-3">Candidate-wise Billable Summary</h2>

        {/* Billable Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl mb-4">
          <table className="w-full text-left text-[10px] font-medium text-slate-700">
            <thead>
              <tr className="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
                <th className="py-2 px-2 whitespace-nowrap">Sr No.</th>
                <th className="py-2 px-2 whitespace-nowrap">Requested Date</th>
                <th className="py-2 px-2">Name of Candidate</th>
                <th className="py-2 px-2">Contact Person Name</th>
                <th className="py-2 px-2">Requesting Organisation</th>
                <th className="py-2 px-2 whitespace-nowrap">Status</th>
                <th className="py-2 px-2">Service</th>
                <th className="py-2 px-2 whitespace-nowrap">Source</th>
                <th className="py-2 px-2">Verification Origin</th>
                <th className="py-2 px-2 whitespace-nowrap">Price Currency</th>
                <th className="py-2 px-2 text-right whitespace-nowrap">Price (Excl. GST)</th>
                <th className="py-2 px-2 text-right whitespace-nowrap">Price (Incl. GST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredVerifications.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-10 text-center text-slate-400 font-semibold">
                    No billable requests completed for {monthName} {year}.
                  </td>
                </tr>
              ) : (
                filteredVerifications.map((v, idx) => {
                  let formattedDate = v.date;
                  try {
                    const d = new Date(v.completedAt || v.date);
                    if (!isNaN(d.getTime())) {
                      formattedDate = d.toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                      });
                    }
                  } catch {}

                  const verType = (v.type as string) || "identity";
                  const serviceName = verType === "court_record"
                    ? "Court Record Check"
                    : verType === "interpol"
                    ? "Interpol Check"
                    : verType === "passport"
                    ? "Passport Check"
                    : verType === "digital_address"
                    ? "Digital Address Check"
                    : verType === "rednotice_worldwide"
                    ? "Red Notice Worldwide"
                    : verType === "saflii_court"
                    ? "South African Court Check"
                    : verType === "saps_wanted"
                    ? "SAPS Wanted Persons Check"
                    : verType === "uk_court"
                    ? "UK Court Check"
                    : verType === "malaysia_court"
                    ? "Malaysia Court Check"
                    : verType === "singapore_court"
                    ? "Singapore Court Check"
                    : verType === "philippines_court"
                    ? "Philippines Court Check"
                    : verType === "eswatini_court"
                    ? "Eswatini Court Check"
                    : verType === "ghana_court"
                    ? "Ghana Court Check"
                    : verType === "employment"
                    ? "Employment Check"
                    : verType === "education"
                    ? "Education Check"
                    : "Identity Verification";
                  const rate = (v as any).serviceCharge || ((v as any).price || (verType === "court_record"
                    ? (organisation?.courtRecordRate !== undefined ? organisation.courtRecordRate : perVerificationRate)
                    : verType === "passport"
                    ? (organisation?.passportRate !== undefined ? organisation.passportRate : 8)
                    : verType === "digital_address"
                    ? (organisation?.digitalAddressRate !== undefined ? organisation.digitalAddressRate : 5)
                    : verType === "rednotice_worldwide"
                    ? (organisation?.rednoticeWorldwideRate !== undefined ? organisation.rednoticeWorldwideRate : 15)
                    : verType === "saflii_court"
                    ? (organisation?.safliiCourtRate !== undefined ? organisation.safliiCourtRate : 15)
                    : verType === "saps_wanted"
                    ? (organisation?.sapsWantedRate !== undefined ? organisation.sapsWantedRate : 15)
                    : verType === "uk_court"
                    ? (organisation?.ukCourtRate !== undefined ? organisation.ukCourtRate : 25)
                    : verType === "malaysia_court"
                    ? (organisation?.malaysiaCourtRate !== undefined ? organisation.malaysiaCourtRate : 20)
                    : verType === "singapore_court"
                    ? (organisation?.singaporeCourtRate !== undefined ? organisation.singaporeCourtRate : 20)
                    : verType === "philippines_court"
                    ? ((organisation as any)?.philippinesCourtRate !== undefined ? (organisation as any).philippinesCourtRate : 20)
                    : verType === "eswatini_court"
                    ? ((organisation as any)?.eswatiniCourtRate !== undefined ? (organisation as any).eswatiniCourtRate : 20)
                    : verType === "ghana_court"
                    ? ((organisation as any)?.ghanaCourtRate !== undefined ? (organisation as any).ghanaCourtRate : 20)
                    : verType === "interpol"
                    ? (organisation?.interpolRate !== undefined ? organisation.interpolRate : 10)
                    : verType === "employment"
                    ? (organisation?.employmentRate !== undefined ? organisation.employmentRate : 5)
                    : verType === "education"
                    ? (organisation?.educationRate !== undefined ? organisation.educationRate : 5)
                    : (organisation?.identityRate !== undefined ? organisation.identityRate : perVerificationRate)));

                  return (
                    <tr key={v.id || idx} className="hover:bg-slate-50/50">
                      <td className="py-2 px-2 font-semibold text-slate-900 whitespace-nowrap">{idx + 1}</td>
                      <td className="py-2 px-2 whitespace-nowrap">{formattedDate}</td>
                      <td className="py-2 px-2 font-bold text-slate-900">{v.name}</td>
                      <td className="py-2 px-2">{settings.contactFirstName ? `${settings.contactFirstName} ${settings.contactLastName || ""}`.trim() : "Contact Person"}</td>
                      <td className="py-2 px-2">{v.requestingOrgName || settings.companyName || v.orgName}</td>
                      <td className="py-2 px-2 font-bold text-emerald-700 whitespace-nowrap">Verified</td>
                      <td className="py-2 px-2">{serviceName}</td>
                      <td className="py-2 px-2 whitespace-nowrap">
                        {v.source === "api" ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            API
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                            Portal
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-2">{(v as any).country || "India"}</td>
                      <td className="py-2 px-2 whitespace-nowrap">{organisation?.currency || "USD"}</td>
                      <td className="py-2 px-2 text-right font-mono whitespace-nowrap">{getCurrencySymbol(organisation?.currency)}{rate.toFixed(2)}</td>
                      <td className="py-2 px-2 text-right font-mono whitespace-nowrap">{getCurrencySymbol(organisation?.currency)}{rate.toFixed(2)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Source Breakdown Summary */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-4 px-1">
          <span>Total Records: <strong className="text-slate-800">{filteredVerifications.length}</strong></span>
          <div className="flex items-center gap-3">
            <span>Portal Requests: <strong className="text-slate-800">{filteredVerifications.filter(v => v.source !== "api").length}</strong></span>
            <span>•</span>
            <span>API Requests: <strong className="text-blue-700">{filteredVerifications.filter(v => v.source === "api").length}</strong></span>
          </div>
        </div>

        {/* Subtotal / GST / Total Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl mb-6">
          <table className="w-full text-left text-xs whitespace-nowrap font-medium text-slate-700">
            <thead>
              <tr className="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
                <th className="py-3 px-3">Currency</th>
                <th className="py-3 px-3 text-right">Sub Total</th>
                <th className="py-3 px-3 text-right">GST</th>
                <th className="py-3 px-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              <tr>
                <td className="py-3.5 px-3 font-bold text-slate-900">{organisation?.currency || "USD"}</td>
                <td className="py-3.5 px-3 text-right font-bold text-slate-900 font-mono">{getCurrencySymbol(organisation?.currency)}{subTotal.toFixed(2)}</td>
                <td className="py-3.5 px-3 text-right font-semibold text-slate-400 font-mono">—</td>
                <td className="py-3.5 px-3 text-right font-extrabold text-[#8C1D40] font-mono text-sm">{getCurrencySymbol(organisation?.currency)}{subTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer print action button (hidden in printout) */}
        <div className="flex justify-end gap-3 mt-8 print:hidden">
          <button
            onClick={() => window.print()}
            className="px-5 py-2.5 bg-[#00450e] text-white hover:bg-[#181d16] rounded-xl font-bold text-xs cursor-pointer shadow-xs transition-colors flex items-center gap-1.5"
          >
            <span>Print Report</span>
          </button>
          <button
            onClick={() => window.close()}
            className="px-5 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 bg-white rounded-xl font-bold text-xs cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>

      </div>

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .printable-area {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          .outer-border-container {
            width: 100% !important;
            max-width: 100% !important;
            padding: 15px !important;
            margin: 0 !important;
            box-sizing: border-box !important;
            border-width: 2px !important;
          }
          table {
            width: 100% !important;
            font-size: 9px !important;
          }
          th, td {
            padding: 4px 3px !important;
            word-wrap: break-word !important;
            white-space: normal !important;
          }
          .whitespace-nowrap {
            white-space: nowrap !important;
          }
          .print\:hidden {
            display: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
        }
      `}</style>
    </div>
  );
}

export default function BillableSummaryPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6">
        <div className="w-10 h-10 border-4 border-[#00450e] border-t-transparent rounded-full animate-spin"></div>
        <span className="mt-4 text-sm font-semibold text-slate-600 animate-pulse">Loading Billable Summary...</span>
      </div>
    }>
      <BillableSummaryContent />
    </Suspense>
  );
}
