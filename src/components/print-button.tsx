"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      type="button"
      data-testid="print-download"
      onClick={() => window.print()}
      className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-[#e6e2d8] bg-white px-4 py-2 text-sm font-medium text-[#171717] print:hidden"
    >
      <Printer size={14} /> Download PDF
    </button>
  );
}
