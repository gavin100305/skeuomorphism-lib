import { memo, useId } from "react";
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Pattern, RadialGradient, Rect, Stop, Text } from "react-native-svg";

export const deckHeight = 78.125;
export const pivot = { x: 85, y: deckHeight * .18 };
export const record = { x: 39.7, y: deckHeight / 2, radius: 32.43 };
export const armLength = 53;

const grooves = Array.from({ length: 55 }, (_, i) => 16.7 + i * .59);

export const VinylDisc = memo(function VinylDisc({ color }: { color: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id={id + "sheen"}>
          <Stop offset="0" stopColor="#d2eddd" stopOpacity={0} />
          <Stop offset=".48" stopColor="#d2eddd" stopOpacity={.25} />
          <Stop offset="1" stopColor="#d2eddd" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={id + "label"} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#fff" stopOpacity={.22} />
          <Stop offset=".55" stopColor="#fff" stopOpacity={0} />
          <Stop offset="1" stopColor="#071e13" stopOpacity={.45} />
        </LinearGradient>
      </Defs>
      <Circle cx="50" cy="50" r="49.5" fill="#151b18" stroke="#53615a" strokeWidth=".7" />
      {grooves.map((radius, i) => <Circle key={radius} cx="50" cy="50" r={radius} fill="none" stroke={i % 11 === 0 ? "#0a0e0c" : "#36413b"} strokeWidth={i % 11 === 0 ? .7 : .23} />)}
      <G rotation="31" originX="50" originY="50">
        <Path d="M50 50L23 8A50 50 0 0 1 77 8Z" fill={`url(#${id}sheen)`} />
        <Path d="M50 50L77 92A50 50 0 0 1 23 92Z" fill={`url(#${id}sheen)`} />
      </G>
      <Circle cx="50" cy="50" r="16" fill={color} stroke="#0c1510" strokeWidth="1.2" />
      <Circle cx="50" cy="50" r="15.4" fill={`url(#${id}label)`} />
      <Text x="50" y="46" fill="#fff" fontSize="4" fontWeight="600" textAnchor="middle">33⅓</Text>
      <Circle cx="50" cy="50" r="1.5" fill="#111a16" />
    </Svg>
  );
});

export const VinylDeck = memo(function VinylDeck({ dark, playing }: { dark: boolean; playing: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 100 ${deckHeight}`}>
      <Defs>
        <LinearGradient id={id + "deck"} x1="0" y1="0" x2=".4" y2="1">
          <Stop offset="0" stopColor={dark ? "#18201b" : "#ced2cc"} />
          <Stop offset=".6" stopColor={dark ? "#2a352d" : "#e4e7e1"} />
          <Stop offset="1" stopColor={dark ? "#202a23" : "#d9ddd6"} />
        </LinearGradient>
        <LinearGradient id={id + "edge"} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0c1b1288" />
          <Stop offset=".12" stopColor="#0c1b1210" />
          <Stop offset=".94" stopColor="#ffffff00" />
          <Stop offset="1" stopColor="#ffffff66" />
        </LinearGradient>
        <LinearGradient id={id + "well"} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#111d15" />
          <Stop offset="1" stopColor="#38493e" />
        </LinearGradient>
        <LinearGradient id={id + "metal"} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#6a786f" />
          <Stop offset=".32" stopColor="#edf3ef" />
          <Stop offset=".62" stopColor="#68776d" />
          <Stop offset="1" stopColor="#b3c0b7" />
        </LinearGradient>
        <RadialGradient id={id + "platter"} cx=".43" cy=".35" rx=".64" ry=".64">
          <Stop offset=".62" stopColor="#101414" />
          <Stop offset=".87" stopColor="#49504e" />
          <Stop offset="1" stopColor="#101414" />
        </RadialGradient>
        <Pattern id={id + "brushed"} width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-5)">
          <Rect width="1.2" height=".19" fill={dark ? "#ffffff10" : "#ffffff40"} />
        </Pattern>
      </Defs>
      <Rect width="100" height={deckHeight} rx="3" fill={`url(#${id}deck)`} />
      <Rect width="100" height={deckHeight} rx="3" fill={`url(#${id}brushed)`} />
      <Rect x=".25" y=".25" width="99.5" height={deckHeight - .5} rx="3" fill={`url(#${id}edge)`} stroke={dark ? "#101713" : "#aab2a8"} strokeWidth=".5" />
      <Circle cx={record.x} cy={record.y + .55} r="36.65" fill="#c5d5c36b" />
      <Circle cx={record.x} cy={record.y} r="36.7" fill={`url(#${id}well)`} stroke="#15231a" strokeWidth=".35" />
      <Circle cx={record.x} cy={record.y + .8} r="34.65" fill="#0b120f" />
      <Circle cx={record.x} cy={record.y} r="34.5" fill={`url(#${id}platter)`} stroke="#c7d5ca68" strokeWidth=".3" />
      <Rect x="83" y={deckHeight * .72 + .55} width="5" height="5.47" rx=".7" fill="#18281f54" />
      <Rect x="83" y={deckHeight * .72} width="5" height="5.47" rx=".7" fill={`url(#${id}metal)`} />
      <Circle cx={pivot.x} cy={pivot.y + .65} r="6.1" fill="#34463d" />
      <Circle cx={pivot.x} cy={pivot.y} r="6" fill={`url(#${id}metal)`} stroke="#3f5047" strokeWidth=".35" />
      {playing && <Circle cx="90.5" cy={deckHeight * .93 - 1.5} r="2.4" fill="#9fcca85e" />}
      <Circle cx="90.5" cy={deckHeight * .93 - 1.5} r="1.5" fill={playing ? "#a3c2aa" : dark ? "#111" : "#aab2a8"} stroke="#728478" strokeWidth=".25" />
      {[[3.2, 3.2, -28], [96.8, 3.2, 42], [3.2, deckHeight - 3.2, 61], [96.8, deckHeight - 3.2, -12]].map(([x, y, angle]) => (
        <G key={`${x}-${y}`} rotation={angle} originX={x} originY={y}>
          <Circle cx={x} cy={y} r="1.13" fill={`url(#${id}metal)`} stroke="#38463d" strokeWidth=".2" />
          <Line x1={x - .72} x2={x + .72} y1={y} y2={y} stroke="#344239" strokeWidth=".25" />
        </G>
      ))}
    </Svg>
  );
});

export const VinylArm = memo(function VinylArm() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <Svg width="100%" height="100%" viewBox="0 0 10 61">
      <Defs>
        <LinearGradient id={id + "tube"}>
          <Stop offset="0" stopColor="#43584d" />
          <Stop offset=".32" stopColor="#f1f6f2" />
          <Stop offset=".62" stopColor="#a7b9ad" />
          <Stop offset="1" stopColor="#354a3f" />
        </LinearGradient>
        <LinearGradient id={id + "head"}>
          <Stop offset="0" stopColor="#28392f" />
          <Stop offset=".45" stopColor="#667d70" />
          <Stop offset="1" stopColor="#1a2b21" />
        </LinearGradient>
      </Defs>
      <Path d="M5.5 7v52m-2 -2h4" stroke="#12251a55" strokeWidth="1.8" strokeLinecap="round" />
      <Rect x="4.52" y="6" width=".96" height="52" rx=".48" fill={`url(#${id}tube)`} />
      <Rect x="2.8" y="1" width="4.4" height="7.4" rx=".7" fill={`url(#${id}tube)`} stroke="#52675b" strokeWidth=".22" />
      {[2.7, 4.15, 5.6].map((y) => <Line key={y} x1="3" x2="7" y1={y} y2={y} stroke="#263d2f55" strokeWidth=".23" />)}
      <Rect x="3.15" y="53" width="3.7" height="6.36" rx=".7" fill={`url(#${id}head)`} stroke="#14241b" strokeWidth=".3" />
      <Rect x="4.5" y="59" width="1" height=".75" rx=".15" fill="#a9c2a4" />
      <Circle cx="5" cy="6.5" r="2.1" fill={`url(#${id}tube)`} stroke="#476253" strokeWidth=".25" />
    </Svg>
  );
});
