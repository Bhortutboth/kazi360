import React, { useState } from 'react';
import { CheckSquare, Plus, Printer, Square } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { InvoiceRecord } from '../../types/kazi';

export function PaymentsInvoicesView() {
  const {
    profile,
    paymentProfile,
    invoices,
    updatePaymentProfile,
    togglePaymentChecklistItem,
    createInvoice,
    updateInvoiceStatus,
  } = useApp();

  const [preferredMethod, setPreferredMethod] = useState(paymentProfile.preferredMethod);
  const [currency, setCurrency] = useState(paymentProfile.currency);
  const [billingName, setBillingName] = useState(paymentProfile.billingName);
  const [payoutReference, setPayoutReference] = useState(paymentProfile.payoutReference);
  const [taxNote, setTaxNote] = useState(paymentProfile.taxNote);
  const [paySaved, setPaySaved] = useState(false);

  // Invoice form state
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-2026-00${43 + invoices.length}`);
  const [clientName, setClientName] = useState('KaziTech Solutions');
  const [serviceDescription, setServiceDescription] = useState('');
  const [amount, setAmount] = useState('850');
  const [invCurrency, setInvCurrency] = useState(paymentProfile.currency || 'USD');
  const [issueDate, setIssueDate] = useState('2026-11-27');
  const [dueDate, setDueDate] = useState('2026-12-11');
  const [invStatus, setInvStatus] = useState<InvoiceRecord['status']>('sent');

  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(invoices[0]?.id ?? '');

  const selectedInvoice = invoices.find((i) => i.id === selectedInvoiceId) || invoices[0] || null;

  const handleSavePaymentProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePaymentProfile({
      preferredMethod: preferredMethod.trim(),
      currency: currency.trim(),
      billingName: billingName.trim(),
      payoutReference: payoutReference.trim(),
      taxNote: taxNote.trim(),
    });
    setPaySaved(true);
    setTimeout(() => setPaySaved(false), 3000);
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!clientName.trim() || !serviceDescription.trim() || Number.isNaN(numAmount) || numAmount <= 0) {
      return;
    }
    const created = await createInvoice({
      invoiceNumber: invoiceNumber.trim(),
      clientName: clientName.trim(),
      serviceDescription: serviceDescription.trim(),
      amount: numAmount,
      currency: invCurrency.trim() || 'USD',
      issueDate,
      dueDate,
      status: invStatus,
    });
    setSelectedInvoiceId(created.id);
    setInvoiceNumber(`INV-2026-00${44 + invoices.length}`);
    setServiceDescription('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-950">
          Payment Readiness & Invoicing
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Configure cross-border payout preferences and generate professional printable invoices for
          employers.
        </p>
      </div>

      {/* Payment Readiness Setup */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSavePaymentProfile}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 className="font-display text-lg font-semibold text-slate-950">Payment Profile</h2>
            <span className="text-xs font-mono font-semibold text-emerald-700 uppercase">
              Status: {paymentProfile.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Preferred Payment Method
              </label>
              <input
                type="text"
                value={preferredMethod}
                onChange={(e) => setPreferredMethod(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="KES">KES</option>
                <option value="UGX">UGX</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Payout Account Reference
              </label>
              <input
                type="text"
                value={payoutReference}
                onChange={(e) => setPayoutReference(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Invoice Billing Name
              </label>
              <input
                type="text"
                value={billingName}
                onChange={(e) => setBillingName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tax & Contracting Note
              </label>
              <input
                type="text"
                value={taxNote}
                onChange={(e) => setTaxNote(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {paySaved ? (
              <span className="text-xs font-medium text-emerald-700">Payment profile saved.</span>
            ) : (
              <span className="text-xs text-slate-500">Private billing details stay restricted to you.</span>
            )}
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
            >
              Save Payment Settings
            </button>
          </div>
        </form>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-950">
            Payment Readiness Checklist
          </h2>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {paymentProfile.checklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => togglePaymentChecklistItem(item.id)}
                className="w-full p-3.5 flex items-start gap-3 text-left hover:bg-slate-50 transition-colors"
              >
                {item.completed ? (
                  <CheckSquare className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                )}
                <span className="text-sm text-slate-800">{item.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Invoice Generator + Printable Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleCreateInvoice}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-slate-950">Generate Invoice</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Invoice Number</label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Status</label>
                <select
                  value={invStatus}
                  onChange={(e) => setInvStatus(e.target.value as InvoiceRecord['status'])}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-600 mb-1">Client / Employer</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-600 mb-1">Service Description</label>
                <textarea
                  rows={2}
                  value={serviceDescription}
                  onChange={(e) => setServiceDescription(e.target.value)}
                  placeholder="e.g. Junior Web Developer Sprint 2 — UI Components & API Integration"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Amount</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Currency</label>
                <select
                  value={invCurrency}
                  onChange={(e) => setInvCurrency(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="KES">KES</option>
                  <option value="UGX">UGX</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Issue Date</label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" />
              <span>Create Invoice</span>
            </button>
          </form>

          {/* Invoice History List */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-950">Invoices ({invoices.length})</h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => setSelectedInvoiceId(inv.id)}
                  className={`p-3 cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                    selectedInvoice?.id === inv.id ? 'bg-slate-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-xs font-mono font-semibold text-slate-900">
                      {inv.invoiceNumber} · {inv.clientName}
                    </p>
                    <p className="text-xs text-slate-500">Due {inv.dueDate}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                      {inv.currency} {inv.amount.toLocaleString()}
                    </p>
                    <p className="text-[11px] capitalize text-emerald-700">{inv.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Printable Invoice Preview */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-slate-950">
              Printable Invoice View
            </h2>
            {selectedInvoice && (
              <div className="flex items-center gap-2">
                <select
                  aria-label="Invoice status"
                  value={selectedInvoice.status}
                  onChange={(e) =>
                    updateInvoiceStatus(selectedInvoice.id, e.target.value as InvoiceRecord['status'])
                  }
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            )}
          </div>

          {selectedInvoice ? (
            <div
              id="printable-invoice"
              className="bg-white border border-slate-200 rounded-xl p-8 space-y-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                  <p className="font-display text-xl font-bold text-slate-950">KAZI360 INVOICE</p>
                  <p className="text-xs font-mono text-slate-500 mt-1">
                    Verified Passport Reference: {profile.passportId}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-bold text-slate-950">
                    {selectedInvoice.invoiceNumber}
                  </p>
                  <p className="text-xs uppercase font-mono text-emerald-700 mt-0.5">
                    Status: {selectedInvoice.status}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">FROM (SERVICE PROVIDER)</p>
                  <p className="font-semibold text-slate-950">{paymentProfile.billingName || profile.fullName}</p>
                  <p className="text-slate-600">{profile.location}</p>
                  <p className="text-xs text-slate-500 mt-1">{paymentProfile.taxNote}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">BILL TO (CLIENT)</p>
                  <p className="font-semibold text-slate-950">{selectedInvoice.clientName}</p>
                  <p className="text-xs text-slate-600 mt-2">
                    Issue Date: <span className="font-mono">{selectedInvoice.issueDate}</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    Due Date: <span className="font-mono">{selectedInvoice.dueDate}</span>
                  </p>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                    <tr>
                      <th className="py-3 px-4 font-medium">Service Description</th>
                      <th className="py-3 px-4 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-4 px-4 text-slate-800">{selectedInvoice.serviceDescription}</td>
                      <td className="py-4 px-4 text-right font-mono font-semibold text-slate-950 tabular-nums">
                        {selectedInvoice.currency} {selectedInvoice.amount.toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-50 border-t border-slate-200">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">Total Due</td>
                      <td className="py-3 px-4 text-right font-mono text-lg font-bold text-slate-950 tabular-nums">
                        {selectedInvoice.currency} {selectedInvoice.amount.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="pt-4 border-t border-slate-200 text-xs text-slate-600 flex flex-wrap justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-800">Payment Corridor</p>
                  <p>
                    {paymentProfile.preferredMethod} · {paymentProfile.payoutReference}
                  </p>
                </div>
                <p className="text-slate-500">Generated via KAZI360 Work-Readiness Platform</p>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Select or create an invoice to preview and print.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
