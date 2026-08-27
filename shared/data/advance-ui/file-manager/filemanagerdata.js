
import dynamic from "next/dynamic";

const Doughnut = dynamic(() => import("react-chartjs-2"), { ssr: false });

export const fileData = {
  type: "doughnut",
  label: "My First Dataset",
  datasets: [
    {
      data: [75, 25],
      backgroundColor: [
        "rgb(94, 166, 142)",
        "rgb(249, 250, 251)"
      ],
      borderWidth: 0,
    },
  ],
};

export const fileOptions = {
  responsive: true,
  // maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  cutout: "75%",
};

export function FileChart() {
  return <Doughnut className="chartjs-chart w-full" data={fileData} options={fileOptions} height={250} />;
}
export const RecentfileData = [
  { id: 1, name: "Josh Brown", File: "5 files", Size: "250 MB", Type: "Floder ", Date: "29-09-2022, 16:40", },
  { id: 2, name: "Jim Green", File: " 2 files", Size: "100 MB", Type: "Floder ", Date: "27-09-2022,3:40", },
  { id: 3, name: "Joe Black", File: "1 files", Size: " 50 MB", Type: "PDF file", Date: "17-09-2022,13:40", },
  { id: 4, name: "Edward king", File: "1 files ", Size: "50 MB", Type: "Word Document", Date: "17-09-2022,13:40", },
  { id: 5, name: "Jim red", File: "10 files", Size: "500MB", Type: "Folder", Date: "13-09-2022,5:20", },
];
