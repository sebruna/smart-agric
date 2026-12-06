import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import FarmerLayout from './FarmerLayout.jsx';
import { Plus, Edit2, Trash2, Image as ImageIcon, Check, X } from 'lucide-react';
import api from '../../api.js';

const FarmerCrops = () => {
    const [showModal, setShowModal] = useState(false);
    const [editingCrop, setEditingCrop] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [crops, setCrops] = useState([]);
    const [fields, setFields] = useState([]);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        field_id: '',
        crop_type: '',
        description: '',
        quantity_available: '',
        unit: 'kg',
        estimated_price_per_unit: '',
        status: 'Growing'
    });

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            // 1. Fetch Farmer's Fields for the dropdown selection
            const fieldsResponse = await api.get('/field/get',);
            const fieldsData = await fieldsResponse.data;
            if (!fieldsResponse.status === 200) throw new Error(fieldsData.message || 'Failed to sync fields.');
            setFields(fieldsData);

            // 2. Fetch Farmer's Crops (assuming a generic crops endpoint exists or filtering on backend)
            // For now, we will fetch crops. Ensure your backend route router is hooked up!
            const cropsResponse = await api.get('/crop/get',);
            const cropsData = await cropsResponse.data;
            if (cropsResponse.status === 200) setCrops(cropsData);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenModal = (crop = null) => {
        if (crop) {
            setEditingCrop(crop);
            setFormData({
                field_id: crop.field_id,
                crop_type: crop.crop_type,
                description: crop.description || '',
                quantity_available: crop.quantity_available,
                unit: crop.unit,
                estimated_price_per_unit: crop.estimated_price_per_unit,
                status: crop.status
            });
            setPreviewUrl(crop.image_url ? `https://smart-agrics.onrender.com/${crop.image_url}` : '');
        } else {
            setEditingCrop(null);
            setFormData({
                field_id: '',
                crop_type: '',
                description: '',
                quantity_available: '',
                unit: 'kg',
                estimated_price_per_unit: '',
                status: 'Growing'
            });
            setPreviewUrl('');
        }
        setSelectedFile(null);
        setShowModal(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            data.append('field_id', formData.field_id);
            data.append('crop_type', formData.crop_type);
            data.append('description', formData.description);
            data.append('quantity_available', formData.quantity_available);
            data.append('unit', formData.unit);
            data.append('estimated_price_per_unit', formData.estimated_price_per_unit);
            data.append('status', formData.status);
            
            if (selectedFile) {
                data.append('image_url', selectedFile); // Key MUST match Multer upload middleware field name
            }
          
            if (editingCrop) {
                await api.put(`/crop/${editingCrop.id}`, data,);
                alert('Crop updated successfully!');
            } else {
                await api.post(`/crop/add`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                alert('Crop added successfully!');
            }
          
            setShowModal(false);
            fetchData();;
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to save crop.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (cropId) => {
        if (!window.confirm('Are you sure you want to delete this crop entry?')) return;
        try {
            await api.delete(`/farmers/${cropId}/crops`);
            alert('Crop removed.');
            fetchData();;
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete crop.');
        }
    };

    return (
        <FarmerLayout>
            
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Crop Listings & Statuses</h2>
                    <p className="text-sm text-gray-500">Update plant growth stages and inventory levels</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm px-4 py-2 rounded-lg flex items-center gap-2 transition"
                >
                    <Plus className="w-4 h-4" /> Add New Crop
                </button>
            </div>

            {/* Crops Cards List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {crops.map((crop) => (
                    <div key={crop.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col justify-between">
                        <div>
                            <div className="h-44 bg-gray-100 relative">
                                <img
                                    src={`https://smart-agrics.onrender.com/${crop.image_url}`}
                                    alt={crop.crop_type + ' - ' + crop.image_url}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                    e.target.onerror = null;
                                    }}
                                />
                                <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-md text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full shadow">
                                    {crop.status}
                                </span>
                            </div>
                              
                            <div className="p-5">
                                <h3 className="text-lg font-bold text-gray-900">{crop.crop_name}</h3>
                                <p className="text-gray-600 text-xs mt-1 line-clamp-2">{crop.description || 'No description provided.'}</p>
                                
                                <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs">
                                    <div>
                                        <span className="text-gray-400 block">Est. Price</span>
                                        <span className="font-bold text-emerald-600 text-sm">Ugx-{crop.estimated_price_per_unit} / {crop.unit}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-400 block">Quantity</span>
                                        <span className="font-semibold text-gray-700 text-sm">{crop.quantity_available} {crop.unit}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                            
                        <div className="p-5 pt-0 flex gap-2">
                            <button
                                onClick={() => handleOpenModal(crop)}
                                className="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-lg flex items-center justify-center gap-1 transition"
                            >
                                <Edit2 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                                onClick={() => handleDelete(crop.id)}
                                className="py-1.5 px-3 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium rounded-lg flex items-center justify-center transition"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            {/* Add / Edit Crop Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingCrop ? 'Edit Crop Details' : 'Add New Crop / Plant'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Target Field Assignment</label>
                                <select
                                    name="field_id"
                                    value={formData.field_id}
                                    onChange={(e) => setFormData({ ...formData, field_id: e.target.value })}
                                    required
                                    className="mt-1 block w-full text-sm rounded-lg border border-stone-300 p-2.5 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-stone-900"
                                >
                                    <option value="">Select a plot allocation...</option>
                                    {fields.map(field => (
                                        <option key={field.id} value={field.id}>{field.name} ({field.size_hectares} Ha)</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">Crop Variety / Strain</label>
                                <input
                                    type="text"
                                    name="crop_type"
                                    value={formData.crop_type}
                                    onChange={(e) => setFormData({ ...formData, crop_type: e.target.value })}
                                    required
                                    placeholder="e.g. Yellow Maize, Roma Tomatoes"
                                    className="mt-1 block w-full text-sm rounded-lg border border-stone-300 p-2.5 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-stone-900"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Quantity Available</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.quantity_available}
                                        onChange={(e) => setFormData({ ...formData, quantity_available: e.target.value })}
                                        className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Unit</label>
                                    <select
                                        value={formData.unit}
                                        onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                        className="w-full border rounded-lg px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                                    >
                                        <option value="kg">kg</option>
                                        <option value="bags">bags</option>
                                        <option value="tons">tons</option>
                                        <option value="boxes">boxes</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Price per Unit ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.estimated_price_per_unit}
                                        onChange={(e) => setFormData({ ...formData, estimated_price_per_unit: e.target.value })}
                                        className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Crop Growth Status</label>
                                    <select
                                        value={formData.crop_status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full border rounded-lg px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                                    >
                                        <option value="Planted">Planted</option>
                                        <option value="Growing">Growing</option>
                                        <option value="Ready for Harvest">Ready for Harvest</option>
                                        <option value="Harvested">Harvested</option>
                                        <option value="Sold Out">Sold Out</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
                                <textarea
                                    rows="2"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Details regarding soil type, organic certification, etc."
                                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Photo Upload Input */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Crop Photo</label>
                                <div className="flex items-center gap-4 border rounded-lg p-3 bg-gray-50">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" className="w-16 h-16 object-cover rounded-lg border" />
                                    ) : (
                                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                                            <ImageIcon className="w-6 h-6" />
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                                    />
                                </div>
                            </div>
                              
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                                >
                                  Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm"
                                >
                                    {loading ? 'Saving...' : 'Save Crop'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
        </FarmerLayout>
    );
};

export default FarmerCrops;