import { createTheme } from "@mui/material";
import { green } from "@mui/material/colors";
import { mainFont } from "./font";

const themeConfig = {
  palette: {
    mode: "light" as const,
    primary: {
      main: "#006064",
    },
    secondary: {
      main: "#ff8a65",
    },
  },
  typography: {
    fontFamily: mainFont.style.fontFamily,
    h1: {
      fontSize: "2rem",
    },
    h2: {
      fontSize: "1.8rem",
    },
    h3: {
      fontSize: "1.4rem",
    },
    h4: {
      fontSize: "1.2rem",
    },
    h5: {
      fontSize: "1rem",
    },
  },
};

export const mainTheme = createTheme(themeConfig);

export const activityTheme = createTheme({
  ...themeConfig,
  palette: {
    ...themeConfig.palette,
    primary: {
      main: green[500],
    },
  },
});

export const adminTheme = createTheme({
  ...themeConfig,
  palette: {
    ...themeConfig.palette,
    primary: {
      main: "#01579b",
    },
  },
});
