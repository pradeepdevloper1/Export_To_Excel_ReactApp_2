import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [connectionString, setConnectionString] = useState("");
  const [tableName, setTableName] = useState("");
  const [databaseName, setDatabaseName] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(null); // seconds

  const API = "https://localhost:7065/api/export";

  // 🔹 Test DB API
  const testDb = async () => {
    const res = await fetch(`${API}/test-db`);
    alert(await res.text());
  };

  const exportExcel = async () => {
    try {
      setLoading(true);

      const response = await fetch("https://localhost:7065/api/export/excel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          connectionString,
          databaseName,
          tableName
        })
      });

      if (!response.ok) {
        const text = await response.text();
        alert(text);
        setLoading(false);
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${tableName}.xlsx`;
      link.click();
    }
    catch (err) {
      console.error("Fetch error:", err);
      alert("API not reachable. Check console.");
    } finally {
      setLoading(false);
      setCountdown(null);

    }
  };

  // ⏱ Countdown effect
  useEffect(() => {
    if (countdown === null) return;

    if (countdown === 0) {
      exportExcel();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(c => c - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  // 🔹 Schedule Export
  const scheduleExport = () => {
    if (!scheduleTime) {
      alert("Please select time");
      return;
    }

    const now = new Date();
    const [hours, minutes] = scheduleTime.split(":").map(Number);

    const scheduled = new Date();
    scheduled.setHours(hours, minutes, 0, 0);

    // If time already passed today → schedule for tomorrow
    if (scheduled <= now) {
      scheduled.setDate(scheduled.getDate() + 1);
    }

    const seconds = Math.floor((scheduled - now) / 1000);
    setCountdown(seconds);

    const delay = scheduled.getTime() - now.getTime();

    alert(
      `Export scheduled at ${scheduled.toLocaleTimeString()}`
    );

    setTimeout(() => {
      exportExcel();
    }, delay);
  };

  // ⏰ Format time
  const formatTime = secs => {
    const h = String(Math.floor(secs / 3600)).padStart(2, "0");
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };
  return (
    <div className="app-bg">
      <div className="card">
        <h2>🚀 SQL → Excel Exporter</h2>

        <div className="form-group">
          <label>Connection String</label>
          <input
            placeholder="Server=...;Database=...;"
            value={connectionString}
            onChange={e => setConnectionString(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Database Name</label>
          <input
            placeholder="DBName"
            value={databaseName}
            onChange={e => setDatabaseName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Table Name</label>
          <input
            placeholder="YourTableName"
            value={tableName}
            onChange={e => setTableName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Schedule Time</label>
          <input
            type="time"
            value={scheduleTime}
            onChange={e => setScheduleTime(e.target.value)}
          />
        </div>

        <div className="button-row">
          <button onClick={testDb}>Test DB</button>

          <button onClick={exportExcel} disabled={loading}>
            {loading ? "Exporting..." : "Export Now"}
          </button>

          <button onClick={scheduleExport}>Schedule</button>
          {loading && <div className="loader" />}
        </div>
      </div>


      {/* ⏱ Countdown Panel */}
      {countdown !== null && (
        <div className="countdown-panel">
          <div className="countdown-title">Export Starts In</div>
          <div className="countdown-time">
            {formatTime(countdown)}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
