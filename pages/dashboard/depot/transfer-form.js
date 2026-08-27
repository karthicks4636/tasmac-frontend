import React, { useState, useEffect } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';

// Fallback icons
const CalendarIcon = () => <span>📅</span>;
const UserIcon = () => <span>👤</span>;
const IdentificationIcon = () => <span>🆔</span>;
const BuildingOfficeIcon = () => <span>🏢</span>;
const MapPinIcon = () => <span>📍</span>;
const ClipboardDocumentListIcon = () => <span>📋</span>;
const ArrowPathIcon = () => <span>🔄</span>;
const PaperAirplaneIcon = () => <span>✈️</span>;
const XMarkIcon = () => <span>❌</span>;
const CheckCircleIcon = () => <span>✅</span>;
const InformationCircleIcon = () => <span>ℹ️</span>;

const TransferForm = () => {
    const router = useRouter();
    const reportId = router.query.id;
    
    // Form state
    const [formData, setFormData] = useState({
        uan: '',
        adhar: '',
        dob: '',
        doj: '',
        name: '',
        category: '',
        shop_worked: '',
        district_name: '',
        shop_no: ''
    });

    // UI state
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingUAN, setIsFetchingUAN] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [pageTitle, setPageTitle] = useState("Transfer Form");
    const [formStep, setFormStep] = useState(1);
    const [touchedFields, setTouchedFields] = useState({});

    useEffect(() => {
        checkAndHandleSession();
    }, []);

    // Handle UAN number input with debouncing
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (formData.uan.length >= 12 && !isFetchingUAN) {
                await fetchMemberDetails();
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [formData.uan]);

    const fetchMemberDetails = async () => {
        setIsFetchingUAN(true);
        setError(null);
        
        try {
            const params = { p_uan: formData.uan };
            console.log("Fetching member details with UAN:", formData.uan);
            
            const data = await fetchDynamicData(219, params);
            
            console.log("Full API 219 Response:", data);
            
            if (data?.status === true && data?.data && data.data.length > 0) {
                let memberData = data.data[0];
                
                console.log("Member data structure:", memberData);
                console.log("Available fields:", Object.keys(memberData || {}));
                
                // Try different possible field mappings
                const extractedData = {
                    adhar: memberData.adhar || 
                           memberData.aadhar || 
                           memberData.aadhaar || 
                           memberData.adharno ||
                           memberData.aadharno ||
                           memberData.uid ||
                           '',
                    
                    dob: formatDateForInput(memberData.dob || 
                                           memberData.dateofbirth || 
                                           memberData.birthdate ||
                                           memberData.dob_date),
                    
                    doj: formatDateForInput(memberData.doj || 
                                           memberData.dateofjoining || 
                                           memberData.joiningdate ||
                                           memberData.doj_date),
                    
                    name: memberData.name || 
                          memberData.fullname || 
                          memberData.membername ||
                          memberData.employeename ||
                          '',
                    
                    category: memberData.category || 
                              memberData.employeetype || 
                              memberData.membercategory ||
                              memberData.empcategory ||
                              '',
                    
                    shop_worked: memberData.shop_worked || 
                                memberData.previousshops || 
                                memberData.workshops ||
                                ''
                };
                
                console.log("Extracted data for form:", extractedData);
                
                setFormData(prev => ({
                    ...prev,
                    ...extractedData
                }));
                
                setFormStep(2);
                toast.success(
                    <div className="flex items-center space-x-2">
                        <CheckCircleIcon />
                        <span>Member details loaded successfully!</span>
                    </div>
                );
            } else if (data?.status === false) {
                const errorMsg = data?.response?.data || data?.message || "Member not found";
                console.error("API returned error:", errorMsg);
                toast.error(
                    <div className="flex items-center space-x-2">
                        <XMarkIcon />
                        <span>{errorMsg}</span>
                    </div>
                );
            } else {
                console.error("Unexpected API response format:", data);
                toast.error(
                    <div className="flex items-center space-x-2">
                        <XMarkIcon />
                        <span>Invalid response format from server</span>
                    </div>
                );
            }
        } catch (error) {
            console.error("Error fetching member details:", error);
            toast.error(
                <div className="flex items-center space-x-2">
                    <XMarkIcon />
                    <span>Failed to fetch member details. Please try again.</span>
                </div>
            );
        } finally {
            setIsFetchingUAN(false);
        }
    };

    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                console.warn("Invalid date string:", dateString);
                return '';
            }
            return date.toISOString().split('T')[0];
        } catch (error) {
            console.error("Error formatting date:", error, dateString);
            return '';
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setTouchedFields(prev => ({ ...prev, [name]: true }));
    };

    const handleUANChange = (e) => {
        const value = e.target.value.replace(/\D/g, '');
        setFormData(prev => ({ ...prev, uan: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        setSuccessMessage('');

        try {
            const validationError = validateForm();
            if (validationError) {
                setError(validationError);
                toast.error(validationError);
                setIsSubmitting(false);
                return;
            }

            const params = {
                p_uan: formData.uan,
                p_adhar: formData.adhar,
                p_dob: formData.dob,
                p_doj: formData.doj,
                p_name: formData.name,
                p_category: formData.category,
                p_shop_worked: formData.shop_worked,
                p_district_name: formData.district_name,
                p_shop_no: formData.shop_no
            };

            console.log("Submitting form data:", params);

            const data = await fetchDynamicData(220, params);
            
            console.log("API 220 Response:", data);

            if (data?.status === true) {
                setSuccessMessage("Transfer record created successfully!");
                toast.success(
                    <div className="flex items-center space-x-2">
                        <CheckCircleIcon />
                        <div>
                            <p className="font-semibold">Transfer Successful!</p>
                            <p className="text-sm">Member has been transferred to new shop.</p>
                        </div>
                    </div>,
                    { autoClose: 3000 }
                );
                
                setTimeout(() => {
                    handleReset();
                    setFormStep(1);
                }, 3000);
            } else {
                const errorMsg = data?.response?.data || data?.message || "Transfer failed";
                setError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (error) {
            console.error("Error submitting form:", error);
            setError("Failed to submit form. Please try again.");
            toast.error("Failed to submit form. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const validateForm = () => {
        const requiredFields = ['uan', 'adhar', 'name', 'dob', 'doj', 'category', 'district_name', 'shop_no'];
        for (const field of requiredFields) {
            if (!formData[field] || formData[field].trim() === '') {
                return `${field.replace('_', ' ')} is required`;
            }
        }
        
        if (formData.uan.length !== 12) {
            return "UAN must be exactly 12 digits";
        }
        
        if (formData.adhar.length !== 12) {
            return "Aadhar must be exactly 12 digits";
        }
        
        return null;
    };

    const handleReset = () => {
        setFormData({
            uan: '',
            adhar: '',
            dob: '',
            doj: '',
            name: '',
            category: '',
            shop_worked: '',
            district_name: '',
            shop_no: ''
        });
        setTouchedFields({});
        setError(null);
        setSuccessMessage('');
        setFormStep(1);
    };

    const getFieldStatus = (fieldName, value) => {
        if (!touchedFields[fieldName]) return '';
        if (!value || value.trim() === '') return 'error';
        return 'success';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <Seo title={pageTitle} />
            <PageHeader
                currentpage={pageTitle}
                activepage="Dashboard"
                mainpage={pageTitle}
            />
            
            <ToastContainer 
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
            />

            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Card */}
                <div className="bg-white rounded-2xl shadow-xl mb-8 overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <div className="bg-white/20 p-3 rounded-xl">
                                    <ClipboardDocumentListIcon />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-white">{pageTitle}</h1>
                                    <p className="text-blue-100">Transfer members to new shops</p>
                                </div>
                            </div>
                            <div className="hidden md:flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${formStep === 1 ? 'bg-white text-blue-600' : 'bg-white/20 text-white'}`}>
                                        1
                                    </div>
                                    <span className={`text-sm ${formStep === 1 ? 'text-white font-semibold' : 'text-blue-200'}`}>Enter UAN</span>
                                </div>
                                <div className="w-8 h-0.5 bg-white/30"></div>
                                <div className="flex items-center space-x-2">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${formStep === 2 ? 'bg-white text-blue-600' : 'bg-white/20 text-white'}`}>
                                        2
                                    </div>
                                    <span className={`text-sm ${formStep === 2 ? 'text-white font-semibold' : 'text-blue-200'}`}>Verify Details</span>
                                </div>
                                <div className="w-8 h-0.5 bg-white/30"></div>
                                <div className="flex items-center space-x-2">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isSubmitting ? 'bg-white text-blue-600' : 'bg-white/20 text-white'}`}>
                                        3
                                    </div>
                                    <span className="text-sm text-blue-200">Submit</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Container */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                            <div className="px-8 py-6 border-b border-gray-100">
                                <h2 className="text-xl font-semibold text-gray-800">Transfer Details</h2>
                                <p className="text-gray-600 mt-1">Enter member information for transfer</p>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8">
                                {error && (
                                    <ErrorMessageBox errorMessage={error} />
                                )}

                                {successMessage && (
                                    <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
                                        <div className="flex items-center">
                                            <CheckCircleIcon />
                                            <div>
                                                <p className="font-semibold text-green-800">{successMessage}</p>
                                                <p className="text-sm text-green-600 mt-1">Form will reset in a moment...</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Step 1: UAN Input */}
                                <div className={`transition-all duration-300 ${formStep === 1 ? 'block' : 'hidden'}`}>
                                    <div className="text-center py-8">
                                        <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                                            <IdentificationIcon />
                                        </div>
                                        <h3 className="text-xl font-semibold text-gray-800 mb-2">Enter UAN Number</h3>
                                        <p className="text-gray-600 mb-6">Start by entering the 12-digit UAN number to fetch member details</p>
                                        
                                        <div className="max-w-md mx-auto">
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <IdentificationIcon />
                                                </div>
                                                <input
                                                    type="text"
                                                    name="uan"
                                                    value={formData.uan}
                                                    onChange={handleUANChange}
                                                    className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                                    placeholder="Enter 12-digit UAN number"
                                                    maxLength="12"
                                                    pattern="\d{12}"
                                                    required
                                                    disabled={isFetchingUAN}
                                                />
                                                {isFetchingUAN && (
                                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                                        <Loader size="small" />
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-500 mt-2 text-left">
                                                <InformationCircleIcon />
                                                Enter complete UAN to auto-fetch member details
                                            </p>
                                            {formData.uan && formData.uan.length < 12 && (
                                                <p className="text-sm text-yellow-600 mt-1">
                                                    {12 - formData.uan.length} digits remaining
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Step 2: Member Details */}
                                <div className={`transition-all duration-300 ${formStep === 2 ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : 'hidden'}`}>
                                    {/* Personal Information */}
                                    <div className="space-y-6">
                                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl">
                                            <h4 className="font-semibold text-blue-700 mb-4 flex items-center">
                                                <UserIcon />
                                                Personal Information
                                            </h4>
                                            
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <UserIcon />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            name="name"
                                                            value={formData.name}
                                                            onChange={handleInputChange}
                                                            className={`pl-10 pr-4 py-2.5 w-full border ${getFieldStatus('name', formData.name) === 'error' ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                                                            placeholder="Enter full name"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Aadhar Number *</label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <IdentificationIcon />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            name="adhar"
                                                            value={formData.adhar}
                                                            onChange={handleInputChange}
                                                            className={`pl-10 pr-4 py-2.5 w-full border ${getFieldStatus('adhar', formData.adhar) === 'error' ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                                                            placeholder="Enter Aadhar number"
                                                            maxLength="12"
                                                            pattern="\d{12}"
                                                            required
                                                        />
                                                        {formData.adhar && formData.adhar.length !== 12 && (
                                                            <span className="text-xs text-red-500 absolute -bottom-5 left-0">
                                                                Must be 12 digits
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                                                        <div className="relative">
                                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                                <CalendarIcon />
                                                            </div>
                                                            <input
                                                                type="date"
                                                                name="dob"
                                                                value={formData.dob}
                                                                onChange={handleInputChange}
                                                                className={`pl-10 pr-4 py-2.5 w-full border ${getFieldStatus('dob', formData.dob) === 'error' ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                                                                required
                                                            />
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Joining *</label>
                                                        <div className="relative">
                                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                                <CalendarIcon />
                                                            </div>
                                                            <input
                                                                type="date"
                                                                name="doj"
                                                                value={formData.doj}
                                                                onChange={handleInputChange}
                                                                className={`pl-10 pr-4 py-2.5 w-full border ${getFieldStatus('doj', formData.doj) === 'error' ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                                                                required
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Category - Changed from dropdown to read-only display */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <BuildingOfficeIcon />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            name="category"
                                                            value={formData.category}
                                                            onChange={handleInputChange}
                                                            className={`pl-10 pr-4 py-2.5 w-full border ${getFieldStatus('category', formData.category) === 'error' ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                                                            placeholder="Category from API"
                                                            required
                                                            readOnly
                                                        />
                                                    </div>
                                                    {formData.category && (
                                                        <div className="mt-2 p-2 bg-blue-50 rounded-md">
                                                            <span className="text-sm text-blue-700">Category from database: {formData.category}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Transfer Information */}
                                    <div className="space-y-6">
                                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl">
                                            <h4 className="font-semibold text-green-700 mb-4 flex items-center">
                                                <MapPinIcon />
                                                Transfer Information
                                            </h4>
                                            
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">District Name *</label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <MapPinIcon />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            name="district_name"
                                                            value={formData.district_name}
                                                            onChange={handleInputChange}
                                                            className={`pl-10 pr-4 py-2.5 w-full border ${getFieldStatus('district_name', formData.district_name) === 'error' ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                                                            placeholder="Enter district name"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Shop Number *</label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <BuildingOfficeIcon />
                                                        </div>
                                                        <input
                                                            type="text"
                                                            name="shop_no"
                                                            value={formData.shop_no}
                                                            onChange={handleInputChange}
                                                            className={`pl-10 pr-4 py-2.5 w-full border ${getFieldStatus('shop_no', formData.shop_no) === 'error' ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                                                            placeholder="Enter shop number"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                {/* Previous Shops Worked - Reduced height */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Previous Shops Worked</label>
                                                    <div className="relative">
                                                        <div className="absolute top-2 left-3">
                                                            <BuildingOfficeIcon />
                                                        </div>
                                                        <textarea
                                                            name="shop_worked"
                                                            value={formData.shop_worked}
                                                            onChange={handleInputChange}
                                                            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                                            placeholder="List previous shops (comma separated)"
                                                            rows="2"
                                                            style={{ minHeight: '60px', maxHeight: '80px' }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-100">
                                    <div>
                                        {formStep === 2 && (
                                            <button
                                                type="button"
                                                onClick={() => setFormStep(1)}
                                                className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200 flex items-center"
                                            >
                                                <ArrowPathIcon />
                                                Change UAN
                                            </button>
                                        )}
                                    </div>
                                    
                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={handleReset}
                                            className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200 flex items-center"
                                            disabled={isSubmitting}
                                        >
                                            <XMarkIcon />
                                            Clear All
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 border border-transparent rounded-lg text-white hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-200 flex items-center shadow-md hover:shadow-lg"
                                            disabled={isSubmitting || formStep === 1 || validateForm() !== null}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <Loader size="small" />
                                                    <span className="ml-2">Processing...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <PaperAirplaneIcon />
                                                    Submit Transfer
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right Column - Information Panel */}
                    <div className="space-y-6">
                        {/* Status Card */}
                        <div className="bg-white rounded-2xl shadow-xl p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <InformationCircleIcon />
                                Transfer Status
                            </h3>
                            
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">UAN Status</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${formData.uan.length >= 12 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {formData.uan.length >= 12 ? 'Valid' : `${formData.uan.length}/12 digits`}
                                    </span>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Aadhar Status</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${formData.adhar.length === 12 ? 'bg-green-100 text-green-800' : formData.adhar.length > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {formData.adhar.length === 12 ? 'Valid' : formData.adhar.length > 0 ? `${formData.adhar.length}/12 digits` : 'Empty'}
                                    </span>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Details Fetched</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${formData.name ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {formData.name ? 'Yes' : 'No'}
                                    </span>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Category</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${formData.category ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {formData.category || 'Not set'}
                                    </span>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Form Complete</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${validateForm() === null ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {validateForm() === null ? 'Ready' : 'Incomplete'}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="mt-6 pt-6 border-t border-gray-100">
                                <h4 className="text-sm font-semibold text-gray-700 mb-2">Completion</h4>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                        className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-500"
                                        style={{ 
                                            width: `${validateForm() === null ? '100' : formData.uan ? '60' : '10'}%` 
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Guide Card */}
                        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl shadow-xl p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Guide</h3>
                            <div className="space-y-4">
                                <div className="flex items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                        <span className="text-blue-600 font-semibold">1</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700">Enter UAN Number</p>
                                        <p className="text-sm text-gray-600 mt-1">Input 12-digit UAN to auto-fetch details</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                        <span className="text-blue-600 font-semibold">2</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700">Verify Information</p>
                                        <p className="text-sm text-gray-600 mt-1">Check auto-filled details are correct</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                        <span className="text-blue-600 font-semibold">3</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700">Enter Transfer Details</p>
                                        <p className="text-sm text-gray-600 mt-1">Provide new district and shop number</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                        <span className="text-blue-600 font-semibold">4</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700">Submit Transfer</p>
                                        <p className="text-sm text-gray-600 mt-1">Complete the transfer process</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Requirements Card
                        <div className="bg-white rounded-2xl shadow-xl p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Requirements</h3>
                            <ul className="space-y-3 text-sm text-gray-600">
                                <li className="flex items-start">
                                    <CheckCircleIcon />
                                    <span>Valid 12-digit UAN number</span>
                                </li>
                                <li className="flex items-start">
                                    <CheckCircleIcon />
                                    <span>Correct Aadhar number verification</span>
                                </li>
                                <li className="flex items-start">
                                    <CheckCircleIcon />
                                    <span>Accurate date information</span>
                                </li>
                                <li className="flex items-start">
                                    <CheckCircleIcon />
                                    <span>Proper district and shop allocation</span>
                                </li>
                            </ul>
                        </div> */}
                    </div>
                </div>
            </div>
        </div>
    );
};

TransferForm.layout = "Contentlayout";
export default TransferForm;
