import React from "react";
import { registerRoot, Still } from "remotion";
import { A1, A2, B1, B2, C1, C2, Esquina } from "./maqueta";

const T = { width: 1080, height: 1920 };
registerRoot(() => <>
  <Still id="t" component={Esquina} {...T} /><Still id="a1" component={A1} {...T} /><Still id="a2" component={A2} {...T} /><Still id="b1" component={B1} {...T} />
  <Still id="b2" component={B2} {...T} /><Still id="c1" component={C1} {...T} /><Still id="c2" component={C2} {...T} />
</>);
