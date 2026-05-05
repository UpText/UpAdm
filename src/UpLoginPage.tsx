// MyLoginPage.tsx
import * as React from "react";
import { useState } from "react";
import { useLogin, useNotify } from "react-admin";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
} from "@mui/material";

type LoginPayload = {
  username: string;
  password: string;
  service: string;
};

export const UpLoginPage: React.FC = () => {
  const login = useLogin<LoginPayload>();
  const notify = useNotify();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [service, setService] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await login({ username, password, service });
      window.location.reload();
    } catch {
      notify("Invalid username, password or service", { type: "warning" });
    }
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
    >
      <Card sx={{ width: 380, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
            Sign in
          </Typography>
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              label="Username"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              fullWidth
              required
              margin="normal"
            />
            <TextField
              label="Password"
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              fullWidth
              required
              margin="normal"
            />
            <TextField
              label="Service"
              name="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g. prod, staging"
              fullWidth
              required
              margin="normal"
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{ mt: 2 }}
              disabled={!username || !password || !service}
            >
              Log in
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};


