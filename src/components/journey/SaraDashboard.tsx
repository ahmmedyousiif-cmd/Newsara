"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Lock, Play } from "lucide-react";

const GRADES = [
  "الأول متوسط",
  "الثاني متوسط",
  "الثالث متوسط",
] as const;

type UnitConfig = {
  number: number;
  href: string;
  active?: boolean;
  cardBg: string;
  bookPrimary: string;
  bookDark: string;
  bookSpine: string;
};

const ROW_ONE: UnitConfig[] = [
  {
    number: 1,
    href: "/unit/1",
    active: true,
    cardBg: "bg-white",
    bookPrimary: "#8B42F5",
    bookDark: "#5B1CC7",
    bookSpine: "#3E1192",
  },
  {
    number: 2,
    href: "/unit/2",
    cardBg: "bg-gradient-to-b from-[#FAF6FF] to-[#EFE5FA] border-[#E7D8F7]",
    bookPrimary: "#3B82F6",
    bookDark: "#1D4ED8",
    bookSpine: "#1E3A8A",
  },
  {
    number: 3,
    href: "/unit/3",
    cardBg: "bg-gradient-to-b from-[#FFFDF9] to-[#F7F1E7] border-[#EDE1D2]",
    bookPrimary: "#58A647",
    bookDark: "#38782B",
    bookSpine: "#26551D",
  },
  {
    number: 4,
    href: "/unit/4",
    cardBg: "bg-gradient-to-b from-[#FAF5FF] to-[#F1E6FC] border-[#E7D8F7]",
    bookPrimary: "#9D6EE6",
    bookDark: "#7142BA",
    bookSpine: "#512B8E",
  },
];

// Row 2 visual order left-to-right: Unit 8, Unit 7, Unit 6, Unit 5
const ROW_TWO: UnitConfig[] = [
  {
    number: 8,
    href: "/unit/8",
    cardBg: "bg-gradient-to-b from-[#FAF5FF] to-[#F1E6FC] border-[#E7D8F7]",
    bookPrimary: "#9666E2",
    bookDark: "#6A3BB3",
    bookSpine: "#4C2688",
  },
  {
    number: 7,
    href: "/unit/7",
    cardBg: "bg-gradient-to-b from-[#FDF9F8] to-[#F7ECEA] border-[#EEDAD7]",
    bookPrimary: "#6B955E",
    bookDark: "#496C3E",
    bookSpine: "#344E2C",
  },
  {
    number: 6,
    href: "/unit/6",
    cardBg: "bg-gradient-to-b from-[#FFFDF6] to-[#FAF0DC] border-[#F1DFBE]",
    bookPrimary: "#EDB633",
    bookDark: "#C78A17",
    bookSpine: "#99650D",
  },
  {
    number: 5,
    href: "/unit/5",
    cardBg: "bg-gradient-to-b from-[#F5FAFF] to-[#EAEFFB] border-[#DCE5F7]",
    bookPrimary: "#2BA8B6",
    bookDark: "#1A7C88",
    bookSpine: "#115861",
  },
];

export function SaraDashboard() {
  const [selectedGrade, setSelectedGrade] =
    useState<(typeof GRADES)[number]>("الأول متوسط");
  const [gradeMenuOpen, setGradeMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!gradeMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setGradeMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, [gradeMenuOpen]);

  return (
    <div
      dir="ltr"
      className="flex flex-col font-[family-name:var(--font-sara-sans),sans-serif] select-none"
    >
      {/* Top Hero Header */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#CBB1F2] via-[#E3D4FA] to-[#F6EEFA] px-4 pt-4 pb-11">
        {/* Soft Sunlit Highlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 left-1/3 h-48 w-48 rounded-full bg-[#FFF4DC]/55 blur-2xl"
        />

        {/* Upper-Left UK Flag Ribbon */}
        <div
          aria-hidden
          className="pointer-events-none absolute -left-4 top-[54px] z-0 w-24 -rotate-[22deg] overflow-hidden rounded-sm shadow-[0_6px_14px_rgba(43,10,89,0.22)] opacity-90"
        >
          <svg viewBox="0 0 60 36" className="block h-12 w-full">
            <rect width="60" height="36" fill="#183A8A" />
            <path d="M0 0 L60 36 M60 0 L0 36" stroke="#FFFFFF" strokeWidth="6.5" />
            <path d="M0 0 L60 36 M60 0 L0 36" stroke="#D32032" strokeWidth="3.5" />
            <path d="M30 0 V36 M0 18 H60" stroke="#FFFFFF" strokeWidth="9" />
            <path d="M30 0 V36 M0 18 H60" stroke="#D32032" strokeWidth="5.2" />
            <rect width="60" height="36" fill="url(#flagFold)" />
            <defs>
              <linearGradient id="flagFold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
                <stop offset="55%" stopColor="#4C1A8E" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#2B095B" stopOpacity="0.28" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Right Side Big Ben & Palace of Westminster Silhouette */}
        <svg
          aria-hidden
          viewBox="0 0 260 190"
          className="pointer-events-none absolute right-0 bottom-2 z-0 h-[175px] w-[240px] opacity-[0.42]"
        >
          <defs>
            <linearGradient id="bigBenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8A6BB8" />
              <stop offset="65%" stopColor="#B69CD8" />
              <stop offset="100%" stopColor="#E6D7F8" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          {/* Westminster Palace Left Wing & Spires */}
          <g fill="url(#bigBenGrad)">
            <rect x="0" y="138" width="260" height="52" />
            {/* Palace Spires */}
            <polygon points="104,138 107,108 110,138" />
            <polygon points="122,138 126,95 130,138" />
            <polygon points="142,138 145,104 148,138" />
            <polygon points="164,138 168,88 172,138" />
            <polygon points="184,138 188,106 192,138" />
            <polygon points="204,138 208,92 212,138" />
            <polygon points="225,138 231,66 237,138" />
            <polygon points="244,138 249,78 254,138" />
            {/* Palace Windows */}
            <rect x="92" y="122" width="168" height="22" opacity="0.85" />
            {/* Big Ben Tower */}
            <rect x="44" y="64" width="38" height="126" />
            <rect x="41" y="60" width="44" height="8" />
            {/* Big Ben Roof & Spire */}
            <polygon points="43,60 63,20 83,60" />
            <polygon points="56,28 63,4 70,28" />
            <rect x="62" y="0" width="2" height="12" />
          </g>
          {/* Big Ben Clock Dial */}
          <circle cx="63" cy="83" r="11.5" fill="#F9EEFF" opacity="0.95" />
          <circle
            cx="63"
            cy="83"
            r="9.5"
            fill="none"
            stroke="#8B6BB8"
            strokeWidth="1.4"
          />
          <path
            d="M63 77 V83 L67.5 85.5"
            fill="none"
            stroke="#5D3D8E"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Tower Vertical Mullions */}
          <g stroke="#EFE4FA" strokeWidth="1.1" opacity="0.7">
            <line x1="51" y1="103" x2="51" y2="152" />
            <line x1="59" y1="103" x2="59" y2="152" />
            <line x1="67" y1="103" x2="67" y2="152" />
            <line x1="75" y1="103" x2="75" y2="152" />
          </g>
        </svg>

        {/* Bottom Curved Purple & Gold Wave of Header */}
        <svg
          aria-hidden
          viewBox="0 0 460 72"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 w-full"
        >
          <defs>
            <linearGradient id="headerWavePurple" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B887FA" stopOpacity="0.35" />
              <stop offset="55%" stopColor="#813BE9" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#581BB9" />
            </linearGradient>
            <linearGradient id="headerWaveGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F5D77F" stopOpacity="0.5" />
              <stop offset="55%" stopColor="#D99F2C" />
              <stop offset="100%" stopColor="#FCE79C" />
            </linearGradient>
          </defs>
          {/* Purple swooping ribbon */}
          <path
            d="M110 66 C 235 66, 330 22, 460 0 L 460 44 C 350 48, 265 68, 130 70 Z"
            fill="url(#headerWavePurple)"
          />
          {/* Cream-ivory mask below wave */}
          <path
            d="M0 54 C 130 76, 315 58, 460 28 L 460 72 L 0 72 Z"
            fill="#F9EFFA"
          />
          {/* Gold metallic hairline */}
          <path
            d="M125 65 C 250 67, 345 48, 460 28"
            fill="none"
            stroke="url(#headerWaveGold)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        {/* Top Row: SARA Logo (Left) + Grade Selector Pill (Right) */}
        <div className="relative z-20 flex items-start justify-between">
          {/* SARA Serif Brand Logo + Crown + Gold Lines */}
          <div className="flex flex-col items-center pl-4">
            <CrownArt className="mb-0.5 h-6 w-8" />
            <span className="font-[family-name:var(--font-sara-serif),Georgia,serif] text-[2.15rem] font-black leading-[0.9] tracking-[0.04em] text-[#3B176E]">
              SARA
            </span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="h-[1.5px] w-6 bg-gradient-to-r from-transparent to-[#CFA03E]" />
              <span className="text-[11px] font-bold tracking-tight text-[#3B176E]">
                English for Iraq
              </span>
              <span className="h-[1.5px] w-6 bg-gradient-to-l from-transparent to-[#CFA03E]" />
            </div>
          </div>

          {/* Top-Right Grade Capsule */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              dir="rtl"
              aria-expanded={gradeMenuOpen}
              aria-haspopup="listbox"
              onClick={() => setGradeMenuOpen((prev) => !prev)}
              className="flex min-h-10 items-center gap-2 rounded-full border border-[#DACAEF] bg-white/80 px-4 py-1.5 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] text-[13px] font-bold text-[#2D1459] shadow-[0_4px_14px_rgba(91,33,182,0.12)] backdrop-blur-md transition-colors hover:bg-white"
            >
              <span>{selectedGrade}</span>
              <ChevronDown
                className={`h-4 w-4 text-[#4C248A] transition-transform duration-150 ${
                  gradeMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {gradeMenuOpen ? (
              <ul
                role="listbox"
                dir="rtl"
                aria-label="اختيار الصف الدراسي"
                className="absolute right-0 top-[calc(100%+0.4rem)] z-30 min-w-40 overflow-hidden rounded-2xl border border-[#DFCFF2] bg-white/95 p-1.5 shadow-lg backdrop-blur-md"
              >
                {GRADES.map((grade) => (
                  <li key={grade}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={grade === selectedGrade}
                      onClick={() => {
                        setSelectedGrade(grade);
                        setGradeMenuOpen(false);
                      }}
                      className={`flex min-h-10 w-full items-center justify-between rounded-xl px-3 py-1.5 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] text-xs font-bold transition-colors ${
                        grade === selectedGrade
                          ? "bg-[#EFE5FC] text-[#4C1A8E]"
                          : "text-[#3B176E] hover:bg-[#F7F1FD]"
                      }`}
                    >
                      <span>{grade}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        {/* Student Profile Row */}
        <div className="relative z-20 mt-4 flex items-center gap-3.5">
          {/* Circular Avatar with Double Gold & White Border */}
          <div className="shrink-0 rounded-full bg-gradient-to-br from-[#FBE79C] via-[#D29523] to-[#FCE9A6] p-[3px] shadow-[0_8px_20px_rgba(61,27,110,0.2)]">
            <div className="rounded-full bg-white p-[2px]">
              <div className="h-[88px] w-[88px] overflow-hidden rounded-full bg-gradient-to-b from-[#CCB0F6] to-[#B18CF0]">
                <Image
                  src="/anime-student.png"
                  alt="Ahmed"
                  width={96}
                  height={96}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  priority
                />
              </div>
            </div>
          </div>

          {/* Greeting Texts */}
          <div className="min-w-0">
            <p className="text-[15px] font-semibold leading-snug text-[#3D1D72]">
              Welcome back,
            </p>
            <h1 className="mt-0.5 text-[27px] font-extrabold leading-[1.1] tracking-tight text-[#2A0E57]">
              Ahmed <span aria-hidden>👋</span>
            </h1>
            <p className="mt-1 text-[12px] font-semibold text-[#4A2B7E]">
              Let&apos;s continue your English journey!
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <div className="relative z-20 flex flex-col gap-5 px-3.5 pb-4">
        {/* Continue & Progress Card (3 Columns with Thin Vertical Dividers) */}
        <section
          aria-label="Continue last lesson and progress"
          className="-mt-4 rounded-[22px] border border-white bg-gradient-to-b from-white/95 to-[#F3EAFC]/95 px-3 py-3.5 shadow-[0_12px_28px_rgba(84,45,150,0.12)]"
        >
          <div className="flex items-center">
            {/* Part 1: Left 3D Purple Open Book */}
            <div className="flex w-[26%] shrink-0 items-center justify-center pr-2">
              <PurpleOpenBook3D className="h-[66px] w-[84px]" />
            </div>

            {/* Thin Vertical Divider */}
            <span aria-hidden className="h-16 w-px shrink-0 bg-[#DDD0EC]" />

            {/* Part 2: Middle Last Lesson + Glossy Continue Button */}
            <div className="flex flex-1 flex-col items-center px-2.5 text-center">
              <p className="text-[11px] font-semibold text-[#4B2B82]">
                Your Last Lesson
              </p>
              <p className="mt-0.5 text-[14px] font-extrabold tracking-tight text-[#250C4A]">
                Unit 1 – Lesson 1
              </p>
              <Link
                href="/lesson/1"
                className="mt-2 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#8F4CFA] via-[#702AE0] to-[#5216B5] px-5 py-1.5 text-[13px] font-bold text-white shadow-[0_6px_14px_rgba(88,28,185,0.34),inset_0_1px_1px_rgba(255,255,255,0.5)] transition-transform duration-150 active:scale-[0.97]"
              >
                <Play className="h-3 w-3 fill-white text-white" />
                <span>Continue</span>
              </Link>
            </div>

            {/* Thin Vertical Divider */}
            <span aria-hidden className="h-16 w-px shrink-0 bg-[#DDD0EC]" />

            {/* Part 3: Right Progress Bar 12% */}
            <div className="flex w-[29%] shrink-0 flex-col items-center pl-2.5 text-center">
              <p className="text-[11px] font-semibold text-[#4B2B82]">
                Your Progress
              </p>
              <div
                role="progressbar"
                aria-valuenow={12}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Course progress"
                className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#D8C4EF] shadow-inner"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5317B8] to-[#8C48F7]"
                  style={{ width: "26%" }}
                />
              </div>
              <p className="mt-1.5 text-[21px] font-extrabold leading-none text-[#270E4F] tabular-nums">
                12%
              </p>
            </div>
          </div>
        </section>

        {/* Section Title: Your Learning Journey */}
        <section aria-labelledby="journey-title" className="flex flex-col gap-4">
          <div className="flex items-center gap-3 px-1">
            <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#DFB356]" />
            <h2
              id="journey-title"
              className="text-[19px] font-extrabold tracking-tight text-[#2A0E57]"
            >
              Your Learning Journey
            </h2>
            <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#DFB356]" />
          </div>

          {/* Serpentine 8-Unit Learning Journey Map */}
          <div className="relative px-0.5 py-2">
            {/* Connecting Lavender S-Curve Path */}
            <svg
              aria-hidden
              viewBox="0 0 400 236"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* Main S-Curve Path */}
              <path
                d="M 54 52 L 348 52 C 392 52, 392 174, 348 174 L 54 174"
                fill="none"
                stroke="#DEC8F6"
                strokeWidth="8.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Soft Continuation Tail on Bottom Left */}
              <path
                d="M 54 174 C 12 174, 12 222, 38 232"
                fill="none"
                stroke="#DEC8F6"
                strokeOpacity="0.55"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative z-10 flex flex-col gap-10">
              {/* Row 1 (Left to Right): Unit 1, Unit 2, Unit 3, Unit 4 */}
              <div className="grid grid-cols-4 gap-2.5">
                {ROW_ONE.map((unit) => (
                  <JourneyUnitCard key={unit.number} unit={unit} />
                ))}
              </div>

              {/* Row 2 (Right to Left flow -> visual order: Unit 8, Unit 7, Unit 6, Unit 5) */}
              <div className="grid grid-cols-4 gap-2.5">
                {ROW_TWO.map((unit) => (
                  <JourneyUnitCard key={unit.number} unit={unit} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Motivation Banner */}
        <section
          aria-label="Encouragement banner"
          className="relative mt-1 overflow-hidden rounded-[22px] border border-white/85 bg-gradient-to-r from-[#E4D3FA] via-[#EDE1FC] to-[#D4C2F4] px-3.5 py-3 shadow-[0_10px_24px_rgba(88,43,156,0.1)]"
        >
          {/* Right Side London Eye & Skyline Silhouette */}
          <svg
            aria-hidden
            viewBox="0 0 180 95"
            className="pointer-events-none absolute right-1 bottom-0 h-[84px] w-[160px] text-[#9A7FD0]/45"
            fill="currentColor"
          >
            {/* Skyline Left of London Eye */}
            <path d="M0 95 V68 H10 V54 L15 44 L20 54 V95 M24 95 V50 L29 22 L34 50 V95 M38 95 V64 H50 V52 L55 42 L60 52 V95 M64 95 V70 H78 V95" />
            {/* London Eye Ferris Wheel */}
            <g transform="translate(132, 47)" fill="none" stroke="currentColor">
              <circle cx="0" cy="0" r="34" strokeWidth="3.2" />
              <circle cx="0" cy="0" r="27" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="4" fill="currentColor" />
              <line x1="0" y1="-34" x2="0" y2="34" strokeWidth="1.2" />
              <line x1="-34" y1="0" x2="34" y2="0" strokeWidth="1.2" />
              <line x1="-24" y1="-24" x2="24" y2="24" strokeWidth="1.2" />
              <line x1="24" y1="-24" x2="-24" y2="24" strokeWidth="1.2" />
              <line x1="-13" y1="-31" x2="13" y2="31" strokeWidth="1" />
              <line x1="13" y1="-31" x2="-13" y2="31" strokeWidth="1" />
              <line x1="-31" y1="-13" x2="31" y2="13" strokeWidth="1" />
              <line x1="31" y1="-13" x2="-31" y2="13" strokeWidth="1" />
              {/* Support Legs */}
              <line x1="-2" y1="2" x2="-18" y2="48" strokeWidth="3" />
              <line x1="2" y1="2" x2="18" y2="48" strokeWidth="3" />
            </g>
          </svg>

          <div className="relative z-10 flex items-center gap-3">
            {/* Left 3D Golden Trophy with Laurel Leaves */}
            <GoldenTrophyArt className="h-[68px] w-[72px] shrink-0" />

            <div className="min-w-0 flex-1 pr-4">
              <h3 className="text-[19px] font-extrabold leading-tight text-[#2A0E57]">
                Great Learning!
              </h3>
              <p className="mt-1 text-[11.5px] font-semibold leading-snug text-[#4B2B82]">
                You&apos;re on the right track to master English.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function JourneyUnitCard({ unit }: { unit: UnitConfig }) {
  const isActive = Boolean(unit.active);

  return (
    <Link
      href={unit.href}
      aria-label={`Unit ${unit.number}${isActive ? " In Progress" : " Locked"}`}
      className={`group relative flex min-h-[88px] flex-col items-center justify-center rounded-[18px] px-1 pt-2.5 pb-3 text-center transition-transform duration-150 active:scale-[0.97] ${
        isActive
          ? "border-2 border-[#ECC059] bg-white shadow-[0_0_20px_rgba(236,192,89,0.5),0_8px_16px_rgba(84,45,150,0.1)]"
          : `border ${unit.cardBg} shadow-[0_6px_14px_rgba(84,45,150,0.08)]`
      }`}
    >
      {/* Top Golden Crown on Unit 1 */}
      {isActive ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 drop-shadow-[0_2px_4px_rgba(180,120,10,0.35)]"
        >
          <CrownArt className="h-5 w-7" />
        </span>
      ) : (
        /* Top-Right Dark Circular Lock Badge on Locked Units */
        <span
          aria-hidden
          className="absolute -top-1.5 -right-1.5 flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 border-white bg-[#391B6A] text-white shadow-sm"
        >
          <Lock className="h-2.5 w-2.5" strokeWidth={2.5} />
        </span>
      )}

      <UnitBookIcon
        primary={unit.bookPrimary}
        dark={unit.bookDark}
        spine={unit.bookSpine}
        className="h-9 w-11 transition-transform duration-150 group-hover:scale-105"
      />

      <span className="mt-1 text-[13px] font-extrabold tracking-tight text-[#2A0E57]">
        Unit {unit.number}
      </span>

      {/* Overlapping "In Progress" Pill at Bottom of Unit 1 */}
      {isActive ? (
        <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-b from-[#8A44F7] to-[#5215B4] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-[0_4px_10px_rgba(82,21,180,0.35)]">
          In Progress
        </span>
      ) : null}
    </Link>
  );
}

function CrownArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} aria-hidden>
      <defs>
        <linearGradient id="crownGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFE99A" />
          <stop offset="50%" stopColor="#E6AC27" />
          <stop offset="100%" stopColor="#B87A14" />
        </linearGradient>
      </defs>
      <path
        d="M5 22 L3 9 L12 15 L20 5 L28 15 L37 9 L35 22 Z"
        fill="url(#crownGold)"
        stroke="#B87A14"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <rect x="6" y="22" width="28" height="3.5" rx="1.75" fill="#D5941D" />
      <circle cx="3" cy="8" r="2" fill="#FFE899" />
      <circle cx="20" cy="4" r="2.3" fill="#FFE899" />
      <circle cx="37" cy="8" r="2" fill="#FFE899" />
      <circle cx="20" cy="17" r="1.8" fill="#FFF7D6" />
    </svg>
  );
}

function UnitBookIcon({
  primary,
  dark,
  spine,
  className,
}: {
  primary: string;
  dark: string;
  spine: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden>
      {/* Back Cover Base */}
      <path
        d="M5 10 C12 7, 20 8, 24 12 C28 8, 36 7, 43 10 L41 32 C34 29, 28 30, 24 34 C20 30, 14 29, 7 32 Z"
        fill={spine}
      />
      {/* Left Open Page */}
      <path
        d="M6 8 C13 5, 20 6, 24 10 V31 C20 27, 13 26, 8 29 Z"
        fill={primary}
      />
      {/* Right Open Page */}
      <path
        d="M42 8 C35 5, 28 6, 24 10 V31 C28 27, 35 26, 40 29 Z"
        fill={dark}
      />
      {/* Subtle Page Rim */}
      <path
        d="M8 9 C14 7, 19 8, 23.5 11.5 M40 9 C34 7, 29 8, 24.5 11.5"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PurpleOpenBook3D({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 76" className={className} aria-hidden>
      <defs>
        <linearGradient id="coverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8E4AF8" />
          <stop offset="100%" stopColor="#4F18A8" />
        </linearGradient>
        <linearGradient id="pageGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#EFE3D6" />
        </linearGradient>
      </defs>
      {/* Drop Shadow */}
      <ellipse cx="48" cy="64" rx="34" ry="6" fill="#4B1B95" fillOpacity="0.18" />
      {/* Purple Hardcover */}
      <path
        d="M10 24 L42 12 L86 24 L76 58 L46 65 L16 54 Z"
        fill="url(#coverGrad)"
        stroke="#431390"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Page Stack Thickness */}
      <path
        d="M14 48 L45 59 L78 52 L75 56 L45 63 L16 52 Z"
        fill="#D5C2EA"
      />
      {/* Left Open Page */}
      <path
        d="M15 20 C24 13, 38 14, 46 21 L45 57 C37 51, 25 50, 16 49 Z"
        fill="url(#pageGrad)"
        stroke="#E4D4EC"
        strokeWidth="1"
      />
      {/* Right Open Page */}
      <path
        d="M81 20 C71 13, 56 14, 46 21 L45 57 C55 51, 68 50, 79 51 Z"
        fill="url(#pageGrad)"
        stroke="#E4D4EC"
        strokeWidth="1"
      />
      {/* Spine Crease */}
      <line
        x1="46"
        y1="21"
        x2="45"
        y2="57"
        stroke="#CDB9E2"
        strokeWidth="1.5"
      />
      {/* Decorative Text Lines */}
      <g stroke="#DFCFC8" strokeWidth="1.6" strokeLinecap="round">
        <line x1="22" y1="25" x2="38" y2="23" />
        <line x1="22" y1="31" x2="39" y2="29" />
        <line x1="21" y1="37" x2="37" y2="35" />
        <line x1="53" y1="23" x2="72" y2="25" />
        <line x1="53" y1="29" x2="73" y2="31" />
        <line x1="54" y1="35" x2="71" y2="37" />
      </g>
    </svg>
  );
}

function GoldenTrophyArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 82" className={className} aria-hidden>
      <defs>
        <linearGradient id="trophyGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="45%" stopColor="#F2B933" />
          <stop offset="100%" stopColor="#B87612" />
        </linearGradient>
        <linearGradient id="laurelGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F8D264" />
          <stop offset="100%" stopColor="#C8871B" />
        </linearGradient>
      </defs>
      {/* Left & Right Laurel Leaves */}
      <g fill="url(#laurelGold)">
        <ellipse cx="14" cy="40" rx="5.5" ry="2.8" transform="rotate(-35 14 40)" />
        <ellipse cx="13" cy="48" rx="6" ry="3" transform="rotate(-15 13 48)" />
        <ellipse cx="16" cy="56" rx="6" ry="3" transform="rotate(15 16 56)" />
        <ellipse cx="22" cy="63" rx="6" ry="3" transform="rotate(35 22 63)" />
        <ellipse cx="74" cy="40" rx="5.5" ry="2.8" transform="rotate(35 74 40)" />
        <ellipse cx="75" cy="48" rx="6" ry="3" transform="rotate(15 75 48)" />
        <ellipse cx="72" cy="56" rx="6" ry="3" transform="rotate(-15 72 56)" />
        <ellipse cx="66" cy="63" rx="6" ry="3" transform="rotate(-35 66 63)" />
      </g>
      {/* Trophy Handles */}
      <path
        d="M27 18 C16 18, 16 36, 28 38 M61 18 C72 18, 72 36, 60 38"
        fill="none"
        stroke="url(#trophyGold)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {/* Cup Body */}
      <path
        d="M26 12 H62 L58 38 C56 49, 49 52, 44 52 C39 52, 32 49, 30 38 Z"
        fill="url(#trophyGold)"
      />
      {/* Cup Rim */}
      <rect x="24" y="9" width="40" height="5" rx="2.5" fill="#FFE893" />
      {/* Star on Cup */}
      <polygon
        points="44,21 47,27.5 54,28.5 49,33 50.2,40 44,36.5 37.8,40 39,33 34,28.5 41,27.5"
        fill="#FFF5C2"
      />
      {/* Stem */}
      <rect x="40" y="51" width="8" height="11" fill="#D4911C" />
      {/* Base */}
      <path d="M29 62 H59 L63 72 H25 Z" fill="#46188B" />
      <rect x="36" y="64" width="16" height="5" rx="1" fill="#F2BE3E" />
    </svg>
  );
}
