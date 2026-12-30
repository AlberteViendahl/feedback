"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Inter } from "next/font/google";
import {
  ArrowRight,
  Camera,
  CircleQuestionMark,
  Send,
  Upload,
  Video,
  X,
} from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

const MAX_SIZE = 25 * 1024 * 1024;

const ACCEPTED = ["image/png", "image/jpeg", "video/mp4", "video/webm"];

const THANK_YOU_DURATION = 2500;

const dashedBorder = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'><rect width='100%' height='100%' fill='none' rx='6' ry='6' stroke='#d1d1d1' stroke-width='2' stroke-dasharray='5.5 3.6' stroke-dashoffset='1.2'/></svg>",
)}")`;

const actionButton =
  "flex items-center justify-center gap-2 rounded-md text-[13px] font-semibold text-[#1a1a1a]";

export function FeedbackForm() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [recording, setRecording] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Luk dialogen automatisk efter 2,5 sekunder.
  useEffect(() => {
    if (!sent) return;

    const timer = setTimeout(() => {
      const dialog = dialogRef.current;

      if (dialog?.open) {
        dialog.close();
      }

      setSent(false);
    }, THANK_YOU_DURATION);

    return () => clearTimeout(timer);
  }, [sent]);

  // Kontrollér filtype og filstørrelse.
  function addFiles(incoming: File[]) {
    const validFiles = incoming.filter(
      (file) =>
        file.size <= MAX_SIZE && ACCEPTED.includes(file.type.split(";")[0]),
    );

    if (validFiles.length !== incoming.length) {
      setError(
        "En eller flere filer har en ugyldig filtype eller overstiger 25 MB.",
      );
    } else {
      setError(null);
    }

    setFiles((prev) => [...prev, ...validFiles]);
  }

  // Hent brugerens skærm efter tilladelse.
  async function getScreen() {
    try {
      return await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
    } catch {
      return null;
    }
  }

  // Tag et screenshot.
  async function takeScreenshot() {
    const stream = await getScreen();

    if (!stream) return;

    try {
      const video = document.createElement("video");

      video.srcObject = stream;

      await video.play();

      const canvas = document.createElement("canvas");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      canvas.getContext("2d")?.drawImage(video, 0, 0);

      canvas.toBlob((blob) => {
        if (blob) {
          addFiles([
            new File([blob], "screenshot.png", {
              type: "image/png",
            }),
          ]);
        }
      });
    } catch {
      setError("Skærmbilledet kunne ikke oprettes.");
    } finally {
      stream.getTracks().forEach((track) => track.stop());
    }
  }

  // Start eller stop skærmoptagelse.
  async function toggleRecording() {
    if (recorderRef.current) {
      if (recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }

      return;
    }

    const stream = await getScreen();

    if (!stream) return;

    try {
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());

        recorderRef.current = null;
        setRecording(false);

        const mimeType = recorder.mimeType.split(";")[0];

        const extension = mimeType === "video/mp4" ? "mp4" : "webm";

        addFiles([
          new File(chunks, `recording.${extension}`, {
            type: mimeType,
          }),
        ]);
      };

      stream.getVideoTracks()[0].onended = () => {
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      };

      recorder.start();

      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      stream.getTracks().forEach((track) => track.stop());

      recorderRef.current = null;
      setRecording(false);

      setError("Skærmoptagelsen kunne ikke startes.");
    }
  }

  // Send feedback, vedhæftninger og metadata til backend.
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (submitting || recording) return;

    setSubmitting(true);
    setError(null);

    const body = new FormData(e.currentTarget);

    files.forEach((file) => {
      body.append("files", file);
    });

    // Registrér brugerens browser.
    const ua = navigator.userAgent;

    const browser = ua.includes("Edg/")
      ? "Edge"
      : ua.includes("Chrome/") || ua.includes("CriOS/")
        ? "Chrome"
        : ua.includes("Firefox/") || ua.includes("FxiOS/")
          ? "Firefox"
          : ua.includes("Safari/")
            ? "Safari"
            : "Unknown";

    // Registrér brugerens styresystem.
    const os = ua.includes("Android")
      ? "Android"
      : /iPhone|iPad/.test(ua)
        ? "iOS"
        : ua.includes("Windows")
          ? "Windows"
          : ua.includes("Macintosh")
            ? "macOS"
            : ua.includes("Linux")
              ? "Linux"
              : "Unknown";

    // Tilføj metadata til feedbacken.
    body.set("pageUrl", window.location.origin + window.location.pathname);

    body.set("browser", browser);
    body.set("os", os);

    body.set("screenWidth", String(window.screen.width));

    body.set("screenHeight", String(window.screen.height));

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        body,
      });

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const result = await res.json();

      if (!result.success) {
        throw new Error("Feedback was not saved.");
      }

      // Nulstil først formularen, når feedbacken er gemt.
      formRef.current?.reset();

      setFiles([]);
      setSent(true);
    } catch (err) {
      console.error("Feedback fejlede:", err);

      setError("Feedback kunne ikke sendes. Prøv igen.");
    } finally {
      setSubmitting(false);
    }
  }

  function sendMore() {
    setError(null);
    setSent(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label="Send feedback"
        className="fixed bottom-6 right-6 z-50 w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center shadow-md hover:bg-gray-300 transition-colors"
      >
        <CircleQuestionMark />
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => {
          formRef.current?.reset();

          setFiles([]);
          setSent(false);
          setError(null);
        }}
        onCancel={(e) => {
          if (submitting || recording) {
            e.preventDefault();
          }
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !submitting && !recording) {
            dialogRef.current?.close();
          }
        }}
        className={`${inter.className} m-auto w-[calc(100%-2rem)] max-w-[448px] rounded-2xl bg-white p-0 tracking-[-0.005em] text-[#1a1a1a] shadow-xl backdrop:bg-black/40`}
      >
        {sent ? (
          <div
            role="status"
            aria-live="polite"
            className="px-[26px] pb-[26px] pt-[26px]"
          >
            <h2 className="text-[22px] font-bold leading-tight tracking-[-0.01em]">
              Tak for din feedback
            </h2>

            <p className="mt-3 text-[13px] leading-[1.6] text-[#6b6862]">
              Din oplevelse er vigtig for os. Vi samler alle beskederne sammen,
              så vi kan gøre hjemmesiden endnu bedre.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-[10px]">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className={`${actionButton} h-[38.5px] border border-[#d1d1d1]`}
              >
                Tilbage
              </button>

              <button
                type="button"
                onClick={sendMore}
                className={`${actionButton} h-[38.5px] gap-0 justify-between bg-[#1a1a1a] px-5 text-white`}
              >
                <span>Send mere</span>

                <ArrowRight className="size-[18px]" />
              </button>
            </div>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="relative pb-[23px] pl-[26.5px] pr-[25px] pt-4"
          >
            <div className="flex h-5 items-center">
              <h2 className="relative left-[0.7px] top-[0.7px] text-[13px] font-semibold">
                Describe it
              </h2>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
              disabled={submitting || recording}
              className="absolute right-[14px] top-4 disabled:opacity-40"
            >
              <X className="size-5" />
            </button>

            <textarea
              name="message"
              required
              disabled={submitting}
              aria-label="Describe your feedback"
              placeholder="What happened, and what did you expect to happen? Steps to reproduce help us fix it faster."
              className="mt-[8.35px] block h-[112.7px] w-full resize-none rounded-md border border-[#d1d1d1] px-[11px] pb-[11.5px] pt-[13.5px] text-[13px] leading-[15.7px] outline-none placeholder:text-neutral-500 focus:border-neutral-400"
            />

            <div className="mt-[22.9px] grid grid-cols-2 gap-[6.7px]">
              <button
                type="button"
                onClick={takeScreenshot}
                disabled={submitting || recording}
                className={`${actionButton} h-[38.5px] border border-[#d1d1d1] disabled:opacity-50`}
              >
                <Camera className="size-[18px]" />

                <span className="relative top-[1.5px]">Take screenshot</span>
              </button>

              <button
                type="button"
                onClick={toggleRecording}
                disabled={submitting}
                className={`${actionButton} h-[38.5px] border border-[#d1d1d1] disabled:opacity-50`}
              >
                {recording ? (
                  <span className="size-3 animate-pulse rounded-full bg-red-500" />
                ) : (
                  <Video className="size-[18px]" />
                )}

                <span className="relative top-[1.5px]">
                  {recording ? "Stop recording" : "Record screen"}
                </span>
              </button>
            </div>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();

                if (submitting) return;

                addFiles(Array.from(e.dataTransfer.files));
              }}
              className="mt-[7.4px] flex h-[78.7px] cursor-pointer flex-col items-center justify-center gap-1 pt-0.5 rounded-md bg-neutral-100"
              style={{ backgroundImage: dashedBorder }}
            >
              <Upload className="size-[18px]" />

              <span className="text-xs font-semibold">
                Drag files here or browse
              </span>

              <span className="-mt-[3.3px] text-[11px] text-neutral-500">
                {files.length
                  ? `${files.length} file${files.length > 1 ? "s" : ""} attached`
                  : "PNG, JPG, MP4 or WebM · max 25 MB"}
              </span>

              <input
                type="file"
                multiple
                accept=".png,.jpg,.jpeg,.mp4,.webm"
                disabled={submitting}
                className="hidden"
                onChange={(e) => {
                  addFiles(Array.from(e.target.files ?? []));

                  e.target.value = "";
                }}
              />
            </label>

            {error && (
              <p role="alert" className="mt-3 text-xs text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || recording}
              className="mt-6 flex h-[36.7px] w-full items-center justify-center gap-2 rounded-md pb-[1.4px] pr-[1.4px] bg-[#1a1a1a] text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="size-[18px]" />

              <span className="relative top-[2px]">
                {submitting ? "Sending..." : "Send feedback"}
              </span>
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
