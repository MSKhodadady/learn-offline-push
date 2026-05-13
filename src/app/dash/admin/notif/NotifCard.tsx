import { AdminNotif } from "@/db/adminNotif";
import { Card, CardContent, Typography } from "@mui/material";

export function NotifCard(P: { notif: AdminNotif }) {
  return (
    <Card sx={{ boxShadow: 0 }} className="border border-slate-300">
      <CardContent className="flex flex-col gap-1" sx={{ padding: "0.5rem" }}>
        <Typography variant="body1">{P.notif.title}</Typography>
        <div className="flex items-center justify-between">
          <Typography variant="caption">{P.notif.description}</Typography>

          <Typography variant="caption">
            تا {P.notif.validUntil.toLocaleDateString("fa-IR")}
          </Typography>
        </div>
      </CardContent>
    </Card>
  );
}
