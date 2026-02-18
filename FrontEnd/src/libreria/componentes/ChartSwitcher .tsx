import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

type ChartSwitcherProps = {
  data: any[];
  chartType: "pie" | "bar" | "line";
};

const ChartSwitcher = ({ data, chartType }: ChartSwitcherProps) => {
  // Transformamos data en algo que el chart entienda
  const countsByEstado = data.reduce((acc: any, item) => {
    acc[item.estado] = (acc[item.estado] || 0) + 1;
    return acc;
  }, {});
  const chartData = Object.keys(countsByEstado).map((key) => ({
    name: key,
    value: countsByEstado[key],
  }));

  if (chartType === "pie") {
    return (
      <PieChart width={350} height={250}>
        <Pie
          data={chartData}
          dataKey="value"
          cx="50%"
          cy="50%"
          outerRadius={80}
          label
        >
          {chartData.map((_: any, index: number) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    );
  }

  if (chartType === "bar") {
    return (
      <BarChart width={350} height={250} data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="value" fill="#0088FE" />
      </BarChart>
    );
  }

  if (chartType === "line") {
    return (
      <LineChart width={350} height={250} data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="value" stroke="#FF8042" />
      </LineChart>
    );
  }

  return null;
};

export default ChartSwitcher;
