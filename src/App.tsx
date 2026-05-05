import { Admin, HttpError, Resource, fetchUtils } from "react-admin";
import { Layout } from "./Layout";
import { useEffect, useMemo, useState } from "react";
import { ResourceSchema } from "./types";
import * as dynamicResources from "./dynamicResources";

import simpleRestProvider from "ra-data-simple-rest";
import authProvider from "./authProvider";

import { defaultTheme } from "react-admin";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { dynamicIconFactory } from "./dynamicIconFactory.vite";
import { UpLoginPage } from "./UpLoginPage";
import Dashboard from "./dashboard";

import { API_URL, SERVICE } from "./config";

const theme = createTheme({
  ...defaultTheme,
  components: {
    RaTextField: {
      defaultProps: {
        variant: "inline",
      },
    },
    RaNumberField: {
      defaultProps: {
        variant: "inline",
      },
    },
    RaDateField: {
      defaultProps: {
        variant: "inline",
      },
    },
    // add more RA field components as needed
  },
});

export const httpClient = async (
  url: string,
  options: fetchUtils.Options = {},
) => {
  const authRaw = localStorage.getItem("auth");
  const auth = authRaw ? JSON.parse(authRaw) : {};
  const token =
    auth?.token ??
    auth?.accessToken ??
    auth?.access_token ??
    auth?.jwt ??
    auth?.idToken ??
    null;
  const user = {
    token: token ? `Bearer ${token}` : "",
    authenticated: !!token,
  };
  // return fetchUtils.fetchJson(url, { ...options, user });
  try {
    const response = await fetchUtils.fetchJson(url, { ...options, user });

    return response;
  } catch (error: any) {
    // fetchUtils.fetchJson will already throw HttpError on !res.ok,
    // but we can enrich the error message/body here
    if (error instanceof HttpError) {
      const body = error.body ?? {};
      const message = body.message || error.message || "Request failed";
      throw new HttpError(message, error.status, body);
    }
    throw error;
  }
};

const ensureTrailingSlash = (url: string) => (url.endsWith("/") ? url : `${url}/`);
const apiBaseUrl = ensureTrailingSlash(API_URL);
const getCurrentService = () => localStorage.getItem("service")?.trim() || SERVICE;

export const App = () => {
  const [resources, setResources] = useState<ResourceSchema[] | null>(null);
  const service = getCurrentService();
  const dataProvider = useMemo(
    () => simpleRestProvider(`${apiBaseUrl}${service}`, httpClient),
    [service],
  );

  useEffect(() => {
    const fetchSchemas = async () => {
      const res = await fetch(
        `${apiBaseUrl}SqlWebSiteDefinition?service=${encodeURIComponent(service)}`,
      );
      const data = await res.json();
      // Merge UI props into fields
      for (const r of data.resources) {
        for (const f of r.fields) {
          for (const u in r.ui?.fields ?? []) {
            if (f.source == r.ui.fields[u].source) {
              f.props = r.ui.fields[u];
            }
          }
        }
      }
      setResources(data.resources);
    };
    fetchSchemas();
  }, [service]);

  if (!resources) return <div>Loading...</div>;
  const hasDashboard = resources.some(
    (r) => r.name?.toLowerCase() === "dashboard",
  );

  return (
    <ThemeProvider theme={theme}>
      <Admin
        dataProvider={dataProvider}
        layout={Layout}
        authProvider={authProvider}
        loginPage={UpLoginPage}
        dashboard={hasDashboard ? Dashboard : undefined}
      >
        {resources.map((res) => {
          const views = dynamicResources.buildViews(res);
          const hideFromMenu = res.name.includes("_") ? true : false;
          if (res.name?.toLowerCase() == "dashboard") return null;
          return (
            <Resource
              key={res.name}
              name={res.name}
              list={hideFromMenu ? undefined : views.list}
              edit={views.edit}
              create={views.create ?? undefined}
              show={views.show}
              icon={dynamicIconFactory(views.icon || "HelpOutline")}
              recordRepresentation={res.recordRepresentation}
            />
          );
        })}
      </Admin>
    </ThemeProvider>
  );
};
export default App;
