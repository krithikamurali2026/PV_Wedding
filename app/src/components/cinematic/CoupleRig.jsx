import React from 'react';

/**
 * Jointed Illustrated Character Rigs — Padhu (Bride) & Venkat (Groom)
 * -------------------------------------------------------------------
 * Matches `couple-final.jpg` style & real traditional Tamil attire:
 *  - Padhu: Deep maroon Kanjeevaram silk saree with antique gold zari border,
 *    temple gold jhumkas, necklace, bangles, small red bindi, jasmine in hair.
 *  - Venkat: Traditional ivory silk veshti, cream silk shirt, gold-bordered
 *    angavastram draped over shoulder, neat dark beard, barefoot.
 *
 * Articulated pivots allow authentic walk gait (leg swing, body bob, arm
 * counterbalance), bowing to receive garlands, and lifting hands overhead
 * to place the Verlet flower garlands during Maalai Maatral.
 */

export function BrideRig({
  x = 0,
  y = 0,
  scale = 1,
  facing = 1, // 1 = facing right (toward groom)
  stepPhase = 0, // radians for walk cycle
  isWalking = false,
  armLift = 0, // 0 = holding at waist, 1 = lifted overhead
  headBow = 0, // degrees downward bow
  blink = false,
  breath = 0,
}) {
  const legSwing = isWalking ? Math.sin(stepPhase) * 10 : 0;
  const bob = isWalking ? Math.abs(Math.cos(stepPhase)) * -5 : breath * -2;
  const shoulderRot = -armLift * 102 + (isWalking ? Math.sin(stepPhase) * 6 : 0);
  const elbowRot = -armLift * 28;
  const skirtSway = isWalking ? Math.sin(stepPhase) * 3.5 : breath * 1.2;

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${(y + bob).toFixed(1)}) scale(${(facing * scale).toFixed(3)}, ${scale.toFixed(3)})`}
      style={{ transformOrigin: '0px 0px' }}
    >
      {/* Feet / barefoot peeking gracefully under saree */}
      <g transform={`translate(${-8 + legSwing * 0.7}, -4)`}>
        <ellipse cx="4" cy="2" rx="9" ry="4" fill="#B87654" />
        <ellipse cx="6" cy="1" rx="7" ry="2.2" fill="#CA8B6A" />
      </g>
      <g transform={`translate(${10 - legSwing * 0.7}, -4)`}>
        <ellipse cx="4" cy="2" rx="9" ry="4" fill="#A96847" />
        <ellipse cx="6" cy="1" rx="7" ry="2.2" fill="#BC7D5D" />
      </g>

      {/* Kanjeevaram Saree Lower Pleats & Antique Gold Zari Border */}
      <g transform={`skewX(${skirtSway.toFixed(1)})`}>
        <path
          d="M -26 -108 L 28 -108 L 36 -8 Q 0 0 -34 -8 Z"
          fill="#6F172B"
          stroke="#3E0A16"
          strokeWidth="1.6"
        />
        {/* Zari gold bottom border */}
        <path
          d="M -33 -26 Q 0 -20 35 -26 L 36 -10 Q 0 -3 -34 -10 Z"
          fill="#D4AF37"
          stroke="#8E6A14"
          strokeWidth="1"
        />
        <path d="M -33 -19 Q 0 -13 35 -19" stroke="#7A1833" strokeWidth="1.4" opacity="0.65" />
        {/* Delicate saree pleats */}
        {[-12, -2, 8, 17].map((px, i) => (
          <path
            key={i}
            d={`M ${px * 0.7} -106 Q ${px * 0.9} -62 ${px} -14`}
            stroke="#4C0E1D"
            strokeWidth="1.2"
            opacity="0.55"
            fill="none"
          />
        ))}
        {/* Gold pallu drape diagonally */}
        <path
          d="M -20 -158 L 26 -104 L 30 -52 L -6 -102 Z"
          fill="#8A1E36"
          stroke="#D4AF37"
          strokeWidth="1.5"
        />
        <path d="M -18 -158 L 24 -106" stroke="#EBC968" strokeWidth="5.5" />
        <path d="M -18 -158 L 24 -106" stroke="#8A1E36" strokeWidth="1.4" opacity="0.5" />
      </g>

      {/* Torso / Maroon silk blouse */}
      <path
        d="M -24 -158 Q 0 -164 24 -158 L 20 -106 L -20 -106 Z"
        fill="#7A1833"
        stroke="#3E0A16"
        strokeWidth="1.5"
      />
      {/* Gold temple necklace */}
      <path d="M -12 -154 Q 0 -139 12 -154" fill="none" stroke="#E7C254" strokeWidth="3.6" />
      <circle cx="0" cy="-143" r="3.6" fill="#F3D26B" stroke="#8E6A14" strokeWidth="0.9" />

      {/* Back arm */}
      <g transform={`translate(-16, -150) rotate(${(shoulderRot * 0.92).toFixed(1)})`}>
        <rect x="-5" y="0" width="10" height="32" rx="5" fill="#BA7B5A" stroke="#6B3D26" strokeWidth="1" />
        <path d="M -6 0 L 6 0 L 6 14 L -6 14 Z" fill="#7A1833" />
        <g transform={`translate(0, 29) rotate(${elbowRot.toFixed(1)})`}>
          <rect x="-4.5" y="0" width="9" height="28" rx="4.5" fill="#C48665" />
          <rect x="-5" y="21" width="10" height="3.2" rx="1" fill="#E7C254" />
          <circle cx="0" cy="30" r="5" fill="#C98B6B" />
        </g>
      </g>

      {/* Head Pivot */}
      <g transform={`translate(0, -172) rotate(${headBow.toFixed(1)})`}>
        {/* Flowing dark hair back */}
        <path
          d="M -24 -12 Q -28 24 -20 42 L 16 42 Q 24 22 20 -12 Z"
          fill="#221818"
        />
        {/* Mallipoo jasmine hair strand */}
        <path d="M -16 -6 Q -22 10 -12 22" fill="none" stroke="#FFFBF0" strokeWidth="6" strokeLinecap="round" />
        <path d="M -16 -6 Q -22 10 -12 22" fill="none" stroke="#F0E4CC" strokeWidth="2.5" strokeDasharray="3 4" />

        {/* Neck */}
        <rect x="-6.5" y="0" width="13" height="16" rx="5" fill="#C18261" />

        {/* Face */}
        <ellipse cx="2" cy="-16" rx="20" ry="23" fill="#CE9170" stroke="#7A462B" strokeWidth="1.2" />
        {/* Hair crown & center parting */}
        <path
          d="M -19 -20 Q -18 -43 4 -42 Q 24 -40 22 -18 Q 10 -30 -4 -28 Q -13 -27 -19 -20 Z"
          fill="#211717"
        />
        {/* Gold jhumka earring */}
        <g transform="translate(-14, -10)">
          <circle r="2.6" fill="#EBC968" />
          <path d="M -4 3 L 4 3 L 6 11 L -6 11 Z" fill="#D4AF37" stroke="#8E6A14" strokeWidth="0.7" />
        </g>
        {/* Kumkum Bindi */}
        <circle cx="9" cy="-24" r="2.4" fill="#A0162D" />
        {/* Eyebrows */}
        <path d="M -2 -23 Q 3 -26 7 -23" stroke="#2B1C19" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M 12 -23 Q 16 -26 20 -23" stroke="#2B1C19" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        {/* Expressive eyes (blink support) */}
        {blink ? (
          <>
            <path d="M -1 -17 Q 3 -15 7 -17" stroke="#2B1C19" strokeWidth="1.7" fill="none" strokeLinecap="round" />
            <path d="M 12 -17 Q 16 -15 19 -17" stroke="#2B1C19" strokeWidth="1.7" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="3.5" cy="-17.5" rx="3.2" ry="2.6" fill="#FFFDF9" />
            <circle cx="4.5" cy="-17.5" r="1.9" fill="#231614" />
            <circle cx="5.2" cy="-18.3" r="0.6" fill="#FFFFFF" />
            <ellipse cx="15.5" cy="-17.5" rx="2.9" ry="2.5" fill="#FFFDF9" />
            <circle cx="16.4" cy="-17.5" r="1.8" fill="#231614" />
            <circle cx="17.1" cy="-18.3" r="0.6" fill="#FFFFFF" />
          </>
        )}
        {/* Warm smile */}
        <path d="M 4 -7 Q 10 -1 16 -7" stroke="#8C2A3B" strokeWidth="2.1" fill="#F8ECE6" strokeLinecap="round" />
        {/* Subtle blush */}
        <ellipse cx="-1" cy="-10" rx="3.8" ry="2" fill="#DC837E" opacity="0.35" />
      </g>

      {/* Front arm holding/lifting garland */}
      <g transform={`translate(16, -150) rotate(${shoulderRot.toFixed(1)})`}>
        <rect x="-5" y="0" width="10" height="32" rx="5" fill="#CE9170" stroke="#7A462B" strokeWidth="1" />
        <path d="M -6.5 0 L 6.5 0 L 6.5 16 L -6.5 16 Z" fill="#7A1833" stroke="#D4AF37" strokeWidth="1.1" />
        <g transform={`translate(0, 29) rotate(${elbowRot.toFixed(1)})`}>
          <rect x="-4.5" y="0" width="9" height="28" rx="4.5" fill="#CE9170" />
          <rect x="-5.5" y="21" width="11" height="3.8" rx="1" fill="#EBC968" />
          <circle cx="0" cy="31" r="5.2" fill="#D59876" />
        </g>
      </g>
    </g>
  );
}

export function GroomRig({
  x = 0,
  y = 0,
  scale = 1,
  facing = -1, // -1 = facing left (toward bride)
  stepPhase = 0,
  isWalking = false,
  armLift = 0,
  headBow = 0,
  blink = false,
  breath = 0,
}) {
  const legSwing = isWalking ? Math.sin(stepPhase) * 11 : 0;
  const bob = isWalking ? Math.abs(Math.cos(stepPhase)) * -5.5 : breath * -2;
  const shoulderRot = -armLift * 105 + (isWalking ? Math.sin(stepPhase) * 6 : 0);
  const elbowRot = -armLift * 26;
  const veshtiSway = isWalking ? Math.sin(stepPhase) * 3 : breath * 1;

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${(y + bob).toFixed(1)}) scale(${(facing * scale).toFixed(3)}, ${scale.toFixed(3)})`}
      style={{ transformOrigin: '0px 0px' }}
    >
      {/* Bare feet */}
      <g transform={`translate(${-12 + legSwing * 0.8}, -4)`}>
        <ellipse cx="5" cy="2" rx="11" ry="4.5" fill="#B27352" />
      </g>
      <g transform={`translate(${10 - legSwing * 0.8}, -4)`}>
        <ellipse cx="5" cy="2" rx="11" ry="4.5" fill="#A06242" />
      </g>

      {/* Traditional Ivory Silk Veshti (NEVER trousers!) */}
      <g transform={`skewX(${veshtiSway.toFixed(1)})`}>
        <path
          d="M -29 -108 L 29 -108 L 32 -9 Q 0 -3 -32 -9 Z"
          fill="#FAF4E6"
          stroke="#9E8B6C"
          strokeWidth="1.5"
        />
        {/* Zari gold bottom kasavu border */}
        <path d="M -31 -22 Q 0 -17 31 -22 L 32 -11 Q 0 -6 -32 -11 Z" fill="#E3C165" />
        <path d="M -31 -16 Q 0 -11 31 -16" stroke="#B58B23" strokeWidth="1" />
        {/* Vertical veshti fold edge */}
        <path d="M -6 -108 L -8 -10" stroke="#E0C36B" strokeWidth="4.2" />
        <path d="M -6 -108 L -8 -10" stroke="#B58B23" strokeWidth="0.9" opacity="0.55" />
      </g>

      {/* Cream silk shirt */}
      <path
        d="M -27 -172 Q 0 -178 27 -172 L 26 -98 L -26 -98 Z"
        fill="#FDF8ED"
        stroke="#A49174"
        strokeWidth="1.4"
      />
      {/* Shirt collar & placket */}
      <path d="M -10 -173 L 0 -160 L 10 -173" fill="#F2E7CE" stroke="#A49174" strokeWidth="1.1" />
      <line x1="0" y1="-160" x2="0" y2="-102" stroke="#D3C19D" strokeWidth="1" />
      {[-146, -131, -116].map((by) => (
        <circle key={by} cx="0" cy={by} r="1.4" fill="#9E8B6C" />
      ))}

      {/* Gold-bordered silk Angavastram draped over shoulder */}
      <path
        d="M -22 -173 L -6 -170 L -8 -84 L -24 -86 Z"
        fill="#FAF2DF"
        stroke="#D4AF37"
        strokeWidth="2.4"
      />
      <path d="M -22 -94 L -8 -92" stroke="#D4AF37" strokeWidth="5.2" />

      {/* Back arm */}
      <g transform={`translate(-18, -162) rotate(${(shoulderRot * 0.92).toFixed(1)})`}>
        <rect x="-5.5" y="0" width="11" height="36" rx="5.5" fill="#FDF8ED" stroke="#A49174" strokeWidth="1.1" />
        <g transform={`translate(0, 32) rotate(${elbowRot.toFixed(1)})`}>
          <rect x="-4.8" y="0" width="9.6" height="28" rx="4.8" fill="#BE805E" />
          <circle cx="0" cy="30" r="5.5" fill="#C48563" />
        </g>
      </g>

      {/* Head Pivot */}
      <g transform={`translate(0, -188) rotate(${headBow.toFixed(1)})`}>
        <rect x="-7.5" y="0" width="15" height="19" rx="5" fill="#BE805E" />
        <ellipse cx="2" cy="-18" rx="20.5" ry="24" fill="#C88B68" stroke="#734128" strokeWidth="1.2" />
        {/* Wavy dark hair */}
        <path
          d="M -20 -18 Q -24 -44 0 -46 Q 24 -45 23 -20 Q 14 -34 -3 -31 Q -14 -29 -20 -18 Z"
          fill="#221918"
        />
        {/* Neat dark South Indian beard & moustache */}
        <path
          d="M -16 -10 Q -12 8 4 8 Q 19 8 20 -10 Q 13 -1 4 -1 Q -6 -1 -16 -10 Z"
          fill="#2B1F1C"
          opacity="0.92"
        />
        {/* Eyebrows */}
        <path d="M -2 -25 Q 3 -28 8 -25" stroke="#221918" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        <path d="M 12 -25 Q 16 -28 21 -25" stroke="#221918" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        {/* Eyes */}
        {blink ? (
          <>
            <path d="M -1 -19 Q 3.5 -17 7.5 -19" stroke="#221918" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M 12 -19 Q 16 -17 19.5 -19" stroke="#221918" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="3.5" cy="-19.5" rx="3.2" ry="2.6" fill="#FFFDF9" />
            <circle cx="4.6" cy="-19.5" r="1.9" fill="#231614" />
            <circle cx="5.2" cy="-20.3" r="0.6" fill="#FFFFFF" />
            <ellipse cx="15.8" cy="-19.5" rx="2.9" ry="2.5" fill="#FFFDF9" />
            <circle cx="16.7" cy="-19.5" r="1.8" fill="#231614" />
            <circle cx="17.3" cy="-20.3" r="0.6" fill="#FFFFFF" />
          </>
        )}
        {/* Big warm grin */}
        <path d="M 3 -6 Q 10 -1 16 -6" stroke="#FFFFFF" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </g>

      {/* Front arm holding/lifting garland */}
      <g transform={`translate(18, -162) rotate(${shoulderRot.toFixed(1)})`}>
        <rect x="-5.5" y="0" width="11" height="36" rx="5.5" fill="#FDF8ED" stroke="#A49174" strokeWidth="1.1" />
        <g transform={`translate(0, 32) rotate(${elbowRot.toFixed(1)})`}>
          <rect x="-4.8" y="0" width="9.6" height="28" rx="4.8" fill="#C88B68" />
          <circle cx="0" cy="31" r="5.6" fill="#CE916E" />
        </g>
      </g>
    </g>
  );
}
