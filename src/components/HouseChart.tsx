import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

type Props = {
  data: { house: string; count: number }[];
};

const HouseColors: Record<string, string> = {
  Gryffindor: "#a71d2a",
  Slytherin: "#1f7a2e",
  Hufflepuff: "#e5b21f",
  Ravenclaw: "#2b4f91",
  "Без факультета": "#6b7280",
};

export default function HouseChart({ data }: Props) {
  return (
    <section className="chart-card">
      <h2>Количество студентов по факультетам</h2>
      <div style={{ width: "100%", height: 320 }}>
        <ResponsiveContainer>
          <BarChart
            data={data}
            margin={{ top: 20, right: 20, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="house" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" name="Студенты">
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={HouseColors[entry.house] || "#8884d8"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
