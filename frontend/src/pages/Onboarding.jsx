import React, { useState } from 'react';
import api from '../lib/api';
import { useNavigate } from 'react-router-dom';

const Onboarding = () => {
    const [step, setStep] = useState(1);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        dob: '',
        phone: '',
        bank_details: [{ bank_name: '', account_number: '', ifsc_code: '' }],
        financial_goals: [{ name: '', target_amount: 0 }]
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleBankChange = (index, e) => {
        const newBanks = [...formData.bank_details];
        newBanks[index][e.target.name] = e.target.value;
        setFormData({ ...formData, bank_details: newBanks });
    };

    const handleGoalChange = (index, e) => {
        const newGoals = [...formData.financial_goals];
        newGoals[index][e.target.name] = e.target.value;
        setFormData({ ...formData, financial_goals: newGoals });
    };

    const handleSubmit = async () => {
        try {
            await api.post('/onboarding/update_profile', formData);
            navigate('/dashboard');
        } catch (err) {
            console.error("Onboarding failed", err);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
            <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-8 text-secondary">Smart Setup - Step {step}</h2>

                {step === 1 && (
                    <div className="space-y-4">
                        <h3 className="text-xl font-semibold">Personal Details</h3>
                        <input type="date" name="dob" placeholder="Date of Birth" onChange={handleChange} className="w-full p-3 border rounded-lg" />
                        <input type="tel" name="phone" placeholder="Phone Number" onChange={handleChange} className="w-full p-3 border rounded-lg" />
                        <button onClick={() => setStep(2)} className="bg-primary text-white px-6 py-2 rounded-lg mt-4">Next</button>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-4">
                        <h3 className="text-xl font-semibold">Bank Details</h3>
                        {formData.bank_details.map((bank, index) => (
                            <div key={index} className="grid grid-cols-3 gap-2">
                                <input name="bank_name" placeholder="Bank Name" value={bank.bank_name} onChange={(e) => handleBankChange(index, e)} className="p-3 border rounded-lg" />
                                <input name="account_number" placeholder="Account No" value={bank.account_number} onChange={(e) => handleBankChange(index, e)} className="p-3 border rounded-lg" />
                                <input name="ifsc_code" placeholder="IFSC" value={bank.ifsc_code} onChange={(e) => handleBankChange(index, e)} className="p-3 border rounded-lg" />
                            </div>
                        ))}
                        <button onClick={() => setStep(3)} className="bg-primary text-white px-6 py-2 rounded-lg mt-4">Next</button>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4">
                        <h3 className="text-xl font-semibold">Financial Goals</h3>
                        {formData.financial_goals.map((goal, index) => (
                            <div key={index} className="grid grid-cols-2 gap-2">
                                <input name="name" placeholder="Goal Name" value={goal.name} onChange={(e) => handleGoalChange(index, e)} className="p-3 border rounded-lg" />
                                <input name="target_amount" type="number" placeholder="Target ₹" value={goal.target_amount} onChange={(e) => handleGoalChange(index, e)} className="p-3 border rounded-lg" />
                            </div>
                        ))}
                        <div className="flex gap-4 mt-8">
                            <button onClick={() => handleSubmit()} className="bg-green-600 text-white px-6 py-2 rounded-lg flex-1">Complete Setup</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Onboarding;
