// components/Admin/Charts/StatusRatioChart.tsx
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChartData } from '../../../types';

interface StatusRatioChartProps {
  data: ChartData[];
}

const StatusRatioChart: React.FC<StatusRatioChartProps> = ({ data }) => {
  const textColor = '#1F2937'; // gray-800
  const axisColor = '#6B7280'; // gray-500

  return (
    <div className="bg-white p-4 rounded-lg shadow-md h-80">
      <h3 className="text-lg font-semibold mb-4 text-gray-900">Issue Status Ratio</h3>
      <ResponsiveContainer width="100%" height="calc(100% - 30px)">
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <XAxis dataKey="name" stroke={axisColor} />
          <YAxis stroke={axisColor} />
          <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', color: textColor }} />
          <Legend wrapperStyle={{ color: textColor }} />
          <Bar dataKey="value" fill="#8884d8" name="Number of Issues" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatusRatioChart;