import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export const CategoryPieChart = ({ data }) => {
  return (
    <div className="h-64 w-full">
      <h3 className="text-lg font-semibold mb-2 text-slate-700">Spending by Category</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            fill="#8884d8"
            paddingAngle={5}
            dataKey="total"
            nameKey="_id"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `₹${value}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const MonthlyBarChart = ({ data }) => {
    // Format data: _id: {year, month} -> label "Month Year"
    const formattedData = data.map(d => ({
        name: `${d._id.month}/${d._id.year}`,
        total: d.total
    }));

  return (
    <div className="h-64 w-full">
      <h3 className="text-lg font-semibold mb-2 text-slate-700">Monthly Trends</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={formattedData}>
          <XAxis dataKey="name" fontSize={12} />
          <YAxis fontSize={12} />
          <Tooltip formatter={(value) => `₹${value}`} cursor={{fill: 'transparent'}} />
          <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
