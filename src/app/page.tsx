"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Globe } from "@/components/Globe";
import { apiUrl } from "@/lib/config";
import { CONFIG } from "@/lib/config";
import { cn } from "@/lib/utils";
import {
  Send,
  Mic,
  MicOff,
  MapPin,
  ImageIcon,
  Search,
  X,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-react";

// ── Types ────────────────────────────────────────
interface Toast {
  id: number;
  type: "success" | "error" | "info";
  title: string;
  message: string;
}

interface SubmitResult {
  status: string;
  complaint_id?: string;
  message?: string;
  department?: string;
  priority?: string;
  category?: string;
  merged_with?: string;
}

interface TrackResult {
  complaint_id: string;
  status: string;
  department: string;
  priority: string;
  category?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

// ── Animated Counter Hook ────────────────────────
function useAnimatedCounter(target: number, duration: number = 2000, suffix: string = "") {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const startTime = performance.now();
          const animate = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration, hasAnimated]);

  const display = suffix === "%" ? count + "%" : count.toLocaleString();
  return { ref, display };
}

// ── Main Page ────────────────────────────────────
export default function HomePage() {
  // ── Report form state ──
  const [activeTab, setActiveTab] = useState<"text" | "voice">("text");
  const [text, setText] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // ── Voice state ──
  const [voicePhone, setVoicePhone] = useState("");
  const [voiceLocation, setVoiceLocation] = useState("");
  const [voiceLatitude, setVoiceLatitude] = useState<number | null>(null);
  const [voiceLongitude, setVoiceLongitude] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isVoiceSubmitting, setIsVoiceSubmitting] = useState(false);
  const [voiceResult, setVoiceResult] = useState<SubmitResult | null>(null);
  const [isVoiceLocating, setIsVoiceLocating] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Track state ──
  const [trackId, setTrackId] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [trackResult, setTrackResult] = useState<TrackResult | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  // ── Toast state ──
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(0);

  // ── Photo input ref ──
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Stat counters ──
  const stat1 = useAnimatedCounter(1247, 2000);
  const stat2 = useAnimatedCounter(98, 2000, "%");
  const stat3 = useAnimatedCounter(5, 1500);

  // ── Cleanup ──
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  // ── Toast helpers ──
  const showToast = useCallback((type: Toast["type"], title: string, message: string) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Geolocation ──
  const detectLocation = (
    setLoc: (v: string) => void,
    setLat: (v: number | null) => void,
    setLng: (v: number | null) => void,
    setLoading: (v: boolean) => void
  ) => {
    if (!navigator.geolocation) {
      showToast("error", "Not Supported", "Geolocation is not supported by your browser.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setLoc(pos.coords.latitude.toFixed(6) + ", " + pos.coords.longitude.toFixed(6));
        setLoading(false);
        showToast("success", "Location Detected", "GPS coordinates captured successfully.");
      },
      (err) => {
        setLoading(false);
        showToast("error", "Location Error", err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // ── Parse API response ──
  const parseResponse = async (res: Response): Promise<SubmitResult> => {
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return await res.json();
    }
    const textBody = await res.text();
    try {
      return JSON.parse(textBody);
    } catch {
      return { status: "success", message: textBody };
    }
  };

  // ── Handle photo ──
  const handlePhotoSelect = (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("error", "Invalid File", "Please select an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast("error", "File Too Large", "Image must be under 10MB.");
      return;
    }
    setPhoto(file);
    const reader = new FileReader();
    reader.onload = (e) => setPhotoPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Text Submit ──
  const handleTextSubmit = async () => {
    if (!text.trim()) {
      showToast("error", "Missing Info", "Please describe your complaint.");
      return;
    }
    setIsSubmitting(true);
    setSubmitResult(null);
    try {
      const body: Record<string, unknown> = {
        text: text.trim(),
        phone: phone.trim(),
        location: location.trim(),
      };
      if (latitude !== null) body.latitude = latitude;
      if (longitude !== null) body.longitude = longitude;

      const res = await fetch(apiUrl("SUBMIT_TEXT"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await parseResponse(res);
      setSubmitResult(data);

      if (data.status === "rejected" || data.status === "out_of_scope") {
        showToast("error", "Complaint Rejected", data.message || "Your complaint could not be processed.");
      } else if (data.status === "duplicate_merged") {
        showToast("info", "Duplicate Detected", data.message || "Merged with existing complaint " + (data.merged_with || ""));
      } else if (data.status === "pending_review") {
        showToast("info", "Under Review", data.message || "Your complaint is being reviewed.");
      } else {
        showToast("success", "Submitted!", data.message || "Complaint registered with ID: " + (data.complaint_id || ""));
      }
    } catch (err) {
      showToast("error", "Network Error", "Could not reach server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Voice Recording ──
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsRecording(false);

        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        if (audioBlob.size === 0) {
          showToast("error", "Recording Error", "No audio was captured.");
          return;
        }

        setIsVoiceSubmitting(true);
        setVoiceResult(null);
        try {
          const formData = new FormData();
          formData.append("audio", audioBlob, "recording.webm");
          if (voicePhone.trim()) formData.append("phone", voicePhone.trim());
          if (voiceLocation.trim()) formData.append("location", voiceLocation.trim());
          if (voiceLatitude !== null) formData.append("latitude", String(voiceLatitude));
          if (voiceLongitude !== null) formData.append("longitude", String(voiceLongitude));

          const res = await fetch(apiUrl("SUBMIT_VOICE"), {
            method: "POST",
            body: formData,
          });
          const data = await parseResponse(res);
          setVoiceResult(data);

          if (data.status === "rejected" || data.status === "out_of_scope") {
            showToast("error", "Complaint Rejected", data.message || "Could not process voice complaint.");
          } else if (data.status === "duplicate_merged") {
            showToast("info", "Duplicate Detected", data.message || "Merged with existing complaint.");
          } else {
            showToast("success", "Submitted!", data.message || "Voice complaint registered.");
          }
        } catch {
          showToast("error", "Network Error", "Could not reach server.");
        } finally {
          setIsVoiceSubmitting(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch {
      showToast("error", "Microphone Error", "Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  const formatTime = (seconds: number) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return m + ":" + s;
  };

  // ── Track Complaint ──
  const handleTrack = async () => {
    if (!trackId.trim()) {
      showToast("error", "Missing ID", "Please enter a complaint ID.");
      return;
    }
    setIsTracking(true);
    setTrackResult(null);
    setTrackError(null);
    try {
      const res = await fetch(apiUrl("CHECK_STATUS") + "?id=" + encodeURIComponent(trackId.trim()));
      const data = await parseResponse(res);
      if (data.status === "not_found") {
        setTrackError("No complaint found with ID: " + trackId.trim());
        showToast("error", "Not Found", "No complaint found with that ID.");
      } else {
        setTrackResult(data as unknown as TrackResult);
        showToast("success", "Found", "Complaint details loaded.");
      }
    } catch {
      setTrackError("Could not reach server. Please try again.");
      showToast("error", "Network Error", "Could not reach server.");
    } finally {
      setIsTracking(false);
    }
  };

  // ── Result badge helper ──
  const getResultIcon = (status: string) => {
    if (status === "rejected" || status === "out_of_scope") return <AlertCircle className="w-5 h-5 text-red-400" />;
    if (status === "duplicate_merged" || status === "pending_review") return <Info className="w-5 h-5 text-amber-400" />;
    return <CheckCircle className="w-5 h-5 text-emerald-400" />;
  };

  const getResultColor = (status: string) => {
    if (status === "rejected" || status === "out_of_scope") return "border-red-500/30 bg-red-500/5";
    if (status === "duplicate_merged" || status === "pending_review") return "border-amber-500/30 bg-amber-500/5";
    return "border-emerald-500/30 bg-emerald-500/5";
  };

  // ── Status timeline ──
  const statusSteps = ["submitted", "in_progress", "pending_review", "resolved"];
  const statusLabels: Record<string, string> = {
    submitted: "Submitted",
    in_progress: "In Progress",
    pending_review: "Pending Review",
    resolved: "Resolved",
  };

  const getStepState = (step: string, currentStatus: string) => {
    const currentIdx = statusSteps.indexOf(currentStatus);
    const stepIdx = statusSteps.indexOf(step);
    if (stepIdx < currentIdx) return "completed";
    if (stepIdx === currentIdx) return "active";
    return "upcoming";
  };

  // ── Render ─────────────────────────────────────
  return (
    <div className="relative min-h-screen">
      {/* Navbar */}
      <Navbar />

      {/* ── HERO SECTION ── */}
      <section className="relative overflow-hidden pt-20 pb-32 px-6 md:px-8">
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h1
            className="animate-fade-up text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-tight"
            style={{ animationDelay: "0.1s", animationFillMode: "both" }}
          >
            Your voice. Your city.
            <br />
            <span className="gradient-text">Instant action.</span>
          </h1>
          <p
            className="animate-fade-up mt-6 text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed"
            style={{ animationDelay: "0.3s", animationFillMode: "both" }}
          >
            AI-powered civic complaint resolution — from report to resolution in
            minutes, not months.
          </p>
          <div
            className="animate-fade-up mt-10 flex flex-wrap justify-center gap-4"
            style={{ animationDelay: "0.5s", animationFillMode: "both" }}
          >
            <a
              href="#report"
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 text-white font-semibold text-sm hover:opacity-90 transition-all duration-200 shadow-lg shadow-orange-500/25"
            >
              Report an Issue
            </a>
            <a
              href="#track"
              className="px-8 py-3.5 rounded-xl glass text-white font-semibold text-sm hover:bg-white/10 transition-all duration-200"
            >
              Track Complaint
            </a>
          </div>
        </div>

        {/* Globe background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Globe className="opacity-30" />
        </div>

        {/* Stat counters */}
        <div
          className="animate-fade-up relative z-10 mt-20 max-w-3xl mx-auto grid grid-cols-3 gap-6"
          style={{ animationDelay: "0.7s", animationFillMode: "both" }}
        >
          {[
            { ref: stat1.ref, value: stat1.display, label: "Issues Resolved" },
            { ref: stat2.ref, value: stat2.display, label: "Satisfaction" },
            { ref: stat3.ref, value: stat3.display, label: "Departments" },
          ].map((stat, i) => (
            <div key={i} ref={stat.ref} className="glass-subtle p-6 text-center">
              <div className="text-3xl md:text-4xl font-bold gradient-text">{stat.value}</div>
              <div className="mt-2 text-sm text-zinc-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── REPORT SECTION ── */}
      <section id="report" className="relative z-10 py-20 px-6 md:px-8">
        <div className="max-w-2xl mx-auto">
          <h2
            className="animate-fade-up text-3xl md:text-4xl font-bold text-center mb-2"
          >
            Report an <span className="gradient-text">Issue</span>
          </h2>
          <p className="animate-fade-up text-center text-zinc-400 mb-10">
            Describe your complaint via text or voice — our AI handles the rest.
          </p>

          <div className="glass p-6 md:p-8">
            {/* Tab switcher */}
            <div className="flex gap-1 p-1 rounded-xl bg-white/5 mb-8">
              <button
                onClick={() => setActiveTab("text")}
                className={cn(
                  "flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                  activeTab === "text"
                    ? "bg-orange-500/20 text-white shadow-sm"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                <Send className="w-4 h-4 inline-block mr-2 -mt-0.5" />
                Text
              </button>
              <button
                onClick={() => setActiveTab("voice")}
                className={cn(
                  "flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                  activeTab === "voice"
                    ? "bg-orange-500/20 text-white shadow-sm"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                <Mic className="w-4 h-4 inline-block mr-2 -mt-0.5" />
                Voice
              </button>
            </div>

            {/* ── TEXT TAB ── */}
            {activeTab === "text" && (
              <div className="animate-fade-in space-y-5">
                {/* Textarea */}
                <div>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value.slice(0, 1000))}
                    placeholder="Describe the issue in detail... (e.g., Broken streetlight at MG Road near bus stop)"
                    rows={5}
                    className="input-field resize-none"
                  />
                  <div className="mt-1.5 text-right text-xs text-zinc-500">
                    {text.length}/1000
                  </div>
                </div>

                {/* Phone */}
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number (optional)"
                  className="input-field"
                />

                {/* Location */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Location (area, landmark, or GPS)"
                    className="input-field flex-1"
                  />
                  <button
                    onClick={() => detectLocation(setLocation, setLatitude, setLongitude, setIsLocating)}
                    disabled={isLocating}
                    className={cn(
                      "px-4 rounded-xl border border-white/10 transition-all duration-200 flex items-center gap-2 text-sm shrink-0",
                      isLocating
                        ? "opacity-50 cursor-wait"
                        : "hover:bg-white/5 text-zinc-400 hover:text-white"
                    )}
                  >
                    {isLocating ? (
                      <span className="loader" />
                    ) : (
                      <MapPin className="w-4 h-4" />
                    )}
                    GPS
                  </button>
                </div>

                {/* Photo upload */}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePhotoSelect(f);
                    }}
                  />
                  {!photoPreview ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const f = e.dataTransfer.files?.[0];
                        if (f) handlePhotoSelect(f);
                      }}
                      className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center cursor-pointer hover:border-orange-500/30 hover:bg-white/[0.02] transition-all duration-200"
                    >
                      <ImageIcon className="w-8 h-8 mx-auto text-zinc-600 mb-2" />
                      <p className="text-sm text-zinc-400">
                        Click or drag & drop a photo
                      </p>
                      <p className="text-xs text-zinc-600 mt-1">
                        JPG, PNG up to 10MB
                      </p>
                    </div>
                  ) : (
                    <div className="relative rounded-xl overflow-hidden border border-white/10">
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="w-full h-48 object-cover"
                      />
                      <button
                        onClick={removePhoto}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 transition-colors"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Submit */}
                <button
                  onClick={handleTextSubmit}
                  disabled={isSubmitting}
                  className={cn(
                    "w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2",
                    isSubmitting
                      ? "bg-orange-500/30 cursor-wait text-white/50"
                      : "bg-gradient-to-r from-orange-500 to-amber-600 text-white hover:opacity-90 shadow-lg shadow-orange-500/25"
                  )}
                >
                  {isSubmitting ? (
                    <>
                      <span className="loader" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Complaint
                    </>
                  )}
                </button>

                {/* Result */}
                {submitResult && (
                  <div
                    className={cn(
                      "animate-scale-in p-5 rounded-xl border",
                      getResultColor(submitResult.status)
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {getResultIcon(submitResult.status)}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm">
                          {submitResult.status === "rejected" || submitResult.status === "out_of_scope"
                            ? "Complaint Rejected"
                            : submitResult.status === "duplicate_merged"
                            ? "Duplicate Detected"
                            : submitResult.status === "pending_review"
                            ? "Under Review"
                            : "Complaint Submitted"}
                        </div>
                        {submitResult.complaint_id && (
                          <p className="text-xs text-zinc-400 mt-1 font-mono">
                            ID: {submitResult.complaint_id}
                          </p>
                        )}
                        {submitResult.message && (
                          <p className="text-sm text-zinc-300 mt-2">{submitResult.message}</p>
                        )}
                        {submitResult.department && (
                          <p className="text-xs text-zinc-500 mt-1">
                            Department: {submitResult.department}
                          </p>
                        )}
                        {submitResult.category && (
                          <p className="text-xs text-zinc-500 mt-0.5">
                            Category: {submitResult.category}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── VOICE TAB ── */}
            {activeTab === "voice" && (
              <div className="animate-fade-in space-y-6">
                {/* Record button */}
                <div className="flex flex-col items-center gap-6">
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isVoiceSubmitting}
                    className={cn(
                      "w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300",
                      isRecording
                        ? "bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)] animate-pulse"
                        : isVoiceSubmitting
                        ? "bg-zinc-700 cursor-wait"
                        : "bg-gradient-to-br from-orange-500 to-amber-600 hover:shadow-[0_0_30px_rgba(255,153,51,0.4)] hover:scale-105"
                    )}
                    style={isRecording ? { animation: "pulse-glow 2s ease-in-out infinite" } : undefined}
                  >
                    {isRecording ? (
                      <MicOff className="w-8 h-8 text-white" />
                    ) : isVoiceSubmitting ? (
                      <span className="loader" />
                    ) : (
                      <Mic className="w-8 h-8 text-white" />
                    )}
                  </button>

                  <p className="text-sm text-zinc-400">
                    {isRecording
                      ? "Recording... tap to stop"
                      : isVoiceSubmitting
                      ? "Processing your voice..."
                      : "Tap to start recording"}
                  </p>
                </div>

                {/* Waveform */}
                {isRecording && (
                  <div className="flex items-center justify-center gap-1 h-12">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <div
                        key={i}
                        className="waveform-bar"
                        style={{
                          animationDelay: (i * 0.06) + "s",
                          ["--bar-height" as string]: (12 + Math.random() * 28) + "px",
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Timer */}
                {isRecording && (
                  <div className="text-center">
                    <span className="font-mono text-2xl text-white">{formatTime(recordingTime)}</span>
                  </div>
                )}

                {/* Phone + Location (voice) */}
                <input
                  type="tel"
                  value={voicePhone}
                  onChange={(e) => setVoicePhone(e.target.value)}
                  placeholder="Phone number (optional)"
                  className="input-field"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voiceLocation}
                    onChange={(e) => setVoiceLocation(e.target.value)}
                    placeholder="Location (area, landmark, or GPS)"
                    className="input-field flex-1"
                  />
                  <button
                    onClick={() =>
                      detectLocation(setVoiceLocation, setVoiceLatitude, setVoiceLongitude, setIsVoiceLocating)
                    }
                    disabled={isVoiceLocating}
                    className={cn(
                      "px-4 rounded-xl border border-white/10 transition-all duration-200 flex items-center gap-2 text-sm shrink-0",
                      isVoiceLocating
                        ? "opacity-50 cursor-wait"
                        : "hover:bg-white/5 text-zinc-400 hover:text-white"
                    )}
                  >
                    {isVoiceLocating ? (
                      <span className="loader" />
                    ) : (
                      <MapPin className="w-4 h-4" />
                    )}
                    GPS
                  </button>
                </div>

                {/* Voice result */}
                {voiceResult && (
                  <div
                    className={cn(
                      "animate-scale-in p-5 rounded-xl border",
                      getResultColor(voiceResult.status)
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {getResultIcon(voiceResult.status)}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm">
                          {voiceResult.status === "rejected" || voiceResult.status === "out_of_scope"
                            ? "Complaint Rejected"
                            : voiceResult.status === "duplicate_merged"
                            ? "Duplicate Detected"
                            : "Voice Complaint Submitted"}
                        </div>
                        {voiceResult.complaint_id && (
                          <p className="text-xs text-zinc-400 mt-1 font-mono">
                            ID: {voiceResult.complaint_id}
                          </p>
                        )}
                        {voiceResult.message && (
                          <p className="text-sm text-zinc-300 mt-2">{voiceResult.message}</p>
                        )}
                        {voiceResult.department && (
                          <p className="text-xs text-zinc-500 mt-1">
                            Department: {voiceResult.department}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── SPLINE / AI FEATURES SECTION ── */}
      <section className="relative z-10 py-20 px-6 md:px-8">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-center">
          {/* Left: features */}
          <div className="glass p-8 md:p-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-8">
              <span className="gradient-text">AI-Powered</span> Resolution
            </h2>
            <div className="space-y-6">
              {[
                {
                  icon: "⚡",
                  title: "Instant Classification",
                  desc: "Our AI categorizes your complaint in seconds, identifying the department and priority level automatically.",
                },
                {
                  icon: "🔀",
                  title: "Smart Routing",
                  desc: "Complaints are routed to the right department instantly — no manual forwarding, no delays.",
                },
                {
                  icon: "🌐",
                  title: "Multilingual Support",
                  desc: "Report issues in any language. Our voice AI transcribes and translates for seamless processing.",
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="flex gap-4 items-start p-4 rounded-xl hover:bg-white/[0.03] transition-colors"
                >
                  <span className="text-2xl mt-0.5">{feature.icon}</span>
                  <div>
                    <h3 className="font-semibold text-white mb-1">{feature.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: AI Robot */}
          <div className="h-[500px] rounded-2xl overflow-hidden glass-subtle flex items-center justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-green-500/5" />
            <Image
              src="/robot.png"
              alt="NagarSeva AI Assistant"
              width={400}
              height={400}
              className="relative z-10 animate-float drop-shadow-[0_0_40px_rgba(255,153,51,0.3)]"
              priority
            />
          </div>
        </div>
      </section>

      {/* ── TRACK SECTION ── */}
      <section id="track" className="relative z-10 py-20 px-6 md:px-8">
        <div className="max-w-2xl mx-auto">
          <h2 className="animate-fade-up text-3xl md:text-4xl font-bold text-center mb-2">
            Track Your <span className="gradient-text">Complaint</span>
          </h2>
          <p className="animate-fade-up text-center text-zinc-400 mb-10">
            Enter your complaint ID to get real-time status updates.
          </p>

          <div className="glass p-6 md:p-8">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleTrack(); }}
                  placeholder="Enter complaint ID (e.g., NS-20260701-ABCD)"
                  className="input-field pl-10"
                />
              </div>
              <button
                onClick={handleTrack}
                disabled={isTracking}
                className={cn(
                  "px-6 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center gap-2 shrink-0",
                  isTracking
                    ? "bg-orange-500/30 cursor-wait text-white/50"
                    : "bg-gradient-to-r from-orange-500 to-amber-600 text-white hover:opacity-90"
                )}
              >
                {isTracking ? <span className="loader" /> : <Search className="w-4 h-4" />}
                Track
              </button>
            </div>

            {/* Track error */}
            {trackError && (
              <div className="animate-scale-in mt-6 p-4 rounded-xl border border-red-500/30 bg-red-500/5 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <p className="text-sm text-red-300">{trackError}</p>
              </div>
            )}

            {/* Track result */}
            {trackResult && (
              <div className="animate-scale-in mt-6 space-y-6">
                {/* Complaint details card */}
                <div className="p-5 rounded-xl glass-subtle">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <span className="font-mono text-sm text-zinc-300 bg-white/5 px-3 py-1 rounded-lg">
                      {trackResult.complaint_id}
                    </span>
                    <div className="flex gap-2">
                      <span
                        className={cn(
                          "badge",
                          "badge-" + trackResult.status.replace(/_/g, "-")
                        )}
                      >
                        <span className="badge-dot" />
                        {CONFIG.STATUSES[trackResult.status]?.label || trackResult.status}
                      </span>
                      {trackResult.priority && (
                        <span
                          className={cn("badge", "badge-" + trackResult.priority)}
                        >
                          {CONFIG.PRIORITIES[trackResult.priority]?.label || trackResult.priority}
                        </span>
                      )}
                    </div>
                  </div>
                  {trackResult.department && (
                    <p className="text-sm text-zinc-400">
                      <span className="text-zinc-500">Department:</span>{" "}
                      <span className="text-white">{trackResult.department}</span>
                    </p>
                  )}
                  {trackResult.category && (
                    <p className="text-sm text-zinc-400 mt-1">
                      <span className="text-zinc-500">Category:</span>{" "}
                      <span className="text-white">
                        {CONFIG.ISSUE_TYPES[trackResult.category]?.icon}{" "}
                        {CONFIG.ISSUE_TYPES[trackResult.category]?.label || trackResult.category}
                      </span>
                    </p>
                  )}
                  {trackResult.description && (
                    <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                      {trackResult.description}
                    </p>
                  )}
                </div>

                {/* Status timeline */}
                <div className="p-5 rounded-xl glass-subtle">
                  <h3 className="text-sm font-semibold text-zinc-300 mb-6">Status Timeline</h3>
                  <div className="flex items-center justify-between relative">
                    {/* Connecting line */}
                    <div className="absolute top-4 left-4 right-4 h-0.5 bg-white/10" />
                    <div
                      className="absolute top-4 left-4 h-0.5 bg-orange-500 transition-all duration-500"
                      style={{
                        width: (() => {
                          const idx = statusSteps.indexOf(trackResult.status);
                          if (idx <= 0) return "0%";
                          const pct = (idx / (statusSteps.length - 1)) * 100;
                          return pct + "%";
                        })(),
                      }}
                    />

                    {statusSteps.map((step, i) => {
                      const state = getStepState(step, trackResult.status);
                      return (
                        <div key={step} className="relative z-10 flex flex-col items-center gap-2 flex-1">
                          <div
                            className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300",
                              state === "completed"
                                ? "bg-orange-500 text-white"
                                : state === "active"
                                ? "bg-orange-500 text-white shadow-[0_0_20px_rgba(255,153,51,0.5)]"
                                : "bg-white/10 text-zinc-500"
                            )}
                          >
                            {state === "completed" ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              i + 1
                            )}
                          </div>
                          <span
                            className={cn(
                              "text-xs text-center whitespace-nowrap",
                              state === "upcoming" ? "text-zinc-600" : "text-zinc-300"
                            )}
                          >
                            {statusLabels[step]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 py-8 border-t border-white/5">
        <p className="text-center text-sm text-zinc-600">
          Built with AI for TakeOver{"'"}26 Hackathon
        </p>
      </footer>

      {/* ── TOAST CONTAINER ── */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "animate-scale-in glass p-4 rounded-xl border shadow-2xl flex items-start gap-3",
              toast.type === "success" && "border-emerald-500/30",
              toast.type === "error" && "border-red-500/30",
              toast.type === "info" && "border-amber-500/30"
            )}
          >
            {toast.type === "success" && <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
            {toast.type === "error" && <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}
            {toast.type === "info" && <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{toast.title}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{toast.message}</p>
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-zinc-500 hover:text-white transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
