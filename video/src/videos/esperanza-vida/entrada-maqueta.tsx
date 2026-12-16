import { Composition, registerRoot } from "remotion";
import { PRUEBAS } from "./maqueta";

registerRoot(() => <>{Object.entries(PRUEBAS).map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={1} fps={30} width={1080} height={1920} />)}</>);
