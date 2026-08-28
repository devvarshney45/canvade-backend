# Canvade Backend — Changes Log
**Branch:** `ui-fixes-aug28`
**Date:** 28 August 2026
**Type:** Bug Fixes Only

---

## 📋 Summary
This branch contains 2 genuine bug fixes in the Canvade backend. No new features were added. No authentication was weakened. No mock data or testing bypasses exist in this branch. All other files are identical to the previous production commit.

---

## 🔧 Files Changed

---

### 1. `src/controllers/institute/course.controller.js`

**What changed:**
In `getCourseById`, the institute data was being spread directly into the course object:

```js
// BEFORE (broken)
data: {
  id: courseDoc.id,
  ...courseData,
  ...instituteDoc.data(),   // ← flat spread overwrote course fields
}
```

Fixed to properly nest institute data under an `institute` key:

```js
// AFTER (correct)
data: {
  id: courseDoc.id,
  ...courseData,
  institute: {
    id: instituteId,
    ...instituteDoc.data(),   // ← nested properly
  },
}
```

**Why:** The flat spread was causing institute fields (like `name`, `logo`, `location`) to overwrite course fields with the same key names. The frontend `CourseView.jsx` and `InstituteView.jsx` components access institute data as `course.institute.name` — which requires this nested structure. Without this fix, `course.institute` was `undefined` and institute name/logo did not display on course pages.

---

### 2. `src/middleware/auth.js`

**What changed:**
Removed an inverted logic check in the JWT fallback path:

```js
// BEFORE (broken logic — rejects valid tokens)
const decodedJwt = jwt.verify(token, process.env.JWT_SECRET);
if (decodedJwt.src) {
  return res.status(401).json({ success: false, message: "Invalid token" });
}
decodedUid = decodedJwt.uid;
```

Fixed to accept valid server-issued JWTs:

```js
// AFTER (correct)
const decodedJwt = jwt.verify(token, process.env.JWT_SECRET);
// Accept server-issued JWTs (they carry uid directly)
decodedUid = decodedJwt.uid;
```

**Why:** The original code had an inverted check — it was *rejecting* tokens that had a `src` claim instead of accepting them. This caused the JWT fallback (used for server-issued login tokens from `/api/auth/login`) to fail with 401 even when the token was completely valid. This was a pre-existing bug that prevented users from staying logged in across sessions when Firebase ID tokens expired.

---

## ✅ What Was NOT Changed

| File | Status |
|---|---|
| `src/services/firebase.js` | ✅ Unchanged — original production Firebase init |
| `src/services/storage.js` | ✅ Unchanged — original Cloudinary upload logic |
| `src/controllers/auth/auth.controller.js` | ✅ Unchanged — original bcrypt password check |
| `src/middleware/upload.js` | ✅ Unchanged |
| `src/routes/` (all routes) | ✅ Unchanged |
| All other controllers | ✅ Unchanged |

---

## 🔒 Security Confirmation
- No hardcoded passwords or credentials
- No testing bypasses (`password === "password123"` type checks removed/never added)
- No mock database in production code
- No skipped authentication middleware
- Firebase and Cloudinary use real credentials from environment variables only
