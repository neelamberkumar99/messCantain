import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import GlobalHeader from '../../components/GlobalHeader';
import { billingService } from '../../api/index';

const StudentBill = () => {
  const [bill, setBill] = useState(null);
  const [history, setHistory] = useState([]);
  const [dailyDues, setDailyDues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showPayModal, setShowPayModal] = useState(false);
  const [targetBill, setTargetBill] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [paying, setPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [upiValue, setUpiValue] = useState('');
  const [cardNumber, setCardNumber] = useState('');

  const fetchBillData = async () => {
    try {
      setLoading(true);
      const [billRes, historyRes, breakdownRes] = await Promise.all([
        billingService.getLiveBill().catch(e => ({ data: { total: 0 } })),
        billingService.getBillHistory().catch(e => ({ bills: [] })),
        billingService.getDailyBreakdown().catch(e => ({ data: [] }))
      ]);
      setBill(billRes.data || billRes);
      setHistory(historyRes.bills || []);
      setDailyDues(breakdownRes.data || []);
    } catch (err) {
      console.error('Error fetching bill:', err);
      setError(err.message || 'Failed to load bill data');
    } finally {
      setLoading(false);
    }
  };

  // Fetch bill and history on component mount
  useEffect(() => {
    fetchBillData();
  }, []);

  const handlePaymentClick = (target = null) => {
    if (!target) {
      // Find the first unpaid bill in history
      const unpaid = history.find(h => h.status !== 'paid');
      if (!unpaid) {
        alert('You have no outstanding monthly bills to pay. Fines and canteen charges will consolidate on the 1st of next month.');
        return;
      }
      setTargetBill(unpaid);
    } else {
      setTargetBill(target);
    }
    setPaymentSuccess(false);
    setShowPayModal(true);
  };

  const executePayment = async (e) => {
    e.preventDefault();
    if (!targetBill) return;
    setPaying(true);
    try {
      await billingService.payBill(targetBill._id, selectedMethod);
      setPaymentSuccess(true);
      setTimeout(() => {
        setShowPayModal(false);
        fetchBillData();
      }, 2000);
    } catch (err) {
      alert(err.message || 'Payment execution failed');
    } finally {
      setPaying(false);
    }
  };

  const transactions = history.filter(h => h.status === 'paid') || [];

  return (
    <div className="bg-surface text-on-surface min-h-screen">
      <Sidebar role="student" />
      <GlobalHeader title="My Bill" role="Student" />

      <main className="ml-72 pt-24 px-8 pb-12">
        {/* Error Message */}
        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl text-sm font-bold flex items-center gap-2">
            <span className="material-symbols-outlined">error</span>
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin text-4xl mb-4">⏳</div>
              <p className="text-slate-500 font-bold">Loading your bill...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Page Header */}
            <div className="flex justify-between items-end mb-10">
              <div>
                <h2 className="text-4xl font-extrabold text-on-surface tracking-tight leading-tight">My Bill</h2>
                <p className="text-on-surface-variant mt-2 text-lg">Your mess and canteen charges for the current month.</p>
              </div>
              <button 
                className="bg-primary text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                onClick={() => handlePaymentClick()}
              >
                <span className="material-symbols-outlined text-lg">payments</span>
                Pay Current Due
              </button>
            </div>

            {/* Summary Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
              <SummaryCard icon="payments" label="Total Accrued" sub="Current Cycle" value={`₹${(bill?.total || 0).toFixed(2)}`} color="primary" />
              <SummaryCard icon="restaurant_menu" label="Diet Total" value={`₹${(bill?.diet?.dietCharges || 0).toFixed(2)}`} color="secondary" />
              <SummaryCard icon="shopping_cart" label="Canteen Total" value={`₹${(bill?.canteen?.canteenCharges || 0).toFixed(2)}`} color="tertiary" />
              <SummaryCard icon="report_problem" label="Overdue Fines" value={`₹${(bill?.fines || 0).toFixed(2)}`} color="error" />
            </div>

            <div className="grid grid-cols-12 gap-10">
              {/* Main Content Column */}
              <div className="col-span-12 lg:col-span-8 space-y-10">
                {/* Table Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold tracking-tight text-slate-900">Daily Charge Breakdown</h3>
                  <div className="flex gap-2">
                     <span className="px-4 py-2 bg-slate-100 rounded-xl text-[10px] font-black uppercase text-slate-400">Current Month</span>
                  </div>
                </div>

                {/* Daily Dues Table */}
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Date</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Diet</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Canteen</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Fine</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {dailyDues.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-8 py-12 text-center">
                            <div className="flex flex-col items-center gap-4 opacity-20">
                              <span className="material-symbols-outlined text-6xl">receipt_long</span>
                              <p className="text-slate-400 font-bold uppercase tracking-widest">No charges recorded yet this month</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        dailyDues.map((row, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-8 py-6 text-sm font-bold text-slate-900">
                              {row.isAdjustment ? (
                                <span className="text-primary flex items-center gap-2">
                                  <span className="material-symbols-outlined text-xs">info</span>
                                  {row.label}
                                </span>
                              ) : (
                                new Date(row.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                              )}
                            </td>
                            <td className="px-8 py-6 text-sm font-medium text-slate-600 text-right">₹{(row.diet || 0).toFixed(2)}</td>
                            <td className="px-8 py-6 text-sm font-medium text-slate-600 text-right">₹{(row.canteen || 0).toFixed(2)}</td>
                            <td className="px-8 py-6 text-sm font-bold text-red-600 text-right">₹{(row.fine || 0).toFixed(2)}</td>
                            <td className="px-8 py-6 text-sm font-black text-slate-900 text-right">₹{(row.total || 0).toFixed(2)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Monthly Bill History Section */}
                <section className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                    <h3 className="text-xl font-bold tracking-tight">Settled Monthly Bills</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Bill Period</th>
                          <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Accrued Amount</th>
                          <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Paid Amount</th>
                          <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Status</th>
                          <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Governance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {history.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="px-8 py-12 text-center text-slate-400 font-bold uppercase tracking-widest opacity-30">
                              No historical records found
                            </td>
                          </tr>
                        ) : (
                          history.map((bill, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-8 py-6 text-sm font-bold text-slate-900">
                                {new Date(bill.year, bill.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
                              </td>
                              <td className="px-8 py-6 text-sm font-black text-slate-900 text-right">₹{(bill.totalAmount || 0).toFixed(2)}</td>
                              <td className="px-8 py-6 text-sm font-black text-green-600 text-right">₹{(bill.paidAmount || 0).toFixed(2)}</td>
                              <td className="px-8 py-6 text-right">
                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                  bill.status === 'paid' ? 'bg-green-100 text-green-700' : 
                                  bill.status === 'unpaid' ? 'bg-amber-100 text-amber-700' : 
                                  'bg-red-100 text-red-700'
                                }`}>
                                  {bill.status}
                                </span>
                              </td>
                              <td className="px-8 py-6 text-right">
                                {bill.status !== 'paid' ? (
                                  <button 
                                    className="px-4 py-2 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-md shadow-primary/10"
                                    onClick={() => handlePaymentClick(bill)}
                                  >
                                    Pay Now
                                  </button>
                                ) : (
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Settled</span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {/* Sidebar Column */}
              <div className="col-span-12 lg:col-span-4 space-y-10">
                {/* Fine Logic Breakdown */}
                <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm">
                  <div className="flex items-center gap-4 mb-8 text-slate-900">
                    <div className="p-3 bg-slate-50 rounded-2xl">
                      <span className="material-symbols-outlined text-2xl font-black">policy</span>
                    </div>
                    <h3 className="text-xl font-bold tracking-tight">Billing Policy</h3>
                  </div>
                  <div className="space-y-6">
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      Bills are generated on the <span className="text-slate-900 font-bold">1st of every month</span> for the preceding cycle. All canteen and mess charges are consolidated into a single post-paid invoice.
                    </p>
                    <div className="bg-slate-50 p-6 rounded-2xl space-y-4">
                       <div className="flex justify-between">
                          <span className="text-[10px] font-black uppercase text-slate-400">Grace Period</span>
                          <span className="text-[10px] font-black uppercase text-slate-900">7 Days</span>
                       </div>
                       <div className="flex justify-between">
                          <span className="text-[10px] font-black uppercase text-slate-400">Late Fee</span>
                          <span className="text-[10px] font-black uppercase text-slate-900">₹10 / Day</span>
                       </div>
                    </div>
                  </div>
                </div>

                {/* Offline Payment Info */}
                <div className="bg-slate-900 text-white rounded-[2.5rem] p-10 shadow-2xl shadow-slate-900/10">
                  <h4 className="text-xl font-bold mb-4">Payment Methods</h4>
                  <p className="text-sm text-slate-400 mb-8 font-medium leading-relaxed">
                    We support both online and offline settlements. For cash or cheque payments, please visit the hostel accounts office between 10 AM and 4 PM.
                  </p>
                  <div className="flex items-center gap-3 text-primary">
                     <span className="material-symbols-outlined">call</span>
                     <span className="text-xs font-black uppercase tracking-widest">+91 98765 43210</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Download FAB */}
      <button className="fixed bottom-10 right-10 w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 hover:scale-110 active:scale-95 transition-all z-50 group">
        <span className="material-symbols-outlined text-3xl group-hover:rotate-12 transition-transform">download</span>
      </button>

      {/* Premium Mock Payment Modal */}
      {showPayModal && targetBill && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowPayModal(false)}></div>
          <div className="relative bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col justify-between min-h-[550px] animate-in fade-in zoom-in duration-300">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-primary to-primary-container p-8 text-white px-10 flex justify-between items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl -mr-16 -mt-16"></div>
              <div className="relative z-10">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Real-time Settlement Hub</p>
                <h3 className="text-2xl font-black mt-1">Settle Bill period: {new Date(targetBill.year, targetBill.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
              </div>
              <button onClick={() => setShowPayModal(false)} className="relative z-10 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Content */}
            {paymentSuccess ? (
              <div className="p-10 flex-1 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center shadow-xl shadow-green-500/10 animate-bounce">
                  <span className="material-symbols-outlined text-4xl font-black">check</span>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-slate-900">Settlement Verified</h4>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-2">TXN ID: MOCK_TXN_{Math.random().toString(36).substring(2, 9).toUpperCase()}</p>
                  <p className="text-slate-500 text-sm mt-4 font-medium max-w-xs leading-relaxed">Your payment has been successfully cleared and recorded in the system ledger.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={executePayment} className="p-10 flex-1 flex flex-col justify-between">
                <div className="space-y-6">
                  {/* Bill Details */}
                  <div className="bg-slate-50 p-6 rounded-2xl flex justify-between items-center border border-slate-100/50">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Consolidated Balance</p>
                      <h4 className="text-2xl font-black text-slate-900 mt-1">₹{(targetBill.totalAmount || 0).toFixed(2)}</h4>
                    </div>
                    <span className="px-4 py-1 bg-amber-50 text-amber-700 text-[10px] font-black uppercase tracking-widest rounded-full">Outstanding</span>
                  </div>

                  {/* Method Select */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Payment Modality</label>
                    <div className="grid grid-cols-3 gap-4">
                      {['upi', 'card', 'net'].map(method => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setSelectedMethod(method)}
                          className={`p-4 rounded-xl flex flex-col items-center justify-center gap-2 border font-bold text-xs uppercase tracking-widest transition-all ${
                            selectedMethod === method 
                              ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/10' 
                              : 'bg-white text-slate-400 border-slate-100 hover:bg-slate-50'
                          }`}
                        >
                          <span className="material-symbols-outlined text-lg">
                            {method === 'upi' ? 'qr_code_scanner' : method === 'card' ? 'credit_card' : 'account_balance'}
                          </span>
                          <span className="text-[9px]">{method === 'upi' ? 'UPI' : method === 'card' ? 'Card' : 'Net Banking'}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Method Form Fields */}
                  {selectedMethod === 'upi' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="text-center">
                          {/* Simulated QR Code */}
                          <div className="w-32 h-32 bg-white p-2 rounded-xl mx-auto shadow-sm border border-slate-100 flex items-center justify-center relative overflow-hidden">
                            <span className="material-symbols-outlined text-6xl text-slate-700">qr_code_2</span>
                          </div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-3">Scan to settle dynamically</p>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Or Settle via UPI VPA</label>
                        <input
                          type="text"
                          placeholder="e.g. resident@upi"
                          value={upiValue}
                          onChange={(e) => setUpiValue(e.target.value)}
                          className="w-full bg-slate-50 border-none rounded-xl p-4 text-xs font-bold shadow-inner"
                        />
                      </div>
                    </div>
                  )}

                  {selectedMethod === 'card' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Card Number</label>
                        <input
                          type="text"
                          placeholder="4111 2222 3333 4444"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full bg-slate-50 border-none rounded-xl p-4 text-xs font-bold shadow-inner"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Expiry</label>
                          <input type="text" placeholder="MM/YY" className="w-full bg-slate-50 border-none rounded-xl p-4 text-xs font-bold shadow-inner" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">CVV</label>
                          <input type="password" placeholder="***" className="w-full bg-slate-50 border-none rounded-xl p-4 text-xs font-bold shadow-inner" />
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedMethod === 'net' && (
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Institutional Bank Node</label>
                      <select className="w-full bg-slate-50 border-none rounded-xl p-4 text-xs font-bold shadow-inner appearance-none">
                        <option>State Bank of India</option>
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>Axis Bank</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <button
                  type="submit"
                  disabled={paying}
                  className="w-full mt-8 py-5 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-slate-900/10 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  {paying ? 'Processing Gateway...' : 'Authorize Settlement'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ icon, label, sub, value, color }) => (
  <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
    <div className="flex items-center justify-between mb-8">
      <div className={`w-12 h-12 bg-${color}/10 rounded-2xl flex items-center justify-center text-${color} group-hover:bg-${color} group-hover:text-white transition-all`}>
        <span className="material-symbols-outlined text-2xl">{icon}</span>
      </div>
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <div>
      {sub && <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{sub}</p>}
      <h3 className="text-3xl font-black text-slate-900">{value}</h3>
    </div>
  </div>
);

export default StudentBill;
