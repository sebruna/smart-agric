import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import BuyerLayout from './BuyerLayout.jsx';
import { FileText, DollarSign, Weight, RefreshCw, XCircle, Receipt, CreditCard } from 'lucide-react';
import api from '../../api.js';
import ReceiptModal from './ReceiptModal.jsx';

const BuyerOrders = () => {
    const { token } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedReceipt, setSelectedReceipt] = useState(null);

    const handleFetchReceipt = async (orderId, buyerId) => {
        try {
            const res = await api.get(`/orders/${orderId}/${buyerId}/receipt`);
            setSelectedReceipt(res.data);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to generate receipt.');
        }
    };

    const fetchOrders = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/orders', );
            const data = await response.data;
            if (!response.status === 200) throw new Error(data.message || 'Failed to pull order registries.');
            setOrders(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);
    console.log(selectedReceipt);

    const handlePay = async (orderId) => {
        if (!window.confirm('Confirm payment for this accepted deal?')) return;
        try {
            await api.put(`/orders/${orderId}/payment`, {
                payment_status: 'paid'
            });
            alert('Payment successful!');
        } catch (err) {
            alert(err.response?.data?.message || 'Payment failed.');
        }
    };

    const handleCancel = async (orderId, status) => {
        if (!window.confirm('Are you sure you want to cancel this pending deal?')) return;
        try {
            await api.put(`/orders/${orderId}/status`, {status});
            alert('Deal cancelled successfully.');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to cancel deal.');
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'accepted':
                return <span className="bg-green-100 text-green-800 text-xs px-2.5 py-1 rounded-full font-semibold">Accepted</span>;
            case 'pending':
                return <span className="bg-yellow-100 text-yellow-800 text-xs px-2.5 py-1 rounded-full font-semibold">Pending</span>;
            case 'rejected':
                return <span className="bg-red-100 text-red-800 text-xs px-2.5 py-1 rounded-full font-semibold">Rejected</span>;
            case 'cancelled':
                return <span className="bg-gray-100 text-gray-800 text-xs px-2.5 py-1 rounded-full font-semibold">Cancelled</span>;
            default:
                return null;
        }
    };

    return (
        <BuyerLayout>
            <div className="sm:flex sm:items-center sm:justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">My Orders & Offers</h2>
                    <p className="text-sm text-slate-500 mt-1">Track binding procurement proposals, values, and negotiation feedback loops.</p>
                </div>
                <button
                    onClick={fetchOrders}
                    className="mt-4 sm:mt-0 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    Sync Ledger
                </button>
            </div>

            {error && <div className="p-4 mb-6 bg-red-50 text-red-700 border border-red-200 rounded-xl text-sm">{error}</div>}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-sm text-slate-400">Downloading historical contracts...</div>
                ) : orders.length === 0 ? (
                    <div className="p-12 text-center flex flex-col items-center justify-center text-slate-400 gap-2">
                        <FileText size={36} className="text-slate-300" />
                        No purchase requests active yet. Navigate to the Marketplace Bazaars to pitch a crop contract.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm border-collapse">
                            <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-4">Crop Variety</th>
                                    <th className="px-6 py-4">Grower Node</th>
                                    <th className="px-6 py-4">Bid Parameters</th>
                                    <th className="px-6 py-4">Estimated Gross</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {orders.map((contract) => {
                                    const grossValue = (parseFloat(contract.offer_price) * parseFloat(contract.quantity_kg)).toFixed(2);
                                    return (
                                        <tr key={contract.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-semibold text-slate-900">{contract.crop_type}</td>
                                            <td className="px-6 py-4 text-slate-600">
                                                <div className="text-xs space-y-0.5">
                                                    <p className="flex items-center gap-1 text-slate-900 text-sm">{contract.farmer_name}</p>
                                                    <p className="flex items-center gap-1 text-slate-500 font-medium">{contract.email}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-xs space-y-0.5">
                                                    <p className="flex items-center gap-1 text-slate-500"><DollarSign size={12} /> {contract.offer_price} / kg</p>
                                                    <p className="flex items-center gap-1 text-slate-900 font-medium"><Weight size={12} /> {contract.quantity_kg} kg</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-slate-900 font-mono text-sm">${grossValue}</td>


                                            <td className="py-4 px-4">{getStatusBadge(contract.status)}</td>
                                            <td className="py-4 px-4">
                                                <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                                                    contract.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'
                                                }`}>
                                                    {contract.payment_status?.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-right space-x-2">
                                                {/* Pay Button */}
                                                {contract.status === 'accepted' && contract.payment_status === 'unpaid' && (
                                                    <button
                                                        onClick={() => handlePay(contract.id)}
                                                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3 py-1.5 rounded-md font-medium"
                                                    >
                                                        <CreditCard className="w-3.5 h-3.5" /> Pay
                                                    </button>
                                                )}

                                                {/* Receipt Button */}
                                                {contract.payment_status === 'paid' && (
                                                    <button
                                                        onClick={() => handleFetchReceipt(contract.id, contract.buyer_id)}
                                                        className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs px-3 py-1.5 rounded-md font-medium"
                                                    >
                                                        <Receipt className="w-3.5 h-3.5" /> Receipt
                                                    </button>
                                                )}

                                                {/* Cancel Button */}
                                                {contract.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleCancel(contract.id, 'cancelled')}
                                                        className="inline-flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 text-xs px-3 py-1.5 rounded-md font-medium"
                                                    >
                                                        <XCircle className="w-3.5 h-3.5" /> Cancel
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
                {selectedReceipt && (
                    <ReceiptModal
                        receipt={selectedReceipt}
                        onClose={() => setSelectedReceipt(null)}
                    />
                )}
            </div>
        </BuyerLayout>
    
    );
};

export default BuyerOrders;