import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import CommandBar from '../components/CommandBar';
import { CategoryPieChart, MonthlyBarChart } from '../components/Charts';
import { TrendingUp, TrendingDown, IndianRupee } from 'lucide-react';

const Dashboard = () => {
    const [transactions, setTransactions] = useState([]);
    const [stats, setStats] = useState({ by_category: [], monthly: [] });
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [txRes, statsRes] = await Promise.all([
                api.get('/transactions/'),
                api.get('/transactions/stats')
            ]);
            setTransactions(txRes.data);
            setStats(statsRes.data);
        } catch (err) {
            console.error("Error fetching dashboard data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">FinSense India</h1>
                    <p className="text-slate-500">Welcome back, Track your financies intelligently.</p>
                </div>
                <div className="h-10 w-10 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                    U
                </div>
            </header>

            <div className="max-w-6xl mx-auto space-y-8">
                {/* Module 3: AI Input */}
                <section>
                    <CommandBar onTransactionAdded={fetchData} />
                </section>

                {/* Module 2: Dashboard Visuals */}
                <section className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <CategoryPieChart data={stats.by_category} />
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <MonthlyBarChart data={stats.monthly} />
                    </div>
                </section>

                {/* Transaction History */}
                <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="text-xl font-bold mb-4">Recent Transactions</h3>
                    <div className="space-y-3">
                        {transactions.length === 0 ? (
                            <p className="text-slate-400 text-center py-8">No transactions yet. Add one above.</p>
                        ) : (
                            transactions.map((tx) => (
                                <div key={tx._id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors border-b last:border-0 border-slate-50">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-full ${tx.type === 'CREDIT' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                            {tx.type === 'CREDIT' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-800">{tx.merchant}</p>
                                            <p className="text-xs text-slate-500">{tx.category} • {new Date(tx.date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className={`font-bold ${tx.type === 'CREDIT' ? 'text-green-600' : 'text-slate-900'}`}>
                                        {tx.type === 'DEBIT' ? '-' : '+'}₹{tx.amount}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Dashboard;
