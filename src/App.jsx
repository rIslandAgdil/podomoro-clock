import { useState, useEffect, useRef } from "react";

function App() {
  // --- STATE AWAL ---
  const [breakLength, setBreakLength] = useState(5);
  const [sessionLength, setSessionLength] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [timerLabel, setTimerLabel] = useState("Session");
  const intervalRef = useRef(null);
  const beepRef = useRef(null);

  // --- FORMAT MM:SS ---
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return (
      (minutes < 10 ? "0" + minutes : minutes) +
      ":" +
      (seconds < 10 ? "0" + seconds : seconds)
    );
  };

  // --- RESET FUNGSI ---
  const handleReset = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setBreakLength(5);
    setSessionLength(25);
    setTimeLeft(25 * 60);
    setTimerLabel("Session");

    // Reset audio
    const beep = beepRef.current;
    beep.pause();
    beep.currentTime = 0;
  };

  // --- INCREMENT/DECREMENT ---
  const changeLength = (type, action) => {
    if (isRunning) return; // tidak bisa ubah saat timer jalan

    if (type === "break") {
      if (action === "increment" && breakLength < 60)
        setBreakLength(breakLength + 1);
      else if (action === "decrement" && breakLength > 1)
        setBreakLength(breakLength - 1);
    } else if (type === "session") {
      if (action === "increment" && sessionLength < 60) {
        setSessionLength(sessionLength + 1);
        setTimeLeft((sessionLength + 1) * 60);
      } else if (action === "decrement" && sessionLength > 1) {
        setSessionLength(sessionLength - 1);
        setTimeLeft((sessionLength - 1) * 60);
      }
    }
  };

  // --- MULAI / PAUSE ---
  const handleStartStop = () => {
    if (isRunning) {
      clearInterval(intervalRef.current);
      setIsRunning(false);
    } else {
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
  };

  // --- TIMER LOGIC ---
  useEffect(() => {
    if (timeLeft < 0) {
      const beep = beepRef.current;
      beep.play();

      if (timerLabel === "Session") {
        setTimerLabel("Break");
        setTimeLeft(breakLength * 60);
      } else {
        setTimerLabel("Session");
        setTimeLeft(sessionLength * 60);
      }
    }
  }, [timeLeft]);

  // --- CLEANUP ---
  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  return (
    <div id="pomodoro">
      <h1>Pomodoro Clock</h1>

      <div className="length-controls">
        <div className="control-box">
          <h2 id="break-label">Break Length</h2>
          <div className="buttons">
            <button
              id="break-decrement"
              onClick={() => changeLength("break", "decrement")}
            >
              -
            </button>
            <span id="break-length">{breakLength}</span>
            <button
              id="break-increment"
              onClick={() => changeLength("break", "increment")}
            >
              +
            </button>
          </div>
        </div>

        <div className="control-box">
          <h2 id="session-label">Session Length</h2>
          <div className="buttons">
            <button
              id="session-decrement"
              onClick={() => changeLength("session", "decrement")}
            >
              -
            </button>
            <span id="session-length">{sessionLength}</span>
            <button
              id="session-increment"
              onClick={() => changeLength("session", "increment")}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="timer">
        <h2 id="timer-label">{timerLabel}</h2>
        <div id="time-left">{formatTime(timeLeft)}</div>
      </div>

      <div className="controls">
        <button id="start_stop" onClick={handleStartStop}>
          {isRunning ? "Pause" : "Start"}
        </button>
        <button id="reset" onClick={handleReset}>
          Reset
        </button>
      </div>

      <audio
        id="beep"
        ref={beepRef}
        src="https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
        preload="auto"
      ></audio>
    </div>
  );
}

export default App;
