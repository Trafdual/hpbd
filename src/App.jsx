import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const GIFT_COUNT = 5;

function StarField() {
  const stars = useMemo(
    () =>
      Array.from({ length: 65 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        size: `${1 + Math.random() * 3}px`,
        delay: `${Math.random() * 5}s`,
        duration: `${2.5 + Math.random() * 4}s`,
      })),
    []
  );

  return (
    <div className="star-field" aria-hidden="true">
      {stars.map((star) => (
        <span
          key={star.id}
          className="star"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}
    </div>
  );
}

function FloatingSparkles() {
  return (
    <div className="sparkles" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <span key={i} className={`sparkle sparkle-${i + 1}`}>
          ✦
        </span>
      ))}
    </div>
  );
}

function GiftBox({ level, onOpen }) {
  const colors = [
    ["#ff4d8d", "#ff8db7", "#9c245d"],
    ["#7c5cff", "#ad9aff", "#4832a7"],
    ["#20c997", "#65e0bd", "#108267"],
    ["#ff9f43", "#ffc46b", "#b85b12"],
    ["#ef476f", "#ff809c", "#9e1e3f"],
  ];
  const [main, ribbon, shadow] = colors[level % colors.length];
  const size = Math.max(132 - level * 13, 76);

  return (
    <button
      className="gift-button"
      onClick={onOpen}
      aria-label={`Mở hộp quà ${level + 1}`}
      style={{ "--gift-size": `${size}px`, "--gift-main": main, "--gift-ribbon": ribbon, "--gift-shadow": shadow }}
    >
      <span className="gift-glow" />
      <span className="gift-box" style={{ width: `var(--gift-size)`, height: `calc(var(--gift-size) * .72)` }}>
        <span className="gift-body">
          <span className="gift-ribbon-vertical" />
          <span className="gift-body-shine" />
        </span>
        <span className="gift-lid">
          <span className="gift-ribbon-horizontal" />
        </span>
        <span className="gift-bow">
          <i />
          <i />
          <b />
        </span>
      </span>
      <span className="click-hint">Chạm để mở ✨</span>
    </button>
  );
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 85 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 1.8}s`,
        duration: `${3 + Math.random() * 3}s`,
        rotate: `${Math.random() * 360}deg`,
        drift: `${-80 + Math.random() * 160}px`,
      })),
    []
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          style={{
            left: piece.left,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            "--drift": piece.drift,
            transform: `rotate(${piece.rotate})`,
          }}
        />
      ))}
    </div>
  );
}

function Cake({ candlesOff }) {
  return (
    <div className="cake-scene">
      <div className="cake-glow" />
      <div className="cake">
        <div className="cake-candles">
          {Array.from({ length: 5 }, (_, i) => (
            <div className={`candle candle-${i}`} key={i}>
              <span className={`flame ${candlesOff ? "flame-off" : ""}`} />
              <span className="wick" />
              <span className="candle-stick" />
            </div>
          ))}
        </div>
        <div className="cake-top">
          <span className="icing icing-1" />
          <span className="icing icing-2" />
          <span className="icing icing-3" />
          <span className="berry berry-1">●</span>
          <span className="berry berry-2">●</span>
          <span className="berry berry-3">●</span>
        </div>
        <div className="cake-middle" />
        <div className="cake-bottom" />
        <div className="cake-plate" />
      </div>
    </div>
  );
}

function BirthdayMessage() {
  return (
    <section className="message-card">
      <div className="message-sparkle">✦</div>
      <p className="eyebrow">Một điều ước đã thành hiện thực ✨</p>
      <h1>Chúc mừng sinh nhật!</h1>
      <p className="message">
        Chúc bạn tuổi mới thật nhiều niềm vui, luôn rạng rỡ và được yêu thương
        theo cách đẹp nhất. Mong những điều ước trong tim bạn đều dần trở thành
        hiện thực.
      </p>
      <div className="signature">With lots of love 💖</div>
    </section>
  );
}

function useBlowDetection(onBlow) {
  const [status, setStatus] = useState("idle");
  const audioRef = useRef(null);
  const rafRef = useRef(null);

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioRef.current) {
      audioRef.current.getTracks().forEach((track) => track.stop());
      audioRef.current = null;
    }
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioRef.current = stream;
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      const source = context.createMediaStreamSource(stream);
      source.connect(analyser);

      const data = new Uint8Array(analyser.fftSize);
      let loudFrames = 0;
      setStatus("listening");

      const detect = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const normalized = (data[i] - 128) / 128;
          sum += normalized * normalized;
        }
        const rms = Math.sqrt(sum / data.length);

        if (rms > 0.12) loudFrames += 1;
        else loudFrames = Math.max(0, loudFrames - 1);

        if (loudFrames > 7) {
          stop();
          context.close();
          setStatus("done");
          onBlow();
          return;
        }

        rafRef.current = requestAnimationFrame(detect);
      };

      detect();
    } catch {
      setStatus("denied");
    }
  }, [onBlow, stop]);

  useEffect(() => stop, [stop]);

  return { status, start };
}

export default function App() {
  const [stage, setStage] = useState("gifts");
  const [giftLevel, setGiftLevel] = useState(0);
  const [opening, setOpening] = useState(false);
  const [candlesOff, setCandlesOff] = useState(false);
  const [showFallback, setShowFallback] = useState(false);

  const blowOutCandles = useCallback(() => {
    setCandlesOff(true);
    setTimeout(() => setStage("message"), 1100);
  }, []);

  const { status, start } = useBlowDetection(blowOutCandles);

  const openGift = () => {
    if (opening) return;
    setOpening(true);

    setTimeout(() => {
      if (giftLevel + 1 >= GIFT_COUNT) {
        setStage("cake");
      } else {
        setGiftLevel((value) => value + 1);
      }
      setOpening(false);
    }, 750);
  };

  const startBlow = async () => {
    setShowFallback(false);
    await start();
    setTimeout(() => {
      if (status !== "listening") setShowFallback(true);
    }, 900);
  };

  useEffect(() => {
    if (stage === "cake") {
      const timer = setTimeout(() => setShowFallback(true), 4500);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  return (
    <main className={`app app-${stage}`}>
      <StarField />
      <FloatingSparkles />

      {stage === "gifts" && (
        <div className={`gift-screen ${opening ? "is-opening" : ""}`}>
          <header className="intro">
            <p className="mini-title">A little surprise for you</p>
            <h1>Mở từng món quà nhé <span>🎁</span></h1>
            <p>Có một bất ngờ đang chờ bạn ở chiếc hộp cuối cùng...</p>
          </header>

          <div className="gift-stage">
            <div className="gift-number">{giftLevel + 1} / {GIFT_COUNT}</div>
            <GiftBox level={giftLevel} onOpen={openGift} />
          </div>

          <p className="bottom-tip">Bấm vào hộp quà để tiếp tục</p>
        </div>
      )}

      {stage === "cake" && (
        <div className="cake-screen">
          <p className="mini-title">Surprise! 🎉</p>
          <h1>Một chiếc bánh dành cho bạn</h1>
          <Cake candlesOff={candlesOff} />
          {!candlesOff && (
            <>
              <p className="blow-text">
                {status === "listening" ? "Hãy thổi thật mạnh vào micro... 💨" : "Ước một điều rồi thổi nến nhé ✨"}
              </p>
              <button className="blow-button" onClick={startBlow}>
                🎙️ {status === "listening" ? "Đang lắng nghe..." : "Thổi nến"}
              </button>
              {(status === "denied" || status === "unsupported" || showFallback) && (
                <button className="fallback-button" onClick={blowOutCandles}>
                  Không dùng micro — tắt nến ✨
                </button>
              )}
              <p className="privacy-note">Micro chỉ được dùng để phát hiện âm thanh thổi nến.</p>
            </>
          )}
        </div>
      )}

      {stage === "message" && (
        <div className="final-screen">
          <Confetti />
          <Cake candlesOff />
          <BirthdayMessage />
          <button className="replay-button" onClick={() => {
            setStage("gifts");
            setGiftLevel(0);
            setCandlesOff(false);
            setShowFallback(false);
          }}>
            🎁 Mở lại từ đầu
          </button>
        </div>
      )}
    </main>
  );
}
