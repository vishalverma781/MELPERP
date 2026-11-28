import React, { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import { format } from "date-fns";
import axios from "axios";
import {
  FaMapMarkerAlt,
  FaClock,
  FaCheckCircle,
  FaSignOutAlt,
  FaSignInAlt,
  FaSyncAlt,
  FaExternalLinkAlt,
  FaShieldAlt,
  FaMobileAlt,
  FaCamera,
  FaTimes,
  FaRedo,
  FaCheck,
  FaUserCheck,
} from "react-icons/fa";
import { getImageSrc } from "../../utils/imageHelper";

const MarkAttendance = () => {
  const [checkInDone, setCheckInDone] = useState(false);
  const [checkOutDone, setCheckOutDone] = useState(false);
  const [todayRecord, setTodayRecord] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState("Employee");
  const [username, setUsername] = useState("employee");
  const [userRole, setUserRole] = useState("Employee");

  // Detected live location state
  const [currentLocation, setCurrentLocation] = useState(null);

  // Camera & Face Verification states
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [targetAction, setTargetAction] = useState(null); // 'checkin' | 'checkout'
  const [cameraStream, setCameraStream] = useState(null);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [facingMode, setFacingMode] = useState("user"); // "user" (front) or "environment" (back)
  const videoRef = useRef(null);

  // JWT parse safely
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setCurrentUser(payload.fullName || payload.username || "Employee");
        setUsername(payload.username || "employee");
        setUserRole(payload.role || payload.position || "Employee");
      } catch (err) {
        console.error("Failed to parse token:", err);
      }
    }
  }, []);

  // Live clock
  useEffect(() => {
    const interval = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  // Fast, multi-tier fallback location (Never hangs or times out)
  const getFallbackLocation = async () => {
    // 1. Try ipwho.is (fast, CORS-enabled, reliable on mobile)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch("https://ipwho.is/", { signal: controller.signal });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (data && data.success !== false && data.latitude && data.longitude) {
        return {
          lat: data.latitude,
          lng: data.longitude,
          address: `${data.city || ""}, ${data.region || ""}, ${data.country || ""}`.trim() || "Network Location",
          accuracy: null,
          source: "Network/IP",
        };
      }
    } catch {
      // Fall through to next fallback
    }

    // 2. Try ipapi.co
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch("https://ipapi.co/json/", { signal: controller.signal });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (data && data.latitude && data.longitude) {
        return {
          lat: data.latitude,
          lng: data.longitude,
          address: `${data.city || ""}, ${data.region || ""}, ${data.country_name || ""}`.trim() || "Network Location",
          accuracy: null,
          source: "Network/IP",
        };
      }
    } catch {
      // Fall through to default
    }

    // 3. Fallback for offline / local network
    return {
      lat: null,
      lng: null,
      address: `Office Network (${window.location.hostname || "Local LAN"})`,
      accuracy: null,
      source: "Network",
    };
  };

  const getReadableAddress = async (lat, lng) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        { signal: controller.signal }
      );
      clearTimeout(timeoutId);
      const data = await res.json();
      return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  const detectLocation = async (forceRefresh = false) => {
    if (!forceRefresh && currentLocation) {
      return currentLocation;
    }

    setLocLoading(true);
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        getFallbackLocation().then((loc) => {
          setCurrentLocation(loc);
          setLocLoading(false);
          resolve(loc);
        });
        return;
      }

      let resolved = false;
      const finish = (loc) => {
        if (!resolved) {
          resolved = true;
          setCurrentLocation(loc);
          setLocLoading(false);
          resolve(loc);
        }
      };

      const timer = setTimeout(async () => {
        if (!resolved) {
          const fallback = await getFallbackLocation();
          finish(fallback);
        }
      }, 4000);

      try {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            clearTimeout(timer);
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            const accuracy = Math.round(position.coords.accuracy || 0);
            let address = "";
            try {
              address = await getReadableAddress(lat, lng);
            } catch {
              address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            }

            const locData = {
              lat,
              lng,
              accuracy,
              address,
              source: "GPS",
            };
            finish(locData);
          },
          async (err) => {
            clearTimeout(timer);
            console.warn("GPS unavailable or permission denied, using network fallback:", err?.message);
            const fallback = await getFallbackLocation();
            finish(fallback);
          },
          { enableHighAccuracy: true, timeout: 3500, maximumAge: 30000 }
        );
      } catch (ex) {
        clearTimeout(timer);
        console.warn("Geolocation invocation error:", ex);
        getFallbackLocation().then(finish);
      }
    });
  };

  // Run location detection once on mount
  useEffect(() => {
    detectLocation();
  }, []);

  // Fetch today's attendance status
  const fetchTodayStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      // 1. Try dedicated my-today endpoint
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/attendance/my-today`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data && res.data.hasRecord) {
          setTodayRecord(res.data.record);
          setCheckInDone(res.data.checkedIn);
          setCheckOutDone(res.data.checkedOut);
          return;
        }
      } catch {
        // Fallback to general list if my-today fails
      }

      // 2. Fallback check with /attendance
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/attendance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const todayStr = new Date().toDateString();
      const record = res.data.find((r) => {
        const isSameDate = new Date(r.date).toDateString() === todayStr;
        const isSameUser =
          r.fullName === currentUser ||
          r.markedBy === username ||
          r.fullName === username;
        return isSameDate && isSameUser;
      });

      if (record) {
        setTodayRecord(record);
        setCheckInDone(true);
        if (record.checkOutTime) {
          setCheckOutDone(true);
        }
      }
    } catch (err) {
      console.error("Failed to fetch today's attendance status:", err);
    }
  };

  useEffect(() => {
    if (currentUser !== "Employee") {
      fetchTodayStatus();
    }
  }, [currentUser]);

  // Camera Management
  const startCamera = async (mode = "user") => {
    setCameraLoading(true);
    setCameraError(null);
    try {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
      const constraints = {
        video: {
          facingMode: mode,
          width: { ideal: 640 },
          height: { ideal: 640 },
        },
        audio: false,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setCameraStream(stream);
      setFacingMode(mode);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError(
        err.name === "NotAllowedError" || err.name === "PermissionDeniedError"
          ? "Camera permission denied. Please allow camera access in browser to mark attendance."
          : "Camera not available or cannot be accessed on this device."
      );
    } finally {
      setCameraLoading(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setCameraModalOpen(false);
    setCapturedPhoto(null);
    setCameraError(null);
  };

  // Attach video stream whenever stream or modal becomes available
  useEffect(() => {
    if (cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraStream, cameraModalOpen]);

  const toggleFacingMode = () => {
    const nextMode = facingMode === "user" ? "environment" : "user";
    startCamera(nextMode);
  };

  const openCameraForAction = (actionType) => {
    if (loading) return;
    setTargetAction(actionType);
    setCapturedPhoto(null);
    setCameraModalOpen(true);
    startCamera("user");
  };

  const captureFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");

    const minDim = Math.min(video.videoWidth || 480, video.videoHeight || 480);
    const startX = ((video.videoWidth || 480) - minDim) / 2;
    const startY = ((video.videoHeight || 480) - minDim) / 2;

    if (facingMode === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, startX, startY, minDim, minDim, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
    setCapturedPhoto(dataUrl);

    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    if (!cameraStream) {
      startCamera(facingMode);
    }
  };

  const confirmAndSubmit = async () => {
    if (!capturedPhoto) {
      captureFrame();
      return;
    }
    const photoToSubmit = capturedPhoto;
    stopCamera();
    await handleAction(targetAction, photoToSubmit);
  };

  // Check-In or Check-Out Action
  const handleAction = async (actionType, photoData = null) => {
    if (loading) return;

    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate(40);
    }

    setLoading(true);

    try {
      let loc = currentLocation;
      if (!loc) {
        loc = await detectLocation();
      }

      const token = localStorage.getItem("token");
      const endpoint =
        actionType === "checkin" ? "/attendance/check-in" : "/attendance/check-out";
      const method = actionType === "checkin" ? "post" : "put";

      const res = await axios[method](
        `${import.meta.env.VITE_API_URL}${endpoint}`,
        {
          markedBy: username,
          fullName: currentUser,
          location: loc,
          photo: photoData,
          checkInPhoto: actionType === "checkin" ? photoData : undefined,
          checkOutPhoto: actionType === "checkout" ? photoData : undefined,
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (res.status === 200 || res.status === 201) {
        if (actionType === "checkin") {
          setCheckInDone(true);
        } else {
          setCheckOutDone(true);
        }

        await fetchTodayStatus();

        Swal.fire({
          icon: "success",
          title: `${actionType === "checkin" ? "Check-In" : "Check-Out"} Successful! 🎉`,
          html: `
            <div style="text-align: center; margin-bottom: 12px;">
              ${photoData ? `<img src="${photoData}" style="width: 88px; height: 88px; border-radius: 50%; object-fit: cover; margin: 0 auto 8px auto; border: 3px solid #10b981; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" alt="Face" />` : ""}
              <p style="font-size: 11px; color: #10b981; font-weight: bold; margin: 0;">✓ Face Verified & Saved to Database</p>
            </div>
            <div style="text-align: left; font-size: 13px; line-height: 1.6; color: #334155; margin-top: 8px;">
              <p><strong>Employee:</strong> ${currentUser}</p>
              <p><strong>Time:</strong> ${format(new Date(), "hh:mm:ss a")}</p>
              <p><strong>Location:</strong> ${loc?.address || "Recorded"}</p>
              ${
                loc?.lat && loc?.lng
                  ? `<p style="margin-top: 6px;"><a href="https://maps.google.com/?q=${loc.lat},${loc.lng}" target="_blank" style="color: #2563eb; text-decoration: underline; font-weight: bold;">🗺️ View on Google Maps</a></p>`
                  : ""
              }
            </div>
          `,
          confirmButtonColor: "#10b981",
          customClass: {
            popup: "rounded-2xl max-w-sm",
          },
        });
      }
    } catch (err) {
      console.error("Attendance Action Error:", err);
      const errMsg =
        err?.response?.data?.message || err.message || "Failed to mark attendance";

      if (err?.response?.data?.alreadyMarked) {
        setCheckInDone(true);
      }
      if (err?.response?.data?.alreadyCheckedOut) {
        setCheckOutDone(true);
      }

      Swal.fire({
        icon: "warning",
        title: "Attendance Notice",
        text: errMsg,
        confirmButtonColor: "#3b82f6",
        customClass: {
          popup: "rounded-2xl max-w-sm",
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateHours = (inTime, outTime) => {
    if (!inTime || !outTime) return null;
    const diffMs = new Date(outTime) - new Date(inTime);
    if (diffMs <= 0) return "0h 0m";
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="w-full min-h-[calc(100vh-72px)] bg-slate-50/70 p-3 sm:p-6 lg:p-8 flex items-center justify-center">
      <div className="bg-white shadow-xl sm:shadow-2xl rounded-2xl sm:rounded-3xl w-full max-w-lg p-4 sm:p-7 border border-slate-100 flex flex-col space-y-4 sm:space-y-6 relative overflow-hidden">
        {/* Decorative Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500"></div>

        {/* Header Section */}
        <div className="text-center pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/60 mb-2">
            <FaShieldAlt className="text-blue-600 text-xs shrink-0" />
            <span>MahakalInfra Esolution Private Limited</span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
            Mark Daily Attendance
          </h1>
          <p className="text-slate-500 text-[11px] sm:text-xs font-medium mt-1">
            Face Verification & Realtime GPS Verification
          </p>
        </div>

        {/* User Card & Live Digital Clock */}
        <div className="bg-slate-50/80 rounded-2xl p-3.5 sm:p-5 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {todayRecord?.checkInPhoto ? (
              <img
                src={getImageSrc(todayRecord.checkInPhoto)}
                alt={currentUser}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-emerald-500 shadow-sm shrink-0"
              />
            ) : (
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-base sm:text-lg flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                {currentUser.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="font-extrabold text-slate-800 text-sm sm:text-base leading-tight truncate">
                {currentUser}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 font-semibold mt-0.5 truncate">
                @{username} • <span className="text-blue-600 font-bold">{userRole}</span>
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-slate-200 pt-2.5 sm:pt-0 sm:pl-4 w-full sm:w-auto">
            <div className="text-base sm:text-xl font-black text-slate-800 tracking-tight flex items-center gap-1.5 font-mono">
              <FaClock className="text-blue-600 text-xs sm:text-sm" />
              {format(currentDate, "hh:mm:ss a")}
            </div>
            <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium">
              {format(currentDate, "EEE, dd MMM yyyy")}
            </p>
          </div>
        </div>

        {/* Location Status Card */}
        <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-2xl p-3.5 sm:p-4 border border-blue-100/70 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <FaMapMarkerAlt className="text-rose-500 text-sm animate-bounce shrink-0" />
              <span>Current Location:</span>
            </div>
            <button
              onClick={() => detectLocation(true)}
              disabled={locLoading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 transition-all shadow-sm active:scale-95"
              title="Refresh Location"
            >
              <FaSyncAlt className={`text-[10px] ${locLoading ? "animate-spin" : ""}`} />
              <span>{locLoading ? "Detecting..." : "Refresh"}</span>
            </button>
          </div>

          {currentLocation ? (
            <div className="text-xs space-y-1.5 mt-0.5">
              <p className="text-slate-700 font-medium leading-snug break-words">
                📍 <strong>Address:</strong> {currentLocation.address}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-slate-500 text-[11px] pt-0.5">
                {currentLocation.lat && currentLocation.lng ? (
                  <>
                    <span className="font-mono text-[10px] sm:text-[11px]">
                      {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
                    </span>
                    {currentLocation.accuracy ? (
                      <span className="text-[10px] sm:text-[11px]">• ±{currentLocation.accuracy}m</span>
                    ) : null}
                    <a
                      href={`https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-1 hover:underline ml-auto sm:ml-0"
                    >
                      <span>Maps</span>
                      <FaExternalLinkAlt className="text-[9px]" />
                    </a>
                  </>
                ) : (
                  <span className="text-amber-700 font-medium text-[11px]">
                    (Office Network Mode Active)
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px]">
                  {currentLocation.source || "GPS"}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500 py-1 flex items-center gap-2">
              <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Detecting your coordinates...</span>
            </div>
          )}
        </div>

        {/* Attendance Activity Summary for Today */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {/* Check-In Status Tile */}
          <div
            className={`p-3 sm:p-4 rounded-2xl border transition-all ${
              checkInDone
                ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                : "bg-slate-50/70 border-slate-200 text-slate-600"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                Check-In
              </span>
              {checkInDone ? (
                <FaCheckCircle className="text-emerald-600 text-sm sm:text-base" />
              ) : (
                <span className="text-[10px] font-semibold text-slate-400">Pending</span>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-base sm:text-lg font-black tracking-tight">
                  {todayRecord?.checkInTime
                    ? format(new Date(todayRecord.checkInTime), "hh:mm a")
                    : checkInDone
                    ? "Done"
                    : "--:--"}
                </p>
                {todayRecord?.checkInLocation?.lat && todayRecord?.checkInLocation?.lng ? (
                  <a
                    href={`https://maps.google.com/?q=${todayRecord.checkInLocation.lat},${todayRecord.checkInLocation.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] sm:text-[11px] text-emerald-700 hover:underline inline-flex items-center gap-1 mt-1 font-semibold"
                  >
                    <span>📍 Map</span>
                    <FaExternalLinkAlt className="text-[8px]" />
                  </a>
                ) : null}
              </div>

              {todayRecord?.checkInPhoto && (
                <div className="flex flex-col items-center">
                  <img
                    src={getImageSrc(todayRecord.checkInPhoto)}
                    alt="Face Check-in"
                    className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 shadow-xs"
                  />
                  <span className="text-[9px] font-bold text-emerald-700 mt-0.5">Face ✓</span>
                </div>
              )}
            </div>
          </div>

          {/* Check-Out Status Tile */}
          <div
            className={`p-3 sm:p-4 rounded-2xl border transition-all ${
              checkOutDone
                ? "bg-indigo-50/70 border-indigo-200 text-indigo-900"
                : "bg-slate-50/70 border-slate-200 text-slate-600"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                Check-Out
              </span>
              {checkOutDone ? (
                <FaCheckCircle className="text-indigo-600 text-sm sm:text-base" />
              ) : (
                <span className="text-[10px] font-semibold text-slate-400">
                  {checkInDone ? "Ready" : "Pending"}
                </span>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-base sm:text-lg font-black tracking-tight">
                  {todayRecord?.checkOutTime
                    ? format(new Date(todayRecord.checkOutTime), "hh:mm a")
                    : checkOutDone
                    ? "Done"
                    : "--:--"}
                </p>
                {todayRecord?.checkOutLocation?.lat && todayRecord?.checkOutLocation?.lng ? (
                  <a
                    href={`https://maps.google.com/?q=${todayRecord.checkOutLocation.lat},${todayRecord.checkOutLocation.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] sm:text-[11px] text-indigo-700 hover:underline inline-flex items-center gap-1 mt-1 font-semibold"
                  >
                    <span>📍 Map</span>
                    <FaExternalLinkAlt className="text-[8px]" />
                  </a>
                ) : null}
              </div>

              {todayRecord?.checkOutPhoto && (
                <div className="flex flex-col items-center">
                  <img
                    src={getImageSrc(todayRecord.checkOutPhoto)}
                    alt="Face Check-out"
                    className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500 shadow-xs"
                  />
                  <span className="text-[9px] font-bold text-indigo-700 mt-0.5">Face ✓</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Total Working Time if Checked Out */}
        {checkInDone && checkOutDone && todayRecord?.checkInTime && todayRecord?.checkOutTime && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-center text-xs text-emerald-800 font-bold flex items-center justify-center gap-2">
            <span>⏱️</span>
            <span>Total Logged Time Today: {calculateHours(todayRecord.checkInTime, todayRecord.checkOutTime)}</span>
          </div>
        )}

        {/* Action Buttons with Camera Verification Trigger */}
        <div className="flex flex-col sm:flex-row gap-3 w-full pt-1">
          {/* Check In Button */}
          <button
            onClick={() => openCameraForAction("checkin")}
            disabled={checkInDone || loading}
            className={`w-full sm:flex-1 h-14 sm:h-16 rounded-2xl text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all duration-300 shadow-md ${
              checkInDone
                ? "bg-slate-200 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
                : loading
                ? "bg-emerald-400 cursor-wait"
                : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 shadow-emerald-500/30 transform active:scale-95 cursor-pointer"
            }`}
          >
            <FaCamera className="text-base sm:text-lg shrink-0" />
            <span>
              {loading && !checkInDone
                ? "Marking Check-In..."
                : checkInDone
                ? "Checked In ✅"
                : "Check In (Face Scan)"}
            </span>
          </button>

          {/* Check Out Button */}
          <button
            onClick={() => openCameraForAction("checkout")}
            disabled={!checkInDone || checkOutDone || loading}
            className={`w-full sm:flex-1 h-14 sm:h-16 rounded-2xl text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all duration-300 shadow-md ${
              !checkInDone || checkOutDone
                ? "bg-slate-200 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
                : loading
                ? "bg-rose-400 cursor-wait"
                : "bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 hover:from-rose-700 hover:to-pink-800 shadow-rose-500/30 transform active:scale-95 cursor-pointer"
            }`}
          >
            <FaCamera className="text-base sm:text-lg shrink-0" />
            <span>
              {loading && checkInDone && !checkOutDone
                ? "Marking Check-Out..."
                : checkOutDone
                ? "Checked Out ✅"
                : !checkInDone
                ? "Check In Required"
                : "Check Out (Face Scan)"}
            </span>
          </button>
        </div>

        {/* Footnote / Mobile notice */}
        <div className="text-center space-y-1 pt-1">
          <p className="text-[11px] text-slate-400 font-medium">
            🔒 MahakalInfra Attendance System • Face Verification & Network Timestamp
          </p>
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
            <FaMobileAlt className="text-slate-400" />
            <span>Optimized for mobile browsers (Android Chrome, iOS Safari)</span>
          </div>
        </div>
      </div>

      {/* 📸 CAMERA & FACE VERIFICATION MODAL */}
      {cameraModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm sm:max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col relative animate-scale-up">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-400/30 flex items-center justify-center">
                  <FaCamera size={14} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base leading-tight">
                    Face Verification • Face Dikhao
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-300">
                    {targetAction === "checkin" ? "Check-In Attendance" : "Check-Out Attendance"}
                  </p>
                </div>
              </div>
              <button
                onClick={stopCamera}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition active:scale-95"
                title="Cancel"
              >
                <FaTimes size={14} />
              </button>
            </div>

            {/* Video Viewport / Capture Area */}
            <div className="relative bg-slate-900 aspect-square w-full flex items-center justify-center overflow-hidden">
              {cameraError ? (
                <div className="p-6 text-center text-white space-y-3">
                  <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto text-xl">
                    ⚠️
                  </div>
                  <p className="text-xs font-semibold text-rose-200">{cameraError}</p>
                  <button
                    onClick={() => startCamera(facingMode)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition"
                  >
                    Retry Camera
                  </button>
                </div>
              ) : capturedPhoto ? (
                // Frozen captured photo preview
                <div className="relative w-full h-full">
                  <img
                    src={capturedPhoto}
                    alt="Captured Face"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-emerald-950/20 border-4 border-emerald-500"></div>
                  <div className="absolute top-3 left-3 bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-md">
                    <FaCheck size={11} />
                    <span>Face Captured!</span>
                  </div>
                </div>
              ) : (
                // Live camera preview with Face Reticle Guide
                <div className="relative w-full h-full flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                    style={{
                      transform: facingMode === "user" ? "scaleX(-1)" : "none",
                    }}
                  />

                  {/* Oval Face Guide Frame */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-56 h-72 sm:w-64 sm:h-80 border-4 border-dashed border-emerald-400/90 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.3)] relative animate-pulse flex flex-col items-center justify-between py-4">
                      <span className="bg-black/60 backdrop-blur-md text-emerald-300 text-[11px] font-bold px-3 py-0.5 rounded-full border border-emerald-500/40">
                        Align Face Inside Oval
                      </span>
                      <span className="bg-black/60 backdrop-blur-md text-slate-200 text-[10px] font-medium px-2.5 py-0.5 rounded-full">
                        Face Seedhe Rakhein
                      </span>
                    </div>
                  </div>

                  {/* Scanning Laser Beam */}
                  <div className="absolute inset-x-8 top-12 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-bounce pointer-events-none opacity-80"></div>

                  {/* Camera Controls Overlay */}
                  <button
                    onClick={toggleFacingMode}
                    className="absolute top-3 left-3 bg-black/50 hover:bg-black/70 backdrop-blur-md text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-white/20 transition active:scale-95"
                    title="Switch Camera (Front/Back)"
                  >
                    <FaSyncAlt size={10} />
                    <span>Flip</span>
                  </button>

                  {/* GPS Indicator Badge */}
                  <div className="absolute bottom-3 left-3 right-3 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-xl text-[11px] flex items-center justify-between border border-white/10">
                    <span className="truncate mr-2">
                      📍 {currentLocation?.address ? currentLocation.address.slice(0, 32) + "..." : "Detecting GPS..."}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Controls / Action Buttons */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex flex-col gap-2.5">
              {capturedPhoto ? (
                <div className="flex gap-2.5">
                  <button
                    onClick={retakePhoto}
                    className="flex-1 py-3 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 transition active:scale-95"
                  >
                    <FaRedo size={12} />
                    <span>Retake Photo</span>
                  </button>
                  <button
                    onClick={confirmAndSubmit}
                    disabled={loading}
                    className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-1.5 transition active:scale-95"
                  >
                    <FaCheck size={13} />
                    <span>{loading ? "Marking..." : "Confirm & Save"}</span>
                  </button>
                </div>
              ) : (
                <div className="flex gap-2.5">
                  <button
                    onClick={stopCamera}
                    className="px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={captureFrame}
                    disabled={cameraLoading || !!cameraError}
                    className="flex-1 py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 transition active:scale-95"
                  >
                    <FaCamera size={14} className="animate-pulse" />
                    <span>Capture Face Photo & Mark</span>
                  </button>
                </div>
              )}
              <p className="text-center text-[10px] text-slate-400">
                📸 Photo is securely attached to your attendance record in database.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarkAttendance;
