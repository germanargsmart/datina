// Entrada propia de los dos ganchos de prueba: scripts/ganchos-homicidios.mjs
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Composition, registerRoot, staticFile } from "remotion";
import { FirmaDatina } from "../../../estilo/datina";
import { GuiaZonasSeguras } from "../../../estilo/zonas";
import { DURACION_GANCHO } from "./comun";
import { Desgarro } from "./Desgarro";
import { Fotos } from "./Fotos";
import { Noche } from "./Noche";
import { Vidrio } from "./Vidrio";

const Gancho: React.FC<{ cual: "vidrio" | "papel" | "fotos" | "noche"; guias: boolean }> = ({ cual, guias }) => (
  <AbsoluteFill>
    {cual === "vidrio" ? <Vidrio /> : cual === "fotos" ? <Fotos /> : cual === "noche" ? <Noche /> : <Desgarro />}
    {cual === "fotos" || cual === "noche" ? null : <FirmaDatina zonaSegura color={cual === "vidrio" ? "#ffffff" : "#14181e"} />}
    <GuiaZonasSeguras visible={guias} />
    <Audio src={staticFile("voz.wav")} />
    <Audio src={staticFile(`golpes-${cual}.wav`)} volume={0.6} />
  </AbsoluteFill>
);
registerRoot(() => <Composition id="Gancho" component={Gancho} durationInFrames={DURACION_GANCHO} fps={30} width={1080} height={1920} defaultProps={{ cual: "vidrio" as const, guias: false }} />);
