/* ==========================================================================
   SHANSERY — Dự án thi cuối kì I (ĐÀO VĂN PHÚC - Lớp 12A5)
   Điều khiển nhạc nền liên tục & Tương tác trang web
   ========================================================================== */

(function () {
    "use strict";

    var STORAGE_TIME_KEY = "shansery_bgm_time";
    var STORAGE_PLAYING_KEY = "shansery_bgm_playing";

    function safeGet(key, fallback) {
        try {
            var v = localStorage.getItem(key);
            return v === null ? fallback : v;
        } catch (e) {
            return fallback;
        }
    }

    function safeSet(key, val) {
        try {
            localStorage.setItem(key, val);
        } catch (e) {
            /* Bỏ qua nếu môi trường giới hạn storage */
        }
    }

    function formatTime(sec) {
        if (!isFinite(sec) || sec < 0) return "00:00";
        var m = Math.floor(sec / 60);
        var s = Math.floor(sec % 60);
        return (m < 10 ? "0" + m : "" + m) + ":" + (s < 10 ? "0" + s : "" + s);
    }

    document.addEventListener("DOMContentLoaded", function () {
        var audio = document.getElementById("bg-audio");
        var playBtn = document.getElementById("bgm-toggle-btn");
        var muteBtn = document.getElementById("bgm-mute-btn");
        var eqBars = document.getElementById("bgm-eq");
        var statusEl = document.getElementById("bgm-status");

        if (audio) {
            audio.loop = true;

            // Khôi phục vị trí phát khi chuyển giữa các trang HTML (Bài 10 & Bài 18)
            var savedTime = parseFloat(safeGet(STORAGE_TIME_KEY, "0"));
            if (!isNaN(savedTime) && savedTime > 0) {
                audio.addEventListener(
                    "loadedmetadata",
                    function () {
                        if (savedTime < audio.duration) {
                            audio.currentTime = savedTime;
                        }
                    },
                    { once: true }
                );
            }

            // Nếu người dùng không bấm tạm dừng ở trang trước, khôi phục phát ngay
            var shouldAutoResume = safeGet(STORAGE_PLAYING_KEY, "1") !== "0";

            function updateUI() {
                var isPlaying = !audio.paused && !audio.ended;
                if (eqBars) {
                    eqBars.classList.toggle("is-playing", isPlaying);
                }
                if (playBtn) {
                    playBtn.textContent = isPlaying ? "⏸ Tạm dừng" : "▶ Phát nhạc";
                }
                if (muteBtn) {
                    muteBtn.textContent = audio.muted ? "🔇 Đang tắt tiếng" : "🔊 Âm lượng";
                }
                if (statusEl) {
                    var timeStr = formatTime(audio.currentTime) + " / " + formatTime(audio.duration);
                    statusEl.textContent = isPlaying
                        ? "Đang phát • " + timeStr
                        : "Nhấn Phát để nghe nhạc • " + timeStr;
                }
            }

            function tryPlay() {
                var playPromise = audio.play();
                if (playPromise && typeof playPromise.then === "function") {
                    playPromise
                        .then(function () {
                            safeSet(STORAGE_PLAYING_KEY, "1");
                            updateUI();
                        })
                        .catch(function () {
                            updateUI();
                        });
                }
            }

            if (shouldAutoResume) {
                tryPlay();
            } else {
                updateUI();
            }

            function unlockAudio() {
                if (audio.paused && safeGet(STORAGE_PLAYING_KEY, "1") !== "0") {
                    tryPlay();
                }
                document.removeEventListener("pointerdown", unlockAudio);
                document.removeEventListener("keydown", unlockAudio);
            }
            document.addEventListener("pointerdown", unlockAudio);
            document.addEventListener("keydown", unlockAudio);

            if (playBtn) {
                playBtn.addEventListener("click", function (e) {
                    e.stopPropagation();
                    if (audio.paused) {
                        safeSet(STORAGE_PLAYING_KEY, "1");
                        tryPlay();
                    } else {
                        audio.pause();
                        safeSet(STORAGE_PLAYING_KEY, "0");
                        updateUI();
                    }
                });
            }

            if (muteBtn) {
                muteBtn.addEventListener("click", function (e) {
                    e.stopPropagation();
                    audio.muted = !audio.muted;
                    updateUI();
                });
            }

            // Lặp lại khi kết thúc bài nhạc
            audio.addEventListener("ended", function () {
                audio.currentTime = 0;
                tryPlay();
            });

            audio.addEventListener("timeupdate", function () {
                safeSet(STORAGE_TIME_KEY, String(audio.currentTime));
                updateUI();
            });

            audio.addEventListener("play", updateUI);
            audio.addEventListener("pause", updateUI);
            audio.addEventListener("volumechange", updateUI);
            audio.addEventListener("loadedmetadata", updateUI);
        }

        // Xử lý biểu mẫu Bài 12 không làm tải lại trang
        var clubForm = document.getElementById("anime-club-form");
        var formResult = document.getElementById("form-result");
        if (clubForm && formResult) {
            clubForm.addEventListener("submit", function (event) {
                event.preventDefault();
                var name = (document.getElementById("ho-ten") || {}).value || "Thành viên mới";
                var email = (document.getElementById("email-tv") || {}).value || "Chưa nhập";
                var favAnime = (document.getElementById("anime-yeu-thich") || {}).value || "Chưa chọn";
                var roleEl = clubForm.querySelector('input[name="vai_tro"]:checked');
                var role = roleEl ? roleEl.value : "Otaku";
                var bio = (document.getElementById("gioi-thieu") || {}).value || "";

                formResult.style.display = "block";
                formResult.innerHTML =
                    "<strong>Đăng ký thành công (Bài 12 Form)!</strong><br>" +
                    "Họ tên: <b>" + escapeHtml(name) + "</b> • Email: <code>" + escapeHtml(email) + "</code><br>" +
                    "Anime yêu thích: <mark>" + escapeHtml(favAnime) + "</mark> • Vai trò: <em>" + escapeHtml(role) + "</em>" +
                    (bio ? "<br>Lời nhắn: " + escapeHtml(bio) : "");
            });
        }

        // Nút thử nghiệm display: none / display: block (Bài 16)
        var toggleDisplayBtn = document.getElementById("toggle-secret-btn");
        var secretBox = document.getElementById("secret-display-box");
        if (toggleDisplayBtn && secretBox) {
            toggleDisplayBtn.addEventListener("click", function () {
                var hidden = secretBox.style.display === "none";
                secretBox.style.display = hidden ? "block" : "none";
                toggleDisplayBtn.textContent = hidden
                    ? "Ẩn hộp (display: none)"
                    : "Hiện lại hộp (display: block)";
            });
        }
    });

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }
})();
