// 🔥 FINAL PRO WEATHER DASHBOARD (SELECTION READY)
// Install:
// npm install axios react-router-dom chart.js react-chartjs-2 chartjs-plugin-zoom react-datepicker

import React, { useEffect, useState } from "react";
import axios from "axios";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Line } from "react-chartjs-2";
import zoomPlugin from "chartjs-plugin-zoom";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend, zoomPlugin);

export default function App() {
  return (
    <Router>
      <div className="p-4 bg-gray-100 min-h-screen">
        <nav className="flex gap-4 mb-6">
          <Link to="/" className="font-bold">Current</Link>
          <Link to="/history" className="font-bold">History</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </div>
    </Router>
  );
}

// PAGE 1
function Home() {
  const [coords, setCoords] = useState(null);
  const [data, setData] = useState(null);
  const [air, setAir] = useState(null);
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
    });
  }, []);

  useEffect(() => {
    if (!coords) return;

    const fetchAll = async () => {
      const weather = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&hourly=temperature_2m,relativehumidity_2m,precipitation,windspeed_10m,visibility&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&current_weather=true&timezone=auto`
      );

      const airQ = await axios.get(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${coords.lat}&longitude=${coords.lon}&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide`
      );

      setData(weather.data);
      setAir(airQ.data);
    };

    fetchAll();
  }, [coords]);

  if (!data || !air) return <div>Loading...</div>;

  const chartData = (label, arr) => ({
    labels: data.hourly.time.map(t => t.split("T")[1]),
    datasets: [{ label, data: arr }]
  });

  const options = {
    responsive: true,
    plugins: {
      zoom: {
        zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: "x" },
        pan: { enabled: true, mode: "x" }
      }
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Weather Dashboard</h1>

      <DatePicker selected={date} onChange={setDate} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
        <Card title="Temp">{data.current_weather.temperature}°C</Card>
        <Card title="Max">{data.daily.temperature_2m_max[0]}</Card>
        <Card title="Min">{data.daily.temperature_2m_min[0]}</Card>
        <Card title="Humidity">{data.hourly.relativehumidity_2m[0]}</Card>
        <Card title="UV">{data.daily.uv_index_max[0]}</Card>
        <Card title="Rain %">{data.daily.precipitation_probability_max[0]}</Card>
        <Card title="Sunrise">{data.daily.sunrise[0].split("T")[1]}</Card>
        <Card title="Sunset">{data.daily.sunset[0].split("T")[1]}</Card>
        <Card title="PM10">{air.hourly.pm10[0]}</Card>
        <Card title="PM2.5">{air.hourly.pm2_5[0]}</Card>
        <Card title="CO">{air.hourly.carbon_monoxide[0]}</Card>
        <Card title="NO2">{air.hourly.nitrogen_dioxide[0]}</Card>
        <Card title="SO2">{air.hourly.sulphur_dioxide[0]}</Card>
      </div>

      <Chart title="Temperature" data={chartData("Temp", data.hourly.temperature_2m)} options={options} />
      <Chart title="Humidity" data={chartData("Humidity", data.hourly.relativehumidity_2m)} options={options} />
      <Chart title="Rain" data={chartData("Rain", data.hourly.precipitation)} options={options} />
      <Chart title="Wind" data={chartData("Wind", data.hourly.windspeed_10m)} options={options} />
      <Chart title="Visibility" data={chartData("Visibility", data.hourly.visibility)} options={options} />
    </div>
  );
}

// PAGE 2
function History() {
  const [coords, setCoords] = useState(null);
  const [start, setStart] = useState(new Date(2023, 0, 1));
  const [end, setEnd] = useState(new Date());
  const [data, setData] = useState(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
    });
  }, []);

  useEffect(() => {
    if (!coords) return;

    const fetchHistory = async () => {
      const s = start.toISOString().split("T")[0];
      const e = end.toISOString().split("T")[0];

      const res = await axios.get(
        `https://archive-api.open-meteo.com/v1/archive?latitude=${coords.lat}&longitude=${coords.lon}&start_date=${s}&end_date=${e}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max&timezone=auto`
      );

      setData(res.data);
    };

    fetchHistory();
  }, [coords, start, end]);

  if (!data) return <div>Loading...</div>;

  const chart = (label, arr) => ({
    labels: data.daily.time,
    datasets: [{ label, data: arr }]
  });

  const options = {
    plugins: {
      zoom: {
        zoom: { wheel: { enabled: true }, mode: "x" },
        pan: { enabled: true, mode: "x" }
      }
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Historical</h1>

      <div className="flex gap-4">
        <DatePicker selected={start} onChange={setStart} />
        <DatePicker selected={end} onChange={setEnd} />
      </div>

      <Chart title="Max Temp" data={chart("Max", data.daily.temperature_2m_max)} options={options} />
      <Chart title="Min Temp" data={chart("Min", data.daily.temperature_2m_min)} options={options} />
      <Chart title="Rain" data={chart("Rain", data.daily.precipitation_sum)} options={options} />
      <Chart title="Wind" data={chart("Wind", data.daily.windspeed_10m_max)} options={options} />
    </div>
  );
}

// UI COMPONENTS
function Card({ title, children }) {
  return (
    <div className="p-4 bg-white rounded-xl shadow">
      <h3 className="text-sm text-gray-500">{title}</h3>
      <p className="text-lg font-bold">{children}</p>
    </div>
  );
}

function Chart({ title, data, options }) {
  return (
    <div className="bg-white p-4 my-6 rounded-xl shadow">
      <h2 className="font-bold mb-2">{title}</h2>
      <Line data={data} options={options} />
    </div>
  );
}
