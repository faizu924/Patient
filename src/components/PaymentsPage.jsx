import React, { useMemo, useState } from 'react';
import {
  User,
  Wallet,
  Clock,
  FileText,
  RotateCcw,
  ChevronRight,
  ArrowLeft,
  Check,
  Download,
  Printer,
  Mail,
  QrCode,
  Info,
  CheckCircle2,
  X,
} from 'lucide-react';
import BloomLogo from './BloomLogo';

const INITIAL_INVOICES = [
  {
    id: 'INV-2025-000567',
    payId: 'PAY-2025-000567',
    txnId: 'TXN12567890',
    date: '18 May 2025',
    dateTime: '18 May 2025, 04:25 PM',
    description: 'Consultation with Dr. Priya Natarajan',
    doctor: 'Dr. Priya Natarajan',
    department: 'General Medicine',
    amount: 850,
    status: 'Paid',
    mode: 'Cash',
    items: [
      { desc: 'Consultation Fee - Dr. Priya Natarajan', qty: 1, amt: 700 },
      { desc: 'Blood Test - Complete Profile', qty: 1, amt: 1000 },
      { desc: 'Medicines', qty: 1, amt: 150 },
    ],
  },
  {
    id: 'INV-2025-000512',
    payId: 'PAY-2025-000512',
    txnId: 'TXN5689745123',
    date: '05 May 2025',
    dateTime: '05 May 2025, 10:21 AM',
    description: 'Blood Test - Complete Profile',
    doctor: 'Dr. Ramesh Kumar',
    department: 'Cardiology',
    amount: 1200,
    status: 'Paid',
    mode: 'UPI',
    items: [
      { desc: 'Blood Test - Complete Profile', qty: 1, amt: 1200 },
    ],
  },
  {
    id: 'INV-2025-000498',
    payId: 'PAY-2025-000498',
    txnId: 'TXN4489123011',
    date: '25 Apr 2025',
    dateTime: '25 Apr 2025, 11:15 AM',
    description: 'Follow-up Consultation',
    doctor: 'Dr. James Wilson',
    department: 'Cardiology',
    amount: 600,
    status: 'Paid',
    mode: 'Card',
    items: [{ desc: 'Follow-up Consultation', qty: 1, amt: 600 }],
  },
  {
    id: 'INV-2025-000455',
    payId: 'PAY-2025-000455',
    txnId: 'TXN3398123400',
    date: '12 Apr 2025',
    dateTime: '12 Apr 2025, 03:40 PM',
    description: 'X-Ray - Chest',
    doctor: 'Dr. Sarah Johnson',
    department: 'Radiology',
    amount: 900,
    status: 'Paid',
    mode: 'UPI',
    items: [{ desc: 'X-Ray - Chest', qty: 1, amt: 900 }],
  },
  {
    id: 'INV-2025-000423',
    payId: 'PAY-2025-000423',
    txnId: 'TXN2298123456',
    date: '28 Mar 2025',
    dateTime: '28 Mar 2025, 01:10 PM',
    description: 'Medicines',
    doctor: 'Pharmacy Desk',
    department: 'Pharmacy',
    amount: 2050,
    status: 'Paid',
    mode: 'Card',
    items: [{ desc: 'Prescribed Medicines', qty: 1, amt: 2050 }],
  },
  {
    id: 'INV-2025-000381',
    payId: 'PAY-2025-000381',
    txnId: '—',
    date: '10 Mar 2025',
    dateTime: '10 Mar 2025, 10:30 AM',
    description: 'Consultation with Dr. Priya Natarajan',
    doctor: 'Dr. Priya Natarajan',
    department: 'General Medicine',
    amount: 850,
    status: 'Pending',
    mode: '—',
    items: [
      { desc: 'Consultation Fee - Dr. Priya Natarajan', qty: 1, amt: 800 },
      { desc: 'Convenience Fee', qty: 1, amt: 50 },
    ],
  },
];

export default function PaymentsPage({ patient, onViewProfile }) {
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [subView, setSubView] = useState('bills'); // 'overview' | 'bills' | 'paymentSuccess' | 'invoice' | 'refund'
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [activeInvoice, setActiveInvoice] = useState(INITIAL_INVOICES[0]);
  const [refundReason, setRefundReason] = useState('Appointment Cancelled by Hospital');
  const [refundMethod, setRefundMethod] = useState('Original Payment Method (Cash)');
  const [refundComments, setRefundComments] = useState('');
  const [toast, setToast] = useState('');

  const patientName = patient?.name || 'Arun Kumar';

  const summary = useMemo(() => {
    const totalAmount = invoices.reduce((s, i) => s + i.amount, 0);
    const paidList = invoices.filter((i) => i.status === 'Paid');
    const pendingList = invoices.filter((i) => i.status === 'Pending');
    const refundList = invoices.filter((i) => i.status === 'Refunded');
    return {
      totalCount: invoices.length,
      totalAmount,
      paidCount: paidList.length,
      paidAmount: paidList.reduce((s, i) => s + i.amount, 0),
      pendingCount: pendingList.length,
      pendingAmount: pendingList.reduce((s, i) => s + i.amount, 0),
      refundCount: refundList.length || 1,
      refundAmount: refundList.reduce((s, i) => s + i.amount, 0) || 850,
    };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    if (statusFilter === 'All Status') return invoices;
    return invoices.filter((i) => i.status === statusFilter);
  }, [invoices, statusFilter]);

  const handlePayNow = (inv) => {
    const paidInv = {
      ...inv,
      status: 'Paid',
      mode: 'UPI (Google Pay)',
      txnId: `TXN${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      dateTime: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setInvoices((prev) => prev.map((i) => (i.id === inv.id ? paidInv : i)));
    setActiveInvoice(paidInv);
    setSubView('paymentSuccess');
  };

  const handleSubmitRefund = (e) => {
    e.preventDefault();
    setInvoices((prev) =>
      prev.map((i) =>
        i.id === activeInvoice.id ? { ...i, status: 'Refunded' } : i
      )
    );
    setToast(`Refund request submitted for ${activeInvoice.id}.`);
    setSubView('bills');
  };

  /* 1. Payment Successful / Token View */
  if (subView === 'paymentSuccess') {
    const baseFee = Math.max(activeInvoice.amount - 15, 0);
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSubView('bills')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-bloom-blue hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Bills &amp; Payments</span>
        </button>

        {/* Success Banner */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-bloom-blue text-white flex items-center justify-center shrink-0 shadow-sm">
              <Check className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-bloom-blue">
                Payment Successful!
              </h2>
              <div className="text-xs font-bold text-slate-800">
                Your appointment is confirmed.
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Thank you! Your payment of ₹{activeInvoice.amount.toFixed(2)} has
                been received successfully.
              </div>
            </div>
          </div>

          <div className="text-xs space-y-1">
            <div>
              <span className="text-slate-500">Payment Status: </span>
              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold">
                Paid
              </span>
            </div>
            <div>
              <span className="text-slate-500">Transaction ID: </span>
              <span className="font-bold text-slate-800">
                {activeInvoice.txnId}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Payment Mode: </span>
              <span className="font-bold text-slate-800">
                {activeInvoice.mode}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <button
              type="button"
              onClick={() => setSubView('invoice')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Receipt</span>
            </button>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <Mail className="w-3.5 h-3.5" />
              <span>
                Receipt sent to {patient?.emailAddress || 'patient@bloomlife.org'}
              </span>
            </div>
          </div>
        </section>

        {/* 3-Column Details: Appointment + Token QR + Payment Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Appointment Details
            </h3>
            <div>
              <div className="text-sm font-bold text-slate-900">
                {activeInvoice.doctor}
              </div>
              <div className="text-slate-500">{activeInvoice.department}</div>
            </div>
            <div className="space-y-1.5 text-slate-600 pt-1">
              <div>{activeInvoice.date}</div>
              <div>10:30 AM</div>
              <div>BloomLife Hospital, Main Branch, Chennai</div>
              <div>OPD Consultation</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-center">
              <div className="text-[11px] text-slate-500">Consultation Fee</div>
              <div className="text-base font-extrabold text-bloom-blue">
                ₹{baseFee.toFixed(2)}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 text-center flex flex-col items-center justify-center">
            <h3 className="text-sm font-bold text-slate-900">
              Your Appointment Token
            </h3>
            <p className="text-[11px] text-slate-500 mb-3">
              Please show this token at the hospital
            </p>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 px-8 py-4 space-y-2">
              <div className="text-[11px] text-slate-500">Your Token Number</div>
              <div className="text-3xl font-extrabold text-bloom-blue">A102</div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-sky-100 text-bloom-blue text-[11px] font-semibold">
                OPD Consultation
              </span>
              <div className="pt-2 flex justify-center">
                <QrCode className="w-24 h-24 text-slate-800" />
              </div>
              <p className="text-[10px] text-slate-500 max-w-[180px]">
                Scan this QR code at the hospital kiosk or show this token at
                the reception
              </p>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Payment Summary</h3>
            <div className="space-y-2 border-b border-slate-100 pb-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Consultation Fee</span>
                <span className="font-semibold">₹{baseFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Convenience Fee</span>
                <span className="font-semibold">₹15.00</span>
              </div>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900">
              <span>Total Amount</span>
              <span>₹{activeInvoice.amount.toFixed(2)}</span>
            </div>
            <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-3 flex justify-between items-center">
              <span className="font-semibold text-slate-700">Amount Paid</span>
              <span className="font-extrabold text-bloom-blue">
                ₹{activeInvoice.amount.toFixed(2)}
              </span>
            </div>
          </section>
        </div>
      </div>
    );
  }

  /* 2. Invoice & Receipt View */
  if (subView === 'invoice') {
    const subtotal = activeInvoice.items.reduce((s, it) => s + it.amt, 0);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => setSubView('bills')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-bloom-blue hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Bills &amp; Payments</span>
            </button>
            <h1 className="text-xl font-bold text-slate-900">
              Invoice &amp; Receipt
            </h1>
            <p className="text-xs text-slate-500">
              View your invoice and payment receipt details.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setToast(`Downloaded ${activeInvoice.id}.pdf`);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-start gap-4">
                <BloomLogo size="sm" />
                <div className="text-slate-500 space-y-0.5">
                  <div className="font-bold text-slate-900">
                    BloomLife Hospital
                  </div>
                  <div>123, HealthCare Avenue, Anna Nagar,</div>
                  <div>Chennai - 600040, Tamil Nadu, India.</div>
                  <div>+91 44 4567 8900 · info@bloomlifehospital.com</div>
                </div>
              </div>
              <div className="text-right">
                <span className="font-bold text-slate-900">TAX INVOICE</span>
                <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                  {activeInvoice.status}
                </span>
                <div className="text-[11px] text-slate-400 mt-1">
                  Original for Recipient
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">
                  BILL TO
                </div>
                <div className="font-bold text-slate-900 mt-1">
                  {patientName}
                </div>
                <div className="text-slate-500">
                  Mobile: {patient?.phone || '+91 98765 43210'}
                </div>
                <div className="text-slate-500">
                  Email: {patient?.emailAddress || 'patient@bloomlife.org'}
                </div>
                <div className="text-slate-500">
                  Patient ID: {patient?.id || 'BLH2025001234'}
                </div>
              </div>

              <div className="space-y-1 text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Invoice No.:</span>
                  <span className="font-bold text-slate-800">
                    {activeInvoice.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Invoice Date:</span>
                  <span>{activeInvoice.dateTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Mode:</span>
                  <span>{activeInvoice.mode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction ID:</span>
                  <span>{activeInvoice.txnId}</span>
                </div>
              </div>
            </div>

            <table className="w-full text-left border-t border-slate-100">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="py-2.5">#</th>
                  <th className="py-2.5">Description</th>
                  <th className="py-2.5 text-center">Quantity</th>
                  <th className="py-2.5 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeInvoice.items.map((it, idx) => (
                  <tr key={it.desc}>
                    <td className="py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 font-medium text-slate-800">
                      {it.desc}
                    </td>
                    <td className="py-2.5 text-center">{it.qty}</td>
                    <td className="py-2.5 text-right font-semibold">
                      {it.amt.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-slate-100 pt-3 space-y-1.5 max-w-xs ml-auto">
              <div className="flex justify-between text-slate-600">
                <span>Sub Total</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Discount / Tax</span>
                <span>₹0.00</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-slate-900 pt-1 border-t border-slate-100">
                <span>Total Amount</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
            </div>
          </section>

          <aside className="lg:col-span-4 space-y-4 text-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">
                Payment Details
              </h3>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Status</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                  {activeInvoice.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Mode</span>
                <span className="font-semibold">{activeInvoice.mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction ID</span>
                <span className="font-semibold">{activeInvoice.txnId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid</span>
                <span className="font-bold text-emerald-600">
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900">Need Help?</h3>
              <p className="text-slate-500">
                If you have any questions about this invoice, our support team
                is here to help.
              </p>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  /* 3. Refund Request View */
  if (subView === 'refund') {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSubView('bills')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-bloom-blue hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Bills &amp; Payments</span>
        </button>

        <div>
          <h1 className="text-xl font-bold text-slate-900">Refund Request</h1>
          <p className="text-xs text-slate-500">
            Request a refund for eligible payments.
          </p>
        </div>

        <form
          onSubmit={handleSubmitRefund}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs"
        >
          <div className="lg:col-span-8 space-y-4">
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                1. Payment Details
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <div className="text-slate-400">Payment ID</div>
                  <div className="font-bold text-slate-800">
                    {activeInvoice.payId}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Payment Date</div>
                  <div className="font-semibold">{activeInvoice.dateTime}</div>
                </div>
                <div>
                  <div className="text-slate-400">Amount Paid</div>
                  <div className="font-bold text-emerald-600">
                    ₹{activeInvoice.amount.toFixed(2)}
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900">
                2. Refund Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Refund Amount (₹) *
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={activeInvoice.amount.toFixed(2)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold"
                  />
                  <div className="text-[11px] text-emerald-600 mt-1">
                    Maximum refundable amount: ₹{activeInvoice.amount.toFixed(2)}
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Refund Method *
                  </label>
                  <select
                    value={refundMethod}
                    onChange={(e) => setRefundMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option>Original Payment Method (Cash)</option>
                    <option>UPI / Bank Transfer</option>
                    <option>Hospital Wallet Credit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Reason for Refund *
                  </label>
                  <select
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option>Appointment Cancelled by Hospital</option>
                    <option>Schedule Conflict</option>
                    <option>Duplicate Payment</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Additional Comments (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={250}
                    value={refundComments}
                    onChange={(e) => setRefundComments(e.target.value)}
                    placeholder="Enter any additional details..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-3.5 text-[11px] text-slate-700">
                <div className="font-bold flex items-center gap-1.5 text-bloom-blue mb-1">
                  <Info className="w-3.5 h-3.5" /> Refund Policy
                </div>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li>Refund requests are reviewed within 2–3 business days.</li>
                  <li>
                    Approved refunds will be processed to the original payment
                    method.
                  </li>
                </ul>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSubView('bills')}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-bloom-blue hover:bg-bloom-blueDark text-white font-semibold"
                >
                  Submit Refund Request
                </button>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">
                Payment Summary
              </h3>
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice Number</span>
                <span className="font-bold">{activeInvoice.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid</span>
                <span className="font-bold">
                  ₹{activeInvoice.amount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100">
                <span className="font-bold text-emerald-700">
                  Refundable Amount
                </span>
                <span className="font-extrabold text-emerald-700">
                  ₹{activeInvoice.amount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">
                Appointment Summary
              </h3>
              <div className="flex justify-between">
                <span className="text-slate-500">Doctor</span>
                <span className="font-bold">{activeInvoice.doctor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Department</span>
                <span>{activeInvoice.department}</span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    );
  }

  /* 4. Main Bills & Payments + Payment Overview Toggle */
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Bills &amp; Payments
          </h1>
          <p className="text-xs text-slate-500">
            View your invoices, payments and download receipts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setSubView((v) => (v === 'overview' ? 'bills' : 'overview'))
            }
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            {subView === 'overview' ? 'Bills Table' : 'Payment Overview'}
          </button>
          {onViewProfile && (
            <button
              type="button"
              onClick={onViewProfile}
              className="px-3.5 py-2 rounded-xl border border-bloom-blue/40 bg-white hover:bg-blue-50 text-xs font-semibold text-bloom-blue"
            >
              View Profile
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-800 font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
          <button type="button" onClick={() => setToast('')}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-blue-50 text-bloom-blue flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500">Total Invoices</div>
            <div className="text-lg font-extrabold text-slate-900">
              {summary.totalCount}
            </div>
            <div className="text-xs font-bold text-slate-700">
              ₹{summary.totalAmount.toLocaleString('en-IN')}.00
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500">Total Paid</div>
            <div className="text-lg font-extrabold text-slate-900">
              {summary.paidCount}
            </div>
            <div className="text-xs font-bold text-emerald-600">
              ₹{summary.paidAmount.toLocaleString('en-IN')}.00
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500">Pending Payments</div>
            <div className="text-lg font-extrabold text-slate-900">
              {summary.pendingCount}
            </div>
            <div className="text-xs font-bold text-amber-600">
              ₹{summary.pendingAmount.toLocaleString('en-IN')}.00
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500">Refunds Received</div>
            <div className="text-lg font-extrabold text-slate-900">
              {summary.refundCount}
            </div>
            <div className="text-xs font-bold text-purple-600">
              ₹{summary.refundAmount.toLocaleString('en-IN')}.00
            </div>
          </div>
        </div>
      </div>

      {subView === 'overview' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-teal-50 text-bloom-teal flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {patientName}
                </div>
                <div className="text-xs text-slate-500">
                  UHID: {patient?.id || 'HMH123456'} ·{' '}
                  {patient?.gender || 'Male'} · {patient?.age || '42 Years'}
                </div>
              </div>
            </div>
          </section>

          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Recent Transactions
            </h2>
            <div className="divide-y divide-slate-100">
              {invoices.slice(0, 4).map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => {
                    setActiveInvoice(inv);
                    setSubView('invoice');
                  }}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 rounded-xl px-2 transition"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {inv.description}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Invoice #{inv.id} · {inv.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : inv.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-purple-50 text-purple-700'
                        }`}
                      >
                        {inv.status}
                      </span>
                      <div className="text-xs font-bold text-slate-900 mt-0.5">
                        ₹{inv.amount.toFixed(2)}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* Invoices & Payments Table */
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-bold text-slate-900">
              Invoices &amp; Payments
            </h2>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700"
              >
                <option>All Status</option>
                <option>Paid</option>
                <option>Pending</option>
                <option>Refunded</option>
              </select>
              <button
                type="button"
                onClick={() => setToast('Downloaded full payment statement.')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Statement</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-y border-slate-100 bg-slate-50/70 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Invoice No.</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Payment Mode</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-semibold text-bloom-blue">
                      {inv.id}
                    </td>
                    <td className="py-3 px-3 text-slate-600">{inv.date}</td>
                    <td className="py-3 px-3 text-slate-800 font-medium">
                      {inv.description}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900">
                      ₹{inv.amount.toFixed(2)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : inv.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-purple-50 text-purple-700'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">{inv.mode}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {inv.status === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() => handlePayNow(inv)}
                            className="px-3 py-1 rounded-lg bg-bloom-blue hover:bg-bloom-blueDark text-white font-semibold"
                          >
                            ₹ Pay Now
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveInvoice(inv);
                                setSubView('invoice');
                              }}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-bloom-blue text-bloom-blue font-semibold"
                            >
                              View &amp; Receipt
                            </button>
                            {inv.status === 'Paid' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveInvoice(inv);
                                  setSubView('refund');
                                }}
                                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-purple-400 text-purple-600 font-semibold"
                              >
                                Refund
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
