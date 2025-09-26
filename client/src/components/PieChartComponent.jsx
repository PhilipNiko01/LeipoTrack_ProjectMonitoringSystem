import React from 'react';
import { PieChart, Pie, Tooltip, Cell, ResponsiveContainer, Legend } from 'recharts';

export const PieChartComponent = ({ outerData = [], innerData = [] }) => {
  // Define colors for each section
  const OUTER_COLORS = ["#1d4ed8", "#f59e0b", "#be185d", "#0f766e"];
  const INNER_COLORS = ["#ff6384", "#36a2eb", "#cc65fe", "#ffce56"]; // Different colors for the inner pie chart

  return (
    <ResponsiveContainer width={"100%"} height={500}>
      <PieChart>
        {/* Outer Pie for Total Tasks */}
        <Pie
          data={outerData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={40}
          fill="#F58606"
          label
        >
          {outerData.map((entry, index) => (
            <Cell key={`outer-cell-${index}`} fill={OUTER_COLORS[index % OUTER_COLORS.length]} />
          ))}
        </Pie>
        
        {/* Inner Pie for Task Counts by Stage */}
        <Pie
          data={innerData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={90}
          outerRadius={150}
          fill="#F58606"
          label
        >
          {innerData.map((entry, index) => (
            <Cell key={`inner-cell-${index}`} fill={INNER_COLORS[index % INNER_COLORS.length]} />
          ))}
        </Pie>

        <Tooltip contentStyle={{ textTransform: "capitalize" }} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};
