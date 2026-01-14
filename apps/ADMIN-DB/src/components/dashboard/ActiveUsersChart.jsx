import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";

const ActiveUsersChart = () => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [roleData, setRoleData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchActiveUsers = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/dashboard/active-users');
        if (res.data.success) {
          const { students, teachers } = res.data.data;
          setRoleData([
            { name: "Students", value: students, color: "#1E3A8A" },
            { name: "Teachers", value: teachers, color: "#3B82F6" },
          ]);
        }
      } catch (err) {
        console.error("Failed to fetch active users", err);
        setError("Failed to load chart data");
      } finally {
        setLoading(false);
      }
    };

    fetchActiveUsers();
  }, []);

  const currentData = selectedRole
    ? roleData.filter(d => d.name === selectedRole)
    : roleData;

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Active Users Today</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {selectedRole ? `Active ${selectedRole}` : "By Role"}
          </p>
        </div>
      </div>

      {loading && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading chart data...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-8">
          <p className="text-destructive">Error loading chart: {error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="flex gap-2 mb-4">
            <Button
              variant={!selectedRole ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedRole(null)}
            >
              By Role
            </Button>
            {roleData.map((role) => (
              <Button
                key={role.name}
                variant={selectedRole === role.name ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedRole(role.name)}
              >
                {role.name}
              </Button>
            ))}
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={currentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {currentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-3 gap-4 mt-6">
            {currentData.map((item) => (
              <div key={item.name} className="text-center">
                <div
                  className="w-4 h-4 rounded-full mx-auto mb-2"
                  style={{ backgroundColor: item.color }}
                />
                <p className="text-xs text-muted-foreground">{item.name}</p>
                <p className="text-lg font-bold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
};

export default ActiveUsersChart;






