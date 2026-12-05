import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE } from "../theme";
import { P, ip } from "./ScenesLetter";

/* ============================================================
   线描场景：参考片语言（细线 / 光晕 / 留白），换成墨线 + 纸色
   variants: room / kitchen / store / corridor
   ============================================================ */

const LIGHT = "#F2E3C8";
const INK = "#D8CBB2";

type Variant = "room" | "kitchen" | "store" | "corridor";

export const LineScene: React.FC<{
  variant: Variant;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  light?: boolean;
  delay?: number;
  opacity?: number;
}> = ({ variant, x = 0, y = 0, w = 1920, h = 1080, light = false, delay = 10, opacity = 1 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = ip(f, [delay, delay + 22], [0, 1]);
  const stroke = light ? LIGHT : INK;
  const glow = light ? "drop-shadow(0 0 8px rgba(244,226,190,0.55))" : "drop-shadow(0 1px 0 rgba(255,250,238,0.5))";
  const draw = (i: number, span = 40, start = 0) =>
    ip(f, [delay + start + i * 3, delay + start + span + i * 3], [1, 0], EASE.easyEase);

  const tail = (v: number) => ({ strokeDasharray: 2200, strokeDashoffset: 2200 * v });

  return (
    <svg
      viewBox="0 0 1200 800"
      width={w}
      height={h}
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: a * opacity,
        filter: glow,
        pointerEvents: "none",
      }}
      fill="none"
      stroke={stroke}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id={`lt-h-${variant}`} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(27)">
          <circle cx="5.5" cy="5.5" r="1.5" fill={stroke} opacity="0.6" />
        </pattern>
        <pattern id={`lt-x-${variant}`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <path d="M0 7 H14" stroke={stroke} strokeWidth="0.7" opacity="0.35" />
        </pattern>
        <radialGradient id={`lt-g-${variant}`}>
          <stop offset="0%" stopColor={light ? "#FFEFCF" : "#E9E2D4"} stopOpacity="0.42" />
          <stop offset="60%" stopColor={light ? "#FFEFCF" : "#E9E2D4"} stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="800" fill={`url(#lt-h-${variant})`} opacity={light ? 0.022 : 0.016} stroke="none" />
      <circle
        cx={variant === "store" || variant === "corridor" ? 620 : variant === "kitchen" ? 800 : 900}
        cy={variant === "store" ? 400 : 300}
        r={variant === "room" ? 340 : 310}
        fill={`url(#lt-g-${variant})`}
        stroke="none"
        opacity={variant === "room" ? 0.9 : variant === "kitchen" ? 0.8 : 0.6}
      />
      {variant === "room" && (
        <>
          {/* 窗与光 */}
          <path d="M700 120 L1080 120 L1080 520 L700 520 Z" {...tail(draw(0, 46))} />
          <path d="M890 120 L890 520 M700 320 L1080 320" {...tail(draw(1, 36))} />
          {/* 窗帘 */}
          <path d="M700 120 C 660 220, 672 380, 648 520 M1080 120 C 1120 220, 1108 380, 1132 520" {...tail(draw(2, 52))} />
          <path d="M700 120 C 690 260, 700 400, 690 520 M1080 120 C 1090 260, 1080 400, 1090 520" {...tail(draw(3, 48))} strokeOpacity="0.6" />
          {/* 床 */}
          <path d="M60 560 L360 560 L360 700 L60 700 Z" {...tail(draw(4, 40))} />
          <path d="M60 560 L60 480 C 60 462, 76 456, 92 456 L328 456 C 344 456, 360 462, 360 480 L360 560" {...tail(draw(5, 44))} />
          <path d="M60 640 L360 640 M120 560 L120 640 M220 560 L220 640" strokeOpacity="0.5" {...tail(draw(6, 30))} />
          <path d="M70 600 C 130 592, 200 596, 270 604" strokeOpacity="0.28" {...tail(draw(6, 34))} />
          <path d="M70 676 C 140 668, 220 672, 300 680" strokeOpacity="0.24" {...tail(draw(6, 36))} />
          {/* 地板线 */}
          <path d="M0 700 L1200 700" strokeOpacity="0.45" {...tail(draw(7, 30))} />
          <path d="M420 700 L470 800 M820 700 L880 800 M1120 700 L1180 800" strokeOpacity="0.28" {...tail(draw(8, 26))} />
          {/* 老妇人：坐姿侧影 */}
          <g {...tail(draw(9, 56, 12))}>
            <path d="M470 452 C 454 420, 462 392, 486 384 C 508 376, 532 392, 532 420 C 532 440, 522 452, 508 458" />
            <path d="M508 458 C 540 468, 560 492, 562 520 L 566 640 C 566 660, 550 672, 528 672 L 462 672 C 440 672, 428 656, 432 636 L 452 520 C 458 492, 476 470, 508 458 Z" />
            <path d="M498 394 C 514 386, 530 388, 538 398" strokeOpacity="0.5" />
            {/* 盘发 */}
            <path d="M470 400 C 464 384, 474 370, 492 370 C 508 370, 518 382, 516 396" strokeOpacity="0.8" />
            {/* 衣领 */}
            <path d="M492 462 C 498 472, 514 472, 520 462" strokeOpacity="0.6" />
            {/* 手臂 */}
            <path d="M470 486 C 458 520, 456 560, 462 596" strokeOpacity="0.7" />
            <path d="M548 486 C 560 520, 562 556, 556 592" strokeOpacity="0.7" />
            {/* 裙摆褶皱 */}
            <path d="M470 540 C 468 590, 466 630, 464 660" strokeOpacity="0.32" />
            <path d="M500 548 C 500 596, 500 636, 500 664" strokeOpacity="0.28" />
            <path d="M532 544 C 536 592, 538 632, 538 660" strokeOpacity="0.32" />
            {/* 脚 */}
            <path d="M470 672 L 468 690 M 512 672 L 516 690" strokeOpacity="0.6" />
            <path d="M462 690 L 476 690 M 510 690 L 524 690" strokeOpacity="0.55" />
            <path d="M462 560 C 500 572, 536 570, 566 556" strokeOpacity="0.45" />
            <path d="M436 640 C 470 656, 526 658, 560 644" strokeOpacity="0.5" />
          </g>
          {/* 少年：站姿 */}
          <g {...tail(draw(10, 56, 20))}>
            <path d="M330 400 C 316 378, 320 356, 340 350 C 360 344, 378 358, 378 378 C 378 392, 370 402, 360 406" />
            <path d="M360 406 C 386 414, 402 436, 404 462 L 410 596 C 410 610, 400 618, 386 618 L 342 618 C 328 618, 318 610, 318 596 L 324 462 C 326 436, 340 414, 360 406 Z" />
            <path d="M348 618 L344 700 M376 618 L380 700" />
            <path d="M336 700 L352 700 M370 700 L388 700" />
            <path d="M322 470 C 310 500, 306 530, 310 560" strokeOpacity="0.6" />
            <path d="M326 366 C 330 352, 346 346, 358 350 C 368 354, 372 364, 370 374" strokeOpacity="0.85" />
            <path d="M348 414 C 354 424, 368 424, 374 414" strokeOpacity="0.55" />
            <path d="M330 440 C 322 480, 320 520, 322 556" strokeOpacity="0.65" />
            <path d="M392 440 C 398 480, 400 520, 398 556" strokeOpacity="0.65" />
            <path d="M336 700 L 336 712 L 354 712 L 354 700" strokeOpacity="0.6" />
            <path d="M370 700 L 370 712 L 388 712 L 388 700" strokeOpacity="0.6" />
          </g>
          {/* 光束 */}
          <path
            d="M700 150 L1080 150 L740 760 L300 760 Z"
            fill={light ? "rgba(242,227,200,0.05)" : "rgba(169,130,63,0.055)"}
            stroke="none"
            opacity={ip(f, [delay + 24, delay + 54], [0, 1])}
          />
        </>
      )}

      {variant === "kitchen" && (
        <>
          <path d="M80 620 L1120 620" strokeOpacity="0.6" {...tail(draw(0, 40))} />
          <path d="M80 620 L80 250 L560 250" {...tail(draw(1, 44))} />
          <path d="M560 250 L560 620" {...tail(draw(2, 36))} />
          {/* 窗 */}
          <path d="M600 160 L980 160 L980 470 L600 470 Z" {...tail(draw(3, 46))} />
          <path d="M790 160 L790 470 M600 315 L980 315" {...tail(draw(4, 36))} strokeOpacity="0.7" />
          {/* 吊柜 */}
          <path d="M120 250 L520 250 L520 380 L120 380 Z" {...tail(draw(5, 40))} />
          <path d="M320 250 L320 380" strokeOpacity="0.5" {...tail(draw(6, 24))} />
          {/* 台面 */}
          <path d="M80 470 L1120 470" {...tail(draw(7, 34))} />
          <path d="M300 470 L300 620 M760 470 L760 620" strokeOpacity="0.5" {...tail(draw(8, 28))} />
          {/* 人：背身站在台前 */}
          <g {...tail(draw(9, 60, 16))}>
            <path d="M340 470 C 336 440, 344 418, 366 412 C 388 406, 408 420, 408 442 C 408 458, 400 468, 388 472" />
            <path d="M388 472 C 424 482, 444 508, 446 540 L 446 620" />
            <path d="M340 472 C 304 482, 286 508, 284 540 L 284 620" />
            <path d="M388 512 C 370 530, 356 560, 352 596" strokeOpacity="0.55" />
            <path d="M408 512 C 424 530, 436 560, 440 596" strokeOpacity="0.55" />
          </g>
          {/* 手机冷光 */}
          <path
            d="M418 520 L448 508 L452 548 L422 560 Z"
            fill="rgba(120,170,210,0.12)"
            stroke="rgba(120,170,210,0.75)"
            strokeWidth="1.6"
            {...tail(draw(10, 30, 24))}
          />
          <path d="M1000 470 L1090 250" strokeOpacity="0.16" {...tail(draw(11, 30))} />
        </>
      )}

      {variant === "store" && (
        <>
          {/* 地面 */}
          <path d="M0 640 L1200 640" strokeOpacity="0.55" {...tail(draw(0, 36))} />
          {/* 店面 */}
          <path d="M180 640 L180 300 L1020 300 L1020 640" {...tail(draw(1, 48))} />
          <path d="M240 640 L240 380 L960 380 L960 640" {...tail(draw(2, 42))} />
          <path d="M600 380 L600 640" strokeOpacity="0.7" {...tail(draw(3, 26))} />
          {/* 雨棚 */}
          <path d="M140 300 L1060 300 L1030 240 L170 240 Z" {...tail(draw(4, 40))} />
          <path d="M170 240 L150 300 M1030 240 L1050 300" strokeOpacity="0.5" {...tail(draw(5, 22))} />
          {/* 货架 */}
          <path d="M300 420 L560 420 M300 480 L560 480 M300 540 L560 540" strokeOpacity="0.4" {...tail(draw(6, 30))} />
          {/* 蹲着的人 */}
          <g {...tail(draw(7, 64, 14))}>
            {/* 蹲姿：头、背、膝、手臂 */}
            <path d="M846 470 C 818 470, 800 492, 800 518 C 800 544, 818 562, 846 562 C 872 562, 892 544, 892 518 C 892 492, 874 470, 846 470 Z" />
            <path d="M800 548 C 766 566, 744 598, 740 640" />
            <path d="M892 548 C 924 566, 942 600, 944 640" />
            <path d="M740 640 C 760 612, 806 606, 846 620 C 886 634, 922 634, 944 620" />
            <path d="M744 640 C 760 676, 766 700, 766 716" />
            <path d="M940 640 C 924 676, 918 700, 918 716" />
            <path d="M800 578 C 780 600, 772 624, 776 646" strokeOpacity="0.75" />
            <path d="M888 578 C 908 598, 918 620, 916 644" strokeOpacity="0.75" />
          </g>
          {/* 雨 */}
          {Array.from({ length: 26 }).map((_, i) => {
            const rx = 180 + ((i * 137) % 900);
            const ry = 240 + ((i * 89) % 420);
            const len = 26 + (i % 4) * 10;
            return (
              <path
                key={i}
                d={`M${rx} ${ry} l -5 ${len}`}
                strokeOpacity={0.18 + (i % 3) * 0.06}
                strokeWidth="1.4"
                {...tail(draw(8, 20, i))}
              />
            );
          })}
          {/* 地面积水反光 */}
          <path d="M300 660 L520 660 M700 672 L900 672" strokeOpacity="0.16" {...tail(draw(9, 30))} />
        </>
      )}

      {variant === "corridor" && (
        <>
          <path d="M240 640 L240 200 L960 200 L960 640" {...tail(draw(0, 44))} />
          <path d="M340 640 L340 300 L860 300 L860 640" {...tail(draw(1, 38))} />
          <path d="M240 200 L340 300 M960 200 L860 300" {...tail(draw(2, 30))} />
          <path d="M520 400 L680 400 L680 640 L520 640 Z" {...tail(draw(3, 34))} />
          <path d="M448 200 L412 640 M752 200 L788 640" strokeOpacity="0.28" {...tail(draw(4, 30))} />
          <path d="M600 200 L600 172" {...tail(draw(5, 20))} />
          <path d="M600 172 m -34 0 a 34 34 0 1 0 68 0 a 34 34 0 1 0 -68 0" {...tail(draw(6, 24))} />
          <path d="M0 640 L1200 640" strokeOpacity="0.4" {...tail(draw(7, 20))} />
        </>
      )}
    </svg>
  );
};

/* 覆盖整屏的柔和体积光（在场景之后、文字之前） */
export const LightShaft: React.FC<{ from?: "left" | "right"; strength?: number; delay?: number }> = ({
  from = "right",
  strength = 0.16,
  delay = 16,
}) => {
  const f = useCurrentFrame();
  const a = ip(f, [delay, delay + 30], [0, 1]) * strength;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background:
          from === "right"
            ? `linear-gradient(102deg, transparent 42%, rgba(255,236,200,${a}) 58%, transparent 74%)`
            : `linear-gradient(258deg, transparent 42%, rgba(255,236,200,${a}) 58%, transparent 74%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};