// Dashboard.tsx
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { httpClient } from "./App";
import { API_URL, SERVICE } from "./config";

type KPI = {
  id: string;
  label: string;
  value: number;
  deltaPct?: number | null;
};
type Doc = {
  kpis: KPI[];
  charts?: {
    salesTrend?: { date: string; amount: number }[];
    byCategory?: { category: string; amount: number }[];
  };
  topCustomers?: { customer: string; amount: number }[];
  topProducts?: { product: string; units: number; revenue: number }[];
};

export default function Dashboard() {
  const [data, setData] = useState<Doc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const service = localStorage.getItem("service")?.trim() || SERVICE;
  const apiBaseUrl = API_URL.endsWith("/") ? API_URL : `${API_URL}/`;

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await httpClient(
          `${apiBaseUrl}${service}/dashboard?from=1997-01-01&to=1997-03-31`,
        );
        const data = res.json;
        setData((data as any).data ?? (data as any));
      } catch (e: any) {
        setError(e?.message ?? "Failed to load dashboard");
      }
    };
    fetchDashboard();
  }, [apiBaseUrl, service]);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!data) return <Typography>Loading…</Typography>;

  return (
    <Grid container spacing={2}>
      {data.kpis?.map((k) => (
        <Grid item xs={12} sm={6} md={3} key={k.id}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2">{k.label}</Typography>
              <Typography variant="h4">
                {Intl.NumberFormat().format(k.value)}
              </Typography>
              {typeof k.deltaPct === "number" && (
                <Typography variant="body2" sx={{ opacity: 0.7 }}>
                  {k.deltaPct >= 0 ? "▲" : "▼"}{" "}
                  {Math.abs(k.deltaPct).toFixed(1)}%
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      ))}
 
      {/* Sales Trend */}
      <Grid item xs={12} md={8}>
        <Card sx={{ height: 340 }}>
          <CardContent sx={{ height: "100%" }}>
            <Typography variant="h6" gutterBottom>
              Sales Trend
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={data.charts?.salesTrend ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="amount" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Revenue by Category */}
      <Grid item xs={12} md={4}>
        <Card sx={{ height: 340 }}>
          <CardContent sx={{ height: "100%" }}>
            <Typography variant="h6" gutterBottom>
              Revenue by Category
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={data.charts?.byCategory ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Top Customers */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Top Customers
            </Typography>
            <List dense>
              {(data.topCustomers ?? []).map((c, i) => (
                <ListItem key={i} divider>
                  <ListItemText
                    primary={c.customer}
                    secondary={Intl.NumberFormat().format(c.amount)}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Top Products */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Top Products
            </Typography>
            <List dense>
              {(data.topProducts ?? []).map((p, i) => (
                <ListItem key={i} divider>
                  <ListItemText
                    primary={p.product}
                    secondary={`Units: ${p.units} · Revenue: ${Intl.NumberFormat().format(p.revenue)}`}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
