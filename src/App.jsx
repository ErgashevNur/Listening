import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTelegram } from "@fortawesome/free-brands-svg-icons";

export default function App() {
  const [currentPart, setCurrentPart] = useState(1);
  const [answers, setAnswers] = useState({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // seconds
  const totalTime = 29 * 60 + 20; // 29:20
  const speedOptions = [0.5, 1, 1.5, 2];
  const [speedIdx, setSpeedIdx] = useState(1); // default 1x
  const [showModal, setShowModal] = useState(false);
  const timerRef = useRef(null);
  const audioRef = useRef(null);

  const [openPart, setOpenPart] = useState(null);

  // Savol raqamlari (masalan 40 ta)
  const questionNums = Array.from({ length: 40 }, (_, i) => i + 1);

  // Javob berilganini tekshiradigan funksiya
  const isAnswered = (n) => {
    const val = answers[n];
    return val !== undefined && val !== null && String(val).trim() !== "";
  };

  // Part bo'yicha savollarni ajratish
  const getQuestionsForPart = (p) => {
    const perPart = 10; // har partga 10 savoldan
    const start = (p - 1) * perPart + 1;
    const end = p * perPart;
    return questionNums.filter((n) => n >= start && n <= end);
  };

  // Part tugmasi bosilganda
  const switchPart = (p) => {
    setCurrentPart(p);
    setOpenPart(p); // faqat shu part ochiladi
  };

  // Start/stop pseudo-audio playback
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime((t) => {
          if (t + 0.5 * speedOptions[speedIdx] >= totalTime) {
            clearInterval(timerRef.current);
            setIsPlaying(false);
            return totalTime;
          }
          return Math.min(totalTime, t + 0.5 * speedOptions[speedIdx]);
        });
      }, 500);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying, speedIdx]);

  // Audio boshqarish
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.playbackRate = speedOptions[speedIdx];

    if (isPlaying) {
      audio.play();
    } else {
      audio.pause();
    }
  }, [isPlaying, speedIdx]);

  // Audio vaqtini kuzatish
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    audio.addEventListener("timeupdate", onTimeUpdate);
    return () => audio.removeEventListener("timeupdate", onTimeUpdate);
  }, []);

  // Helpers
  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const togglePlay = () => setIsPlaying((p) => !p);
  const toggleSpeed = () => {
    setSpeedIdx((idx) => (idx + 1) % speedOptions.length);
  };

  // Seek funksiyasi
  const seek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, x / rect.width));
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = pct * audio.duration;
      setCurrentTime(audio.currentTime);
    }
  };

  // Javobni input/select/radio dan olish uchun funksiya
  const handleInput = (q, value) => {
    setAnswers((prev) => ({ ...prev, [q]: value }));
    console.log(q, value);
  };

  const handleMultipleChoice = (questionNum, option) => {
    setAnswers((prev) => {
      const currentAnswers = prev[`multi${questionNum}`] || [];
      const isSelected = currentAnswers.includes(option);

      let newArr;
      if (isSelected) {
        newArr = currentAnswers.filter((a) => a !== option);
      } else if (currentAnswers.length < 2) {
        newArr = [...currentAnswers, option];
      } else {
        return prev;
      }

      const updated = { ...prev, [`multi${questionNum}`]: newArr };
      updated[questionNum] = newArr[0] || "";
      updated[questionNum + 1] = newArr[1] || "";
      return updated;
    });
  };

  // To'g'ri javoblar Cambridge 18 Test 1 uchun
  const correctAnswers = {
    1: "training",
    2: "discount",
    3: "taxi",
    4: "service",
    5: "english",
    6: "wivenhoe",
    7: "equipment",
    8: "9.75",
    9: "deliveries",
    10: "sunday",
    11: "b",
    12: "e",
    13: "b",
    14: "c", // First correct answer for 13-14
    15: "g", // Second correct answer for 13-14
    16: "c",
    17: "d",
    18: "b",
    19: "h",
    20: "a",
    21: "c",
    22: "a",
    23: "b",
    24: "b",
    25: "a",
    26: "b",
    27: "d", // Example, adjust based on actual
    28: "a",
    29: "c",
    30: "f",
    31: "convenient",
    32: "suits",
    33: "tailor",
    34: "professions",
    35: "visible",
    36: "string",
    37: "waist",
    38: "perfume",
    39: "image",
    40: "handbag",
  };

  // Listening score board
  const scoreBoard = [
    { min: 39, max: 40, band: 9 },
    { min: 36, max: 38, band: 8.5 },
    { min: 35, max: 35, band: 8 },
    { min: 32, max: 34, band: 7.5 },
    { min: 30, max: 31, band: 7 },
    { min: 26, max: 29, band: 6.5 },
    { min: 23, max: 25, band: 6 },
    { min: 18, max: 22, band: 5.5 },
    { min: 16, max: 17, band: 5 },
    { min: 13, max: 15, band: 4.5 },
    { min: 11, max: 12, band: 4 },
    { min: 9, max: 10, band: 3.5 },
    { min: 7, max: 8, band: 3 },
    { min: 6, max: 6, band: 2.5 },
  ];

  const places = [
    { id: 15, name: "School" },
    { id: 16, name: "Sports centre" },
    { id: 17, name: "Clinic" },
    { id: 18, name: "Community centre" },
    { id: 19, name: "Supermarket" },
    { id: 20, name: "Playground" },
  ];

  const places3 = [
    { id: 27, name: "Iceland" },
    { id: 28, name: "Egypt" },
    { id: 29, name: "UK" },
    { id: 30, name: "USA" },
  ];

  // Javoblarni tekshirish va natija hisoblash
  function checkResults() {
    let correct = 0;
    let wrongList = [];

    const multiplePairs = [
      [11, 12],
      [13, 14],
      [25, 26],
    ];

    const handled = new Set();

    multiplePairs.forEach((pair) => {
      const userLetters = [answers[pair[0]], answers[pair[1]]]
        .filter((v) => v)
        .map((v) => String(v).trim().toLowerCase());

      const correctLetters = [
        correctAnswers[pair[0]],
        correctAnswers[pair[1]],
      ].map((v) => String(v).trim().toLowerCase());

      const matching = userLetters.filter((u) =>
        correctLetters.includes(u)
      ).length;
      correct += matching;

      if (matching < 2) {
        pair.forEach((num) => {
          wrongList.push({
            num,
            user: answers[num] || "",
            correct: correctAnswers[num],
          });
        });
      }

      pair.forEach((num) => handled.add(num));
    });

    for (let i = 1; i <= 40; i++) {
      if (handled.has(i)) continue;

      let userAns = answers[i];
      let correctAns = correctAnswers[i];

      let userStr = String(userAns || "")
        .trim()
        .toLowerCase();
      let correctStr = String(correctAns || "")
        .trim()
        .toLowerCase();
      if (userStr === correctStr) {
        correct++;
      } else {
        wrongList.push({
          num: i,
          user: userAns || "",
          correct: correctAns,
        });
      }
    }

    // Band score hisoblash
    let band =
      scoreBoard.find((row) => correct >= row.min && correct <= row.max)
        ?.band || 0;
    return { correct, wrongList, band };
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 font-sans">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <h1 className="text-blue-600 text-lg font-medium">
          <a
            href="https://t.me/CD_Cambridge_Materials"
            target="_blank"
            rel="noopener noreferrer"
            className="flex gap-2 items-center"
          >
            <FontAwesomeIcon icon={faTelegram} />
            CD Cambridge Material
          </a>
        </h1>
      </header>

      <main
        className="max-w-4xl bg-white shadow-sm"
        style={{
          maxHeight: "calc(100vh - 140px)",
          overflowY: "auto",
          paddingBottom: "8rem",
        }}
      >
        {/* Audio player */}
        <div className="flex items-center gap-4 p-4 bg-gray-50 border-b border-gray-200">
          <audio
            ref={audioRef}
            src="/listening-audio.mp3"
            preload="auto"
            style={{ display: "none" }}
          />
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white bg-opacity-80 border border-gray-300 shadow transition hover:bg-opacity-100"
            style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
          >
            {isPlaying ? (
              <svg width="24" height="24" fill="none">
                <rect x="6" y="5" width="4" height="14" rx="2" fill="#222" />
                <rect x="14" y="5" width="4" height="14" rx="2" fill="#222" />
              </svg>
            ) : (
              <svg width="24" height="24" fill="none">
                <polygon points="7,5 19,12 7,19" fill="#222" />
              </svg>
            )}
          </button>
          <div className="text-sm text-gray-600 w-14">
            {audioRef.current && audioRef.current.duration
              ? formatTime(audioRef.current.currentTime)
              : formatTime(currentTime)}
          </div>
          <div
            className="flex-1 h-2 bg-gray-200 rounded-full cursor-pointer"
            onClick={seek}
          >
            <div
              className="h-full bg-blue-600 rounded-full"
              style={{
                width: `${
                  audioRef.current && audioRef.current.duration
                    ? (audioRef.current.currentTime /
                        audioRef.current.duration) *
                      100
                    : (currentTime / totalTime) * 100
                }%`,
              }}
            />
          </div>
          <div className="text-sm text-gray-600 w-14 text-right">
            {audioRef.current && audioRef.current.duration
              ? formatTime(audioRef.current.duration)
              : formatTime(totalTime)}
          </div>
          <select
            value={speedOptions[speedIdx]}
            onChange={(e) => {
              const idx = speedOptions.findIndex(
                (v) => String(v) === e.target.value
              );
              setSpeedIdx(idx);
            }}
            className="text-sm px-3 py-1 border border-gray-200 rounded-md bg-white w-20"
          >
            {speedOptions.map((v) => (
              <option key={v} value={v}>
                {v}x
              </option>
            ))}
          </select>
        </div>

        {/* PARTS */}
        <div className="p-5">
          {/* Part 1 */}
          <section className={`${currentPart === 1 ? "" : "hidden"} w-full`}>
            <div className="max-w-4xl mx-auto p-6 bg-white">
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                  PART 1 - Questions 1-10
                </h1>
                <h2 className="text-lg font-semibold text-gray-700 mb-4">
                  Questions 1-5
                </h2>
                <p className="text-gray-600 mb-2">Complete the notes below.</p>
                <p className="text-gray-600 mb-6">
                  <strong>Write ONE WORD ONLY for each answer.</strong>
                </p>
              </div>

              {/* Question 1-5 Section */}
              <div className="space-y-6">
                <div className="border-2 border-gray-300 p-6 rounded-lg">
                  <h3 className="text-xl font-bold text-center text-gray-800 mb-6">
                    Working at Milo's Restaurants
                  </h3>

                  <div className="space-y-6">
                    {/* Benefits Section */}
                    <div>
                      <h4 className="text-lg font-semibold text-gray-700 mb-4">
                        Benefits
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-4">
                          <span className="font-medium">• 1</span>

                          <input
                            type="text"
                            value={answers[1]}
                            onChange={(e) => handleInput(1, e.target.value)}
                            className="w-32 px-2 border border-gray-500 rounded focus:outline-none focus:border-blue-500"
                          />
                          <span className="text-gray-800 text-lg">
                            provided for all staff
                          </span>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-medium">• 2</span>

                          <input
                            type="text"
                            value={answers[2]}
                            onChange={(e) => handleInput(2, e.target.value)}
                            className="w-32 px-2 border border-gray-500 rounded focus:outline-none focus:border-blue-500"
                          />
                          <span className="text-gray-800 text-lg">
                            during weekdays at all Milo's Restaurants
                          </span>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-medium">• 3</span>

                          <input
                            type="text"
                            value={answers[3]}
                            onChange={(e) => handleInput(3, e.target.value)}
                            className="w-32 px-2 border border-gray-500 rounded focus:outline-none focus:border-blue-500"
                          />
                          <span className="text-gray-800 text-lg">
                            provided after midnight
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Person Specification Section */}
                    <div>
                      <h4 className="text-lg font-bold text-gray-800 mb-4">
                        Person specification
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <span className="text-gray-800 text-lg">
                            • must be prepared to work well in a team
                          </span>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-gray-800 text-lg">
                            • must care about maintaining a high standard of 4
                          </span>

                          <input
                            type="text"
                            value={answers[4]}
                            onChange={(e) => handleInput(4, e.target.value)}
                            className="w-32 px-2 border border-gray-500 rounded focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-gray-800 text-lg">
                            • must have a qualification in 5
                          </span>

                          <input
                            type="text"
                            value={answers[5]}
                            onChange={(e) => handleInput(5, e.target.value)}
                            className="w-32 px-2 border border-gray-500 rounded focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Questions 6-10 Section */}
              <div className="mt-8">
                <h2 className="text-lg font-bold text-gray-700 mb-4">
                  Questions 6-10
                </h2>
                <p className="text-gray-600 mb-2">Complete the table below.</p>
                <p className="text-gray-600 mb-6">
                  <strong>
                    Write ONE WORD AND/OR A NUMBER for each answer.
                  </strong>
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full border-2 border-gray-300 bg-white">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 p-3 text-left font-semibold">
                          Location
                        </th>
                        <th className="border border-gray-300 p-3 text-left font-semibold">
                          Job title
                        </th>
                        <th className="border border-gray-300 p-3 text-left font-semibold">
                          Responsibilities include
                        </th>
                        <th className="border border-gray-300 p-3 text-left font-semibold">
                          Pay and conditions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="align-top">
                        <td className="border border-gray-300 text-md p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">6</span>

                            <input
                              type="text"
                              value={answers[6]}
                              onChange={(e) => handleInput(6, e.target.value)}
                              className="w-20 px-1 border border-gray-500 rounded text-sm focus:outline-none focus:border-blue-500"
                              placeholder=""
                            />
                            <span className="text-gray-800">Street</span>
                          </div>
                        </td>

                        <td className="border border-gray-300 text-md p-3">
                          Breakfast supervisor
                        </td>

                        <td className="border border-gray-300 p-3">
                          <div className="space-y-2 text-md">
                            <div>Checking portions, etc. are correct</div>
                            <br />
                            <div className="flex items-center gap-2">
                              <span>Making sure</span>
                              <span className="font-medium">7</span>

                              <input
                                type="text"
                                value={answers[7]}
                                onChange={(e) => handleInput(7, e.target.value)}
                                className="w-16 px-1 border border-gray-500 rounded text-sm focus:outline-none focus:border-blue-500"
                                placeholder=""
                              />
                              <span>is clean</span>
                            </div>
                          </div>
                        </td>

                        <td className="border border-gray-300 p-3">
                          <div className="space-y-2 text-sm">
                            <div className="flex flex-col gap-2">
                              <span>Starting salary</span>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold">8 £</span>

                                <input
                                  type="text"
                                  value={answers[8]}
                                  onChange={(e) =>
                                    handleInput(8, e.target.value)
                                  }
                                  className="w-16 px-1 border border-gray-500 rounded text-sm focus:outline-none focus:border-blue-500"
                                  placeholder=""
                                />
                                <span>per hour</span>
                              </div>
                            </div>
                            <br />
                            <div>Start work at 5.30 a.m.</div>
                          </div>
                        </td>
                      </tr>

                      <tr className="align-top">
                        <td className="border border-gray-300 text-md p-3">
                          City Road
                        </td>

                        <td className="border border-gray-300 text-md p-3">
                          Junior chef
                        </td>

                        <td className="border border-gray-300 p-3">
                          <div className="space-y-2 text-md">
                            <div>Supporting senior chefs</div>

                            <div className="flex flex-col gap-2">
                              <span>Maintaining stock and organising</span>

                              <div className="flex items-center gap-2">
                                <span className="font-medium">9</span>
                                <input
                                  type="text"
                                  value={answers[9]}
                                  onChange={(e) =>
                                    handleInput(9, e.target.value)
                                  }
                                  className="w-16 px-1 border border-gray-500 rounded text-sm focus:outline-none focus:border-blue-500"
                                  placeholder=""
                                />
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="border border-gray-300 p-3">
                          <div className="space-y-2 text-md">
                            <div>Annual salary £23,000</div>
                            <div className="flex flex-col gap-2">
                              <span>No work on a</span>

                              <div className="flex gap-2 items-center">
                                <span className="">10</span>

                                <input
                                  type="text"
                                  value={answers[10]}
                                  onChange={(e) =>
                                    handleInput(10, e.target.value)
                                  }
                                  className="w-16 px-1 border border-gray-500 rounded text-sm focus:outline-none focus:border-blue-500"
                                  placeholder=""
                                />
                                <span>once a</span>
                              </div>
                              <span>month</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* Part 2 */}
          <section className={`${currentPart === 2 ? "" : "hidden"}`}>
            <div className="mt-12 border-t-2 border-gray-300 pt-8">
              <h1 className="text-2xl font-bold text-gray-800 mb-6">
                PART 2 - Questions 11-20
              </h1>

              {/* Questions 11 and 12 */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                  Questions 11 and 12
                </h3>
                <p className="text-gray-600 mb-4">
                  <em>Choose TWO letters, A-E</em>
                </p>

                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <p className="font-medium mb-4">
                    What are the <strong>TWO</strong> main reasons why this site
                    has been chosen for the housing development?
                  </p>

                  <div className="space-y-2">
                    {[
                      {
                        key: "A",
                        text: "It has suitable geographical features.",
                      },
                      {
                        key: "B",
                        text: "There is easy access to local facilities.",
                      },
                      {
                        key: "C",
                        text: "It has good connections with the airport.",
                      },
                      {
                        key: "D",
                        text: "The land is of little agricultural value.",
                      },
                      { key: "E", text: "It will be convenient for workers." },
                    ].map((option) => (
                      <label
                        key={option.key}
                        className="flex items-center space-x-3 cursor-pointer hover:bg-white p-2 rounded"
                      >
                        <input
                          type="checkbox"
                          checked={(answers[`multi11`] || []).includes(
                            option.key
                          )}
                          onChange={() => handleMultipleChoice(11, option.key)}
                          className="w-4 h-4 text-blue-600"
                          disabled={
                            (answers[`multi11`] || []).length >= 2 &&
                            !(answers[`multi11`] || []).includes(option.key)
                          }
                        />
                        {/* <span className="font-medium text-gray-700 mr-2">
                          {option.key}
                        </span> */}
                        <span className="text-gray-700">{option.text}</span>
                      </label>
                    ))}
                  </div>

                  <div className="mt-4 text-sm text-gray-600">
                    <strong>Questions 11 & 12 Selected:</strong>{" "}
                    {answers[11] && answers[12]
                      ? `${answers[11]}, ${answers[12]}`
                      : answers[11] || answers[12] || "None"}
                  </div>
                </div>
              </div>

              {/* Questions 13 and 14 */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                  Questions 13 and 14
                </h3>
                <p className="text-gray-600 mb-4">
                  <em>Choose TWO letters, A-E.</em>
                </p>

                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <p className="font-medium mb-4">
                    Which <strong>TWO</strong> aspects of the planned housing
                    development have people given positive feedback about?
                  </p>

                  <div className="space-y-2">
                    {[
                      { key: "A", text: "the facilities for cyclists" },
                      { key: "B", text: "the impact on the environment" },
                      {
                        key: "C",
                        text: "the encouragement of good relations between residents",
                      },
                      {
                        key: "D",
                        text: "the low cost of all the accommodation",
                      },
                      { key: "E", text: "the rural location" },
                    ].map((option) => (
                      <label
                        key={option.key}
                        className="flex items-center space-x-3 cursor-pointer hover:bg-white p-2 rounded"
                      >
                        <input
                          type="checkbox"
                          checked={(answers[`multi13`] || []).includes(
                            option.key
                          )}
                          onChange={() => handleMultipleChoice(13, option.key)}
                          className="w-4 h-4 text-blue-600"
                          disabled={
                            (answers[`multi13`] || []).length >= 2 &&
                            !(answers[`multi13`] || []).includes(option.key)
                          }
                        />
                        {/* <span className="font-medium text-gray-700 mr-2">
                          {option.key}
                        </span> */}
                        <span className="text-gray-700">{option.text}</span>
                      </label>
                    ))}
                  </div>

                  <div className="mt-4 text-sm text-gray-600">
                    <strong>Questions 13 & 14 Selected:</strong>{" "}
                    {answers[13] && answers[14]
                      ? `${answers[13]}, ${answers[14]}`
                      : answers[13] || answers[14] || "None"}
                  </div>
                </div>
              </div>

              {/* Question 15 and 20 */}
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                  Questions 15 and 20
                </h3>
                <p className="text-gray-600 mb-4">
                  <em>Label the map below</em>
                </p>
                <p className="text-gray-600 mb-4">
                  <em>
                    Write the correct letter,
                    <strong>A - I</strong>, next to Question 15-20
                  </em>
                </p>

                <div>
                  <img src="/15-20.png" alt="" />
                  <br />
                  <div style={{ fontFamily: "Arial", margin: "20px" }}>
                    <table style={{ borderCollapse: "collapse" }}>
                      <tbody>
                        {places.map((place) => (
                          <tr key={place.id}>
                            <td style={{ padding: "5px 10px" }}>{place.id}</td>
                            <td style={{ padding: "5px 10px" }}>
                              {place.name}
                            </td>
                            <td style={{ padding: "5px 10px" }}>
                              <select
                                value={answers[place.id] || ""}
                                onChange={(e) =>
                                  handleInput(place.id, e.target.value)
                                }
                                className="px-2 py-0.5 border border-gray-400 rounded bg-white"
                              >
                                <option value="">Select</option>
                                <option>A</option>
                                <option>B</option>
                                <option>C</option>
                                <option>D</option>
                                <option>E</option>
                                <option>F</option>
                                <option>G</option>
                                <option>H</option>
                                <option>I</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Part 3 */}
          <section className={`${currentPart === 3 ? "" : "hidden"}`}>
            <div className="container mx-auto p-4 font-sans">
              <h1 className="text-xl font-bold mb-4">PART 3 Questions 21-30</h1>

              <div className="mb-6">
                <h2 className="font-bold">Questions 21-24</h2>
                <p>Choose the correct option.</p>

                <div className="mt-4">
                  <p className="font-semibold">
                    21 Why do the students think the Laki eruption of 1783 is so
                    important?
                  </p>
                  <div className="pl-8 mt-2">
                    <label className="block">
                      <input
                        type="radio"
                        name="q21"
                        value="A"
                        onChange={(e) => handleInput(21, e.target.value)}
                      />{" "}
                      It was the most severe eruption in modern times.
                    </label>
                    <label className="block">
                      <input
                        type="radio"
                        name="q21"
                        value="B"
                        onChange={(e) => handleInput(21, e.target.value)}
                      />{" "}
                      It led to the formal study of volcanoes.
                    </label>
                    <label className="block">
                      <input
                        type="radio"
                        name="q21"
                        value="C"
                        onChange={(e) => handleInput(21, e.target.value)}
                      />{" "}
                      It had a profound effect on society.
                    </label>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="font-semibold">
                    22 What surprised Adam about observations made at the time?
                  </p>
                  <div className="pl-8 mt-2">
                    <label className="block">
                      <input
                        type="radio"
                        name="q22"
                        value="A"
                        onChange={(e) => handleInput(22, e.target.value)}
                      />{" "}
                      the number of places producing them
                    </label>
                    <label className="block">
                      <input
                        type="radio"
                        name="q22"
                        value="B"
                        onChange={(e) => handleInput(22, e.target.value)}
                      />{" "}
                      the contradictions in them
                    </label>
                    <label className="block">
                      <input
                        type="radio"
                        name="q22"
                        value="C"
                        onChange={(e) => handleInput(22, e.target.value)}
                      />{" "}
                      the lack of scientific data to support them
                    </label>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="font-semibold">
                    23 According to Michelle, what did the contemporary sources
                    say about the Laki haze?
                  </p>
                  <div className="pl-8 mt-2">
                    <label className="block">
                      <input
                        type="radio"
                        name="q23"
                        value="A"
                        onChange={(e) => handleInput(23, e.target.value)}
                      />{" "}
                      People thought it was similar to ordinary fog.
                    </label>
                    <label className="block">
                      <input
                        type="radio"
                        name="q23"
                        value="B"
                        onChange={(e) => handleInput(23, e.target.value)}
                      />{" "}
                      It was associated with health issues.
                    </label>
                    <label className="block">
                      <input
                        type="radio"
                        name="q23"
                        value="C"
                        onChange={(e) => handleInput(23, e.target.value)}
                      />{" "}
                      It completely blocked out the sun for weeks.
                    </label>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="font-semibold">
                    24 Adam corrects Michelle when she claims that Benjamin
                    Franklin
                  </p>
                  <div className="pl-8 mt-2">
                    <label className="block">
                      <input
                        type="radio"
                        name="q24"
                        value="A"
                        onChange={(e) => handleInput(24, e.target.value)}
                      />{" "}
                      came to the wrong conclusion about the cause of the haze.
                    </label>
                    <label className="block">
                      <input
                        type="radio"
                        name="q24"
                        value="B"
                        onChange={(e) => handleInput(24, e.target.value)}
                      />{" "}
                      was the first to identify the reason for the haze.
                    </label>
                    <label className="block">
                      <input
                        type="radio"
                        name="q24"
                        value="C"
                        onChange={(e) => handleInput(24, e.target.value)}
                      />{" "}
                      supported the opinions of other observers about the haze.
                    </label>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="font-bold">Questions 25 and 26</h2>
                <p>Choose TWO options.</p>
                <p className="font-semibold">
                  Which TWO issues following the Laki eruption surprised the
                  students?
                </p>
                <div className="space-y-2">
                  {[
                    { key: "A", text: "how widespread the effects were" },
                    { key: "B", text: "how long-lasting the effects were" },
                    { key: "C", text: "the number of deaths it caused" },
                    {
                      key: "D",
                      text: "the speed at which the volcanic ash cloud spread",
                    },
                    { key: "E", text: "how people ignored the warning signs" },
                  ].map((option) => (
                    <label
                      key={option.key}
                      className="flex items-center space-x-3 cursor-pointer hover:bg-white p-2 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={(answers[`multi25`] || []).includes(
                          option.key
                        )}
                        onChange={() => handleMultipleChoice(25, option.key)}
                        className="w-4 h-4 text-blue-600"
                        disabled={
                          (answers[`multi25`] || []).length >= 2 &&
                          !(answers[`multi25`] || []).includes(option.key)
                        }
                      />
                      {/* <span className="font-medium text-gray-700 mr-2">
                        {option.key}
                      </span> */}
                      <span className="text-gray-700">{option.text}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-4 text-sm text-gray-600">
                  <strong>Questions 25 & 26 Selected:</strong>{" "}
                  {answers[25] && answers[26]
                    ? `${answers[25]}, ${answers[26]}`
                    : answers[25] || answers[26] || "None"}
                </div>
              </div>

              <div className="mb-6">
                <h2 className="font-bold">Questions 27-30</h2>
                <p>
                  What comment do the students make about the impact of the Laki
                  eruption on the following countries?
                </p>
                <p>
                  Choose FOUR answers from the box and write the correct letter,
                  A-F, next to Questions 27-30.
                </p>

                <div className="mt-4 border border-gray-300 p-4">
                  <h3 className="font-bold mb-2">Comments</h3>
                  <ul className="list-none">
                    <li className="mb-1">
                      {/* <span className="font-bold">A</span> */}
                      This country suffered the most severe loss of life.
                    </li>
                    <li className="mb-1">
                      {/* <span className="font-bold">B</span> */}
                      The impact on agriculture was predictable.
                    </li>
                    <li className="mb-1">
                      {/* <span className="font-bold">C</span> */}
                      There was a significant increase in deaths of young
                      people.
                    </li>
                    <li className="mb-1">
                      {/* <span className="font-bold">D</span> */}
                      Animals suffered from a sickness.
                    </li>
                    <li className="mb-1">
                      {/* <span className="font-bold">E</span> */}
                      This country saw the highest rise in food prices in the
                      world.
                    </li>
                    <li className="mb-1">
                      {/* <span className="font-bold">F</span> */}
                      It caused a particularly harsh winter.
                    </li>
                  </ul>
                </div>

                <div className="mt-4">
                  <h3 className="font-bold mb-2">Countries</h3>
                  <div style={{ fontFamily: "Arial", margin: "20px" }}>
                    <table style={{ borderCollapse: "collapse" }}>
                      <tbody>
                        {places3.map((place) => (
                          <tr key={place.id}>
                            <td style={{ padding: "5px 10px" }}>{place.id}</td>
                            <td style={{ padding: "5px 10px" }}>
                              {place.name}
                            </td>
                            <td style={{ padding: "5px 10px" }}>
                              <select
                                value={answers[place.id] || ""}
                                onChange={(e) =>
                                  handleInput(place.id, e.target.value)
                                }
                                className="px-2 py-0.5 border border-gray-400 rounded bg-white"
                              >
                                <option value="">Select</option>
                                <option>A</option>
                                <option>B</option>
                                <option>C</option>
                                <option>D</option>
                                <option>E</option>
                                <option>F</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Part 4 */}
          <section className={`${currentPart === 4 ? "" : "hidden"}`}>
            <div className="container mx-auto p-4 font-sans">
              <h1 className="text-xl font-bold mb-4">PART 4 Questions 31-40</h1>
              <p className="mb-2">Complete the notes below.</p>
              <p className="mb-4">Write ONE WORD ONLY for each answer.</p>

              <div className="border border-black p-4">
                <h2 className="font-bold text-lg mb-2">Pockets</h2>

                <div className="mb-4">
                  <h3 className="font-semibold">
                    Reason for choice of subject
                  </h3>
                  <ul className="list-disc pl-5">
                    <li>
                      They are{" "}
                      <input
                        type="text"
                        value={answers[31]}
                        onChange={(e) => handleInput(31, e.target.value)}
                        className="border border-black px-3 w-20 rounded-md inline-block"
                        placeholder="31"
                      />{" "}
                      but can be overlooked by consumers and designers.
                    </li>
                  </ul>
                </div>

                <div className="mb-4">
                  <h3 className="font-semibold">Pockets in men’s clothes</h3>
                  <ul className="list-disc pl-5">
                    <li>
                      Men started to wear{" "}
                      <input
                        type="text"
                        value={answers[32]}
                        onChange={(e) => handleInput(32, e.target.value)}
                        className="border border-black px-3 w-20 rounded-md inline-block"
                        placeholder="32"
                      />{" "}
                      in the 18th century.
                    </li>
                    <li>
                      A{" "}
                      <input
                        type="text"
                        value={answers[33]}
                        onChange={(e) => handleInput(33, e.target.value)}
                        className="border border-black px-3 w-20 rounded-md inline-block"
                        placeholder="33"
                      />{" "}
                      sewed pockets into the lining of the garments.
                    </li>
                    <li>The wearer could use the pockets for small items.</li>
                    <li>
                      Bigger pockets might be made for men who belonged to a
                      certain type of{" "}
                      <input
                        type="text"
                        value={answers[34]}
                        onChange={(e) => handleInput(34, e.target.value)}
                        className="border border-black px-3 rounded-md w-20 inline-block"
                        placeholder="34"
                      />
                      .
                    </li>
                  </ul>
                </div>

                <div className="mb-4">
                  <h3 className="font-semibold">Pockets in women’s clothes</h3>
                  <ul className="list-disc pl-5 gap-3 flex flex-col">
                    <li>
                      Women’s pockets were less{" "}
                      <input
                        type="text"
                        value={answers[35]}
                        onChange={(e) => handleInput(35, e.target.value)}
                        className="border border-black px-3 rounded-md w-20 inline-block"
                        placeholder="35"
                      />{" "}
                      than men’s.
                    </li>
                    <li>Women were very concerned about pickpockets.</li>
                    <li>
                      Pockets were produced in pairs using{" "}
                      <input
                        type="text"
                        value={answers[36]}
                        onChange={(e) => handleInput(36, e.target.value)}
                        className="border border-black px-3 w-20 rounded-md inline-block"
                        placeholder="36"
                      />{" "}
                      to link them together.
                    </li>
                    <li>
                      Pockets hung from the women’s{" "}
                      <input
                        type="text"
                        value={answers[37]}
                        onChange={(e) => handleInput(37, e.target.value)}
                        className="border border-black px-3 w-20 rounded-md inline-block"
                        placeholder="37"
                      />{" "}
                      under skirts and petticoats.
                    </li>
                    <li>
                      Items such as{" "}
                      <input
                        type="text"
                        value={answers[38]}
                        onChange={(e) => handleInput(38, e.target.value)}
                        className="border border-black px-3 w-20 rounded-md inline-block"
                        placeholder="38"
                      />{" "}
                      could be reached through a gap in the material.
                    </li>
                    <li>
                      Pockets, of various sizes, stayed inside clothing for many
                      decades.
                    </li>
                    <li>
                      When dresses changed shape, hidden pockets had a negative
                      effect on the{" "}
                      <input
                        type="text"
                        value={answers[39]}
                        onChange={(e) => handleInput(39, e.target.value)}
                        className="border border-black px-3 w-20 rounded-md inline-block"
                        placeholder="39"
                      />{" "}
                      of women.
                    </li>
                    <li>
                      Bags called ‘pouches’ became popular, before women carried
                      a{" "}
                      <input
                        type="text"
                        value={answers[40]}
                        onChange={(e) => handleInput(40, e.target.value)}
                        className="border border-black px-3 w-20 rounded-md inline-block"
                        placeholder="40"
                      />
                      .
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-opacity-10 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-lg w-full">
            <h2 className="text-xl font-bold mb-4">Natijalar</h2>
            {(() => {
              const { correct, wrongList, band } = checkResults();
              return (
                <>
                  <div className="mb-2 text-lg">
                    To'g'ri javoblar:{" "}
                    <span className="font-bold">{correct}/40</span>
                  </div>
                  <div className="mb-2 text-lg">
                    Listening Band Score:{" "}
                    <span className="font-bold">{band}</span>
                  </div>
                  {wrongList.length > 0 && (
                    <div className="mb-2">
                      <div className="font-semibold mb-1">Xato javoblar:</div>
                      <div className="max-h-40 overflow-y-auto text-sm">
                        {wrongList.map((w) => (
                          <div key={w.num} className="mb-1">
                            <p>
                              <span className="font-bold">{w.num}.</span>{" "}
                              Sizning javobingiz:{" "}
                              <span className="text-red-600">
                                {w.user || <i>bo'sh</i>}
                              </span>
                            </p>
                            <p>
                              To'g'ri javob:{" "}
                              <span className="text-green-600">
                                {w.correct}
                              </span>
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
            <button
              onClick={() => setShowModal(false)}
              className="mt-6 bg-red-500 text-white px-4 py-2 rounded"
            >
              Yopish
            </button>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 flex flex-col gap-4 shadow-lg z-50">
        <div className="flex flex-wrap justify-between gap-4 border-b border-gray-100 pb-2">
          <div className="flex flex-wrap gap-4 border-gray-100 pb-2">
            {[1, 2, 3, 4].map((p) => (
              <div key={p} className="flex items-center gap-2">
                <button
                  onClick={() => switchPart(p)}
                  className={`px-4 py-2 rounded-t-lg font-medium ${
                    currentPart === p
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-blue-50"
                  }`}
                >
                  Part {p}
                </button>
                {openPart === p && (
                  <div className="flex flex-nowrap overflow-x-auto gap-1 max-w-xs py-1">
                    {getQuestionsForPart(p).map((n) => (
                      <button
                        key={n}
                        onClick={() => {
                          const el = document.querySelector(
                            `[data-q='q-${n}']`
                          );
                          if (el) el.focus();
                        }}
                        className={`w-6 h-6 rounded-md text-xs font-semibold border transition-all
          ${
            isAnswered(n)
              ? "bg-green-600 text-white border-green-600"
              : "bg-white text-gray-700 border-gray-300"
          }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => currentPart > 1 && switchPart(currentPart - 1)}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"
            >
              <ChevronLeft size={24} color="black" />
            </button>
            <button
              onClick={() => currentPart < 4 && switchPart(currentPart + 1)}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"
            >
              <ChevronRight size={24} color="black" />
            </button>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-green-500 text-white px-4 py-2 rounded font-semibold"
          >
            ✓ Check Answers
          </button>
        </div>
      </div>
    </div>
  );
}
