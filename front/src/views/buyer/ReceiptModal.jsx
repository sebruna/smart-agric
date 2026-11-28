import React from 'react';
import { CheckCircle, X, Download } from 'lucide-react';

const ReceiptModal = ({ receipt, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative border border-gray-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 rounded-full p-1 hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Payment Receipt</h3>
          <p className="text-xs text-gray-500">{receipt.name}</p>
        </div>
        <div>
          <div className="flex justify-between flex-col border-b pb-2 mb-2">
            <span className="font-mono font-bold text-gray-800">ORDER DATE: {receipt.order_date.split('T')[0]}</span>
            <p className="text-gray-600"><span className="font-mono font-bold text-gray-800">FARM: </span>{receipt.name}</p>
            <p className="text-gray-600"><span className="font-mono font-bold text-gray-800">LOCATION: </span>{receipt.farm_location}</p>
            <p className="text-gray-600"><span className="font-mono font-bold text-gray-800">FARMER: </span>{receipt.farmer_name}</p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm border border-gray-200/60 mb-6">
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Receipt ID</span>
            <span className="font-mono font-bold text-gray-800">#REC-{receipt.deal_id}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Crop Name</span>
            <span className="font-semibold text-gray-800">{receipt.crop_type}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Rate / Unit</span>
            <span className="font-semibold text-gray-800">Ugx-{receipt.offer_price}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Quantity</span>
            <span className="font-semibold text-gray-800">{receipt.quantity_kg} {receipt.unit}</span>
          </div>
          <div className="flex justify-between pt-1">
            <span className="text-gray-900 font-bold">Total Paid</span>
            <span className="text-lg font-extrabold text-emerald-600">Ugx {Number(receipt.total_amount)}/=</span>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg text-sm flex items-center justify-center gap-2 transition"
        >
          <Download className="w-4 h-4" /> Print / Save Receipt
        </button>
      </div>
    </div>
  );
};

export default ReceiptModal;