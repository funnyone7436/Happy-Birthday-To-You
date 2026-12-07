# 🎉 Happy Birthday To You!

An interactive 3D birthday celebration game built for **Healthy Games for Kids** — encouraging **physical movement**, **joyful play**, and **family-friendly fun** on both desktop and mobile phones.

- **Play Online:** https://funnyone7436.github.io/Happy-Birthday-To-You/
- **More Healthy Games:** https://funnyone7436.github.io/HealthyGameMainpage/

---

## 🎮 How to Play

1. **Move & Jump (Camera Mode)**
   - Allow camera access when prompted so the game can detect your jumps using real-time pose tracking.
   - **Jump** in front of the camera to burst **confetti and sparkles**, launch **party popper sounds**, start the **Happy Birthday** music, and spin the 3D balloon & music-staff scene faster!
2. **Tap / Click (No Camera Needed)**
   - Don't want to use a camera? Simply **tap (on phone)** or **click (on desktop)** anywhere on the screen to pop confetti, play music, and celebrate.
3. **Trigger the Combo Celebration**
   - Jump (or tap/click) **6 times within 5 seconds** to unlock a **4-second Combo Camera Mode** celebration with **party horns** and **cheers**!
4. **Switch Combo Camera Views**
   - Use the **Combo Camera Mode** button to toggle what happens during a combo:
     - **🌌 Sky View (Look Up)** — tilts the camera upward toward the floating balloons and confetti sky.
     - **🌍 Diorama (Zoom Out)** — zooms out for a wide 3D view of the whole birthday scene.

---

## 🔐 Privacy & Kid-Safe Guarantee

- **100% On-Device Camera Processing:** Pose/jump detection runs **locally inside your browser** using MediaPipe Pose and Kalidokit. **No video, images, or personal data are ever recorded, stored, or uploaded to any server.**
- **Playable Without a Camera:** If you decline camera permission (or use a device without a camera), tap/click mode still works completely.
- **Ad-Free & Virus-Free:** No ads, no tracking, no accounts, and no virtual coins or in-app purchases.
- **Open Source:** Families and creators can inspect the full source code or customize it for their own celebrations.

---

## 💻 Run Locally

```bash
npm install
npm run dev
```

- Opens on `http://localhost:42703/Happy-Birthday-To-You/` (and exposes LAN/Wi-Fi access so you can test on your phone).
- Build for production: `npm run build`
- Deploy to GitHub Pages: `npm run deploy`
