import "react";
import { Composition, registerRoot } from "remotion";
import { Mayo } from "./Mayo";
import linea from "./linea.json";

const fin = linea.escenas[linea.escenas.length - 1].hasta;
registerRoot(() => <Composition id="Mayo" component={Mayo} width={1080} height={1920} fps={linea.fps} durationInFrames={Math.round(fin * linea.fps)} />);
