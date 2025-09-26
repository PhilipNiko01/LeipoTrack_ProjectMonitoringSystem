import React, { useEffect } from "react";
import { useGetDasboardStatsQuery } from "../redux/slices/api/taskApiSlice";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Loading, Chart, PieChartComponent } from "../components";
import ExcelJS from "exceljs"; // Import exceljs

const Reports = () => {
  const { data, isLoading } = useGetDasboardStatsQuery();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if(!user?.isTeamLead && !user?.isAdmin){{
      // If the user is neither a Team Lead nor an Admin, redirect them to an unauthorized page
      navigate("/"); // Or another page for unauthorized users
    }};
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [user, navigate]);

  if (!user) {
    return (
      <div className="py-10">
        <Loading />
      </div>
    );
  }

  // Destructure pieData and graphData from the response data
  const { pieData = [], graphData = [] } = data || {}; // Fallback to empty arrays if undefined

  // Function to download the "Chart by Status" data as Excel file
  const downloadStatusChart = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Chart by Status");

    sheet.columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Value", key: "value", width: 15 },
    ];

    pieData.forEach((item) => {
      sheet.addRow({ name: item.name, value: item.value });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "ChartByStatus.xlsx";
    link.click();
  };

  // Function to download the "Chart by Priority" data as Excel file
  const downloadPriorityChart = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Chart by Priority");
  
    // Define the columns for the Excel sheet
    sheet.columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Total", key: "total", width: 15 },
    ];
  
    // Assuming 'data' is the same format as the chart data
    graphData.forEach((item) => {
      sheet.addRow({ name: item.name, total: item.total });
    });
  
    // Generate the Excel file and trigger the download
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "ChartByPriority.xlsx";
    link.click();
  };
  
  return (
    <div className="h-full py-4">
      <>
        <div className="flex flex-col md:flex-row w-full gap-4">
          {/* Chart by Status */}
          <div className="w-1/2 bg-white my-8 p-2 rounded shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-xl text-gray-500 font-bold">Chart by Status</h4>
              <button
                onClick={downloadStatusChart}
                className="bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700"
              >
                Download Excel
              </button>
            </div>
            <PieChartComponent
              outerData={[{ name: "Total Projects", value: pieData[0]?.value || 0 }]}
              innerData={pieData.slice(1)}
            />
          </div>

          {/* Chart by Priority */}
          <div className="w-1/2 bg-white my-8 p-4 rounded shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-xl text-gray-500 font-bold">Chart by Priority</h4>
              <button
                onClick={downloadPriorityChart}
                className="bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700"
              >
                Download Excel
              </button>
            </div>
            <Chart data={graphData} />
          </div>
        </div>

        <div className="w-full flex flex-col md:flex-row gap-4 2xl:gap-10 py-8">
          {/* Additional content */}
        </div>
      </>
    </div>
  );
};

export default Reports;
