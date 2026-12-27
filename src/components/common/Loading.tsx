import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";

export default function Loading() {
  return (
    <Box
      role="status"
      sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, py: 4 }}
    >
      <CircularProgress size={24} aria-hidden="true" />
      <Typography>Cargando…</Typography>
    </Box>
  );
}
