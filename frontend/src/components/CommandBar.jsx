import React, { useState, useRef } from 'react';
import api from '../lib/api';
import { Send, Loader2 } from 'lucide-react';

const CommandBar = ({ onTransactionAdded }) => {
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post('/ai/scan_receipt', formData);
            // Auto-fill input or create transaction directly
            const { merchant, amount, date } = res.data;
            setInput(`${amount} rs for purchase at ${merchant} on ${date} `); // Let user confirm via text command
        } catch (err) {
            console.error("OCR Failed", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        setLoading(true);
        try {
            // Step 1: Parse Text
            const parseRes = await api.post('/ai/parse_expense', { text: input });
            const expenseData = parseRes.data;

            // Step 2: Auto-confirm and Create (or show confirmation modal - keeping it simple for now)
            // Map AI response to TransactionCreate schema
            const txPayload = {
                amount: expenseData.amount,
                merchant: expenseData.merchant || "Unknown",
                category: expenseData.category || "Uncategorized",
                payment_mode: "UPI", // Default for now
                type: "DEBIT",
                date: expenseData.date || new Date().toISOString(),
                description: expenseData.description
            };

            await api.post('/transactions/', txPayload);

            setInput('');
            if (onTransactionAdded) onTransactionAdded();
        } catch (err) {
            console.error("Failed to add expense", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6">
            <form onSubmit={handleSubmit} className="flex gap-2 relative">
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    className="p-3 bg-slate-100 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors"
                    title="Scan Receipt"
                >
                    <Loader2 className={loading ? "animate-spin" : "hidden"} size={20} />
                    {!loading && <span className="font-bold">OCR</span>}
                </button>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe expense (e.g., '150 rs for coffee at Starbucks') or Scan Receipt..."
                    className="w-full p-3 rounded-lg bg-slate-50 border-none focus:ring-2 focus:ring-primary/20 outline-none text-lg"
                    disabled={loading}
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="absolute right-2 top-2 p-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                </button>
            </form>
        </div>
    );
};

export default CommandBar;
