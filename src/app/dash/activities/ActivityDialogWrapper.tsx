import {
  AudiotrackOutlinedIcon,
  CameraAltOutlinedIcon,
  CloseIcon,
  DeleteIcon,
  FileOpenOutlinedIcon,
  ImageOutlinedIcon,
  MicNoneOutlinedIcon,
  OndemandVideoOutlinedIcon,
  VideocamOutlinedIcon,
} from "@/components/icons";
import { SlideUpTransition } from "@/components/SlideTransition";
import { activitySchema, ActivitySchemaType } from "@/lib/zod/activitySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import StopIcon from "@mui/icons-material/Stop";
import {
  AppBar,
  Button,
  Card,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  TextField,
  Toolbar,
} from "@mui/material";
import Dialog from "@mui/material/Dialog";
import { TimeField } from "@mui/x-date-pickers/TimeField";
import { ChangeEvent, ReactNode, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { AttachmentViewer } from "./AttachmentViewer";

export function ActivityDialogWrapper(P: {
  open: boolean;
  onClose(): void;
  title: ReactNode;
  children: ReactNode;
}) {
  function onClose() {
    return P.onClose();
  }
  return (
    <Dialog
      open={P.open}
      onClose={onClose}
      fullScreen
      slots={{ transition: SlideUpTransition }}
    >
      <AppBar sx={{ position: "relative" }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={onClose}
            aria-label="close"
          >
            <CloseIcon />
          </IconButton>
          {P.title}
        </Toolbar>
      </AppBar>

      <div className="p-4 mt-4 flex flex-col gap-4 pb-32">{P.children}</div>
    </Dialog>
  );
}

export interface MainFromProps {
  onSubmit(d: ActivitySchemaType, formReset: () => void): Promise<void>;
  defaultValues: ActivitySchemaType;
}

export function MainFrom(P: MainFromProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
    reset,
  } = useForm({
    resolver: zodResolver(activitySchema),
    defaultValues: P.defaultValues,
  });

  return (
    <form
      className="grid grid-cols-1 md:grid-cols-2 gap-4 "
      onSubmit={handleSubmit(async (d) => {
        await P.onSubmit(d, reset);
      })}
    >
      <Controller
        control={control}
        name="startTime"
        render={({ field }) => {
          return (
            <TimeField
              label="شروع"
              format="HH:mm"
              {...field}
              value={new Date(field.value as string)}
              error={!!errors.startTime}
              helperText={errors.startTime?.message}
            />
          );
        }}
      />

      <Controller
        control={control}
        name="endTime"
        render={({ field }) => {
          return (
            <TimeField
              label="پایان"
              format="HH:mm"
              {...field}
              value={new Date(field.value as string)}
              error={!!errors.endTime}
              helperText={errors.endTime?.message}
            />
          );
        }}
      />

      <Controller
        control={control}
        name="beneficialTime"
        render={({ field }) => {
          return (
            <TimeField
              label="کار مفید"
              format="HH:mm"
              {...field}
              value={new Date(field.value as string)}
              error={!!errors.beneficialTime}
              helperText={errors.beneficialTime?.message}
            />
          );
        }}
      />

      <TextField
        multiline
        label="توضیحات"
        className="md:col-span-2"
        rows={2}
        {...register("description")}
        error={!!errors.description}
        helperText={errors.description?.message}
      />

      <Fab
        color="secondary"
        sx={{ position: "fixed", bottom: 16, left: 16 }}
        type="submit"
        disabled={isSubmitting}
      >
        ثبت
      </Fab>
    </form>
  );
}

export function AttachmentViewerCard(P: {
  url: string;
  type: string;
  onDel(): void;
  fileName?: string;
  delLoading?: boolean;
}) {
  return (
    <Card className="flex flex-col items-start gap-4 p-4 border border-green-300">
      <AttachmentViewer link={P.url} memType={P.type} />
      {P.fileName && <span>{P.fileName}</span>}

      <div className="w-full flex justify-end">
        <IconButton color="error" onClick={P.onDel} loading={P.delLoading}>
          <DeleteIcon />
        </IconButton>
      </div>
    </Card>
  );
}

export function IconFileButtons(P: {
  onAddFile(f: File): void;
  loading?: boolean;
}) {
  const buttonsList = [
    {
      accept: "video/*",
      capture: true,
      title: "گرفتن ویدئو",
      icon: <VideocamOutlinedIcon />,
    },
    {
      accept: "video/*",
      capture: false,
      title: "اضافه کردن ویدئو",
      icon: <OndemandVideoOutlinedIcon />,
    },
    {
      accept: "image/*",
      capture: true,
      title: "گرفتن عکس",
      icon: <CameraAltOutlinedIcon />,
    },
    {
      accept: "image/*",
      capture: false,
      title: "اضافه کردن عکس",
      icon: <ImageOutlinedIcon />,
    },
    {
      accept: "audio/*",
      capture: true,
      title: "ضبط صدا",
      icon: <MicNoneOutlinedIcon />,
      isRecorder: true, // Add this flag
    },
    {
      accept: "audio/*",
      capture: false,
      title: "اضافه کردن صوت",
      icon: <AudiotrackOutlinedIcon />,
    },
    {
      accept: "application/*,text/*",
      capture: false,
      title: "اضافه کردن فایل",
      icon: <FileOpenOutlinedIcon />,
    },
  ];

  const inputFileRef = useRef<HTMLInputElement>(null);
  const [recordDialogOpen, setRecordDialogOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null
  );

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    const { files } = e.target;

    if (files && files.length > 0) {
      const f = files[0];
      P.onAddFile(f);
    }
  }

  async function handleRecordAudio() {
    try {
      // Check for permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Permission granted, open dialog
      setRecordDialogOpen(true);

      // Setup MediaRecorder
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioBlob(blob);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      setMediaRecorder(recorder);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast.error("دسترسی به میکروفون رد شد");
    }
  }

  function startRecording() {
    if (mediaRecorder && mediaRecorder.state === "inactive") {
      setAudioBlob(null);
      mediaRecorder.start();
      setIsRecording(true);
    }
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  }

  function handleRegisterAudio() {
    if (audioBlob) {
      const file = new File([audioBlob], `recording-${Date.now()}.webm`, {
        type: "audio/webm",
      });
      P.onAddFile(file);
      handleCloseDialog();
    }
  }

  function handleCloseDialog() {
    // Stop recording if active
    if (mediaRecorder) {
      if (mediaRecorder.state === "recording") {
        mediaRecorder.stop();
      }
      // Stop all tracks
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    }

    setRecordDialogOpen(false);
    setIsRecording(false);
    setAudioBlob(null);
    setMediaRecorder(null);
  }

  return (
    <>
      <input
        type="file"
        hidden
        accept="*"
        ref={inputFileRef}
        onChange={onFileInputChange}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 relative">
        {P.loading && (
          <div className="absolute top-0 start-0 w-full h-full rounded-2xl bg-gray-200/50 z-100 flex justify-center items-center">
            <CircularProgress />
          </div>
        )}
        {buttonsList.map((i, index, arr) => (
          <Button
            key={index}
            color="info"
            variant="text"
            className={
              index == arr.length - 1 ? "col-span-2 md:col-span-1" : ""
            }
            onClick={() => {
              if (i.isRecorder) {
                handleRecordAudio();
              } else {
                if (inputFileRef.current) {
                  inputFileRef.current.accept = i.accept;

                  if (i.capture) {
                    inputFileRef.current.capture = "environment";
                  } else {
                    inputFileRef.current.removeAttribute("capture");
                  }

                  inputFileRef.current.click();
                }
              }
            }}
          >
            {i.icon} {i.title}
          </Button>
        ))}
      </div>

      {/* Recording Dialog */}
      <Dialog
        open={recordDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>ضبط صدا</DialogTitle>
        <DialogContent>
          <div className="flex flex-col items-center justify-center py-8">
            <IconButton
              onClick={isRecording ? stopRecording : startRecording}
              sx={{
                width: 80,
                height: 80,
                backgroundColor: isRecording ? "#000" : "#f44336",
                color: "#fff",
                "&:hover": {
                  backgroundColor: isRecording ? "#333" : "#d32f2f",
                },
              }}
            >
              {isRecording ? (
                <StopIcon sx={{ fontSize: 40 }} />
              ) : (
                <FiberManualRecordIcon sx={{ fontSize: 40 }} />
              )}
            </IconButton>
            <p className="mt-4 text-gray-600">
              {isRecording ? "در حال ضبط..." : "برای شروع ضبط کلیک کنید"}
            </p>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">
            لغو
          </Button>
          <Button
            onClick={handleRegisterAudio}
            variant="contained"
            color="primary"
            disabled={!audioBlob}
          >
            ثبت
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
