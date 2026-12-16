import { AbsoluteFill, Composition, Img, registerRoot, staticFile } from "remotion";
import { loadFont as a } from "@remotion/google-fonts/Meddon";
import { loadFont as b } from "@remotion/google-fonts/PinyonScript";
import { loadFont as c } from "@remotion/google-fonts/MonsieurLaDoulaise";
import { loadFont as d } from "@remotion/google-fonts/LavishlyYours";
import { loadFont as e } from "@remotion/google-fonts/HerrVonMuellerhoff";
const F = [[a("normal",{subsets:["latin"],weights:["400"]}).fontFamily, 92], [b("normal",{subsets:["latin"],weights:["400"]}).fontFamily, 150], [c("normal",{subsets:["latin"],weights:["400"]}).fontFamily, 130], [d("normal",{subsets:["latin"],weights:["400"]}).fontFamily, 170], [e("normal",{subsets:["latin"],weights:["400"]}).fontFamily, 170]] as const;
const P = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("prueba.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "rgba(0,0,0,.35)", padding: 90, justifyContent: "space-between" }}>
      {F.map(([f, s]) => (
        <div key={f} style={{ fontFamily: f, fontSize: s, color: "#fff", lineHeight: 1.25 }}>Julián de Leiva<br />Saavedra, Moreno</div>
      ))}
    </AbsoluteFill>
  </AbsoluteFill>
);
registerRoot(() => <Composition id="Letras" component={P} durationInFrames={1} fps={30} width={1080} height={1920} />);
