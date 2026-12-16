// Los seis templos dibujados con un mismo sistema: base común, luz desde la izquierda (cara clara y cara en sombra), los
// mismos cuatro colores y los vanos siempre en azul noche. Medidas en px del cuadro, apoyados en y = 0
import React from "react";

const [LUZ, SOMBRA, N, ORO, CIELO] = ["var(--luz, #fbf0d9)", "var(--sombra, #e2cfa8)", "#143a6b", "#f6b414", "#2467a6"];
const Ojiva: React.FC<{ x: number; y: number; w: number; h: number; f?: string }> = ({ x, y, w, h, f = N }) => <path d={`M${x - w / 2} ${y}V${y - h + w * 0.8}Q${x - w / 2} ${y - h + w * 0.25} ${x} ${y - h}Q${x + w / 2} ${y - h + w * 0.25} ${x + w / 2} ${y - h + w * 0.8}V${y}Z`} fill={f} />;
const Medio: React.FC<{ x: number; y: number; w: number; h: number; f?: string }> = ({ x, y, w, h, f = N }) => <path d={`M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`} fill={f} />;
// Cuerpo con cara clara y cara en sombra
const Caja: React.FC<{ x: number; y: number; w: number; h: number; p?: number }> = ({ x, y, w, h, p = 0.5 }) => <><rect x={x - w / 2} y={y - h} width={w} height={h} fill={LUZ} /><rect x={x - w / 2 + w * p} y={y - h} width={w * (1 - p)} height={h} fill={SOMBRA} /></>;
const Punta: React.FC<{ x: number; y: number; w: number; h: number; a?: string; b?: string }> = ({ x, y, w, h, a = CIELO, b = N }) => <><path d={`M${x - w / 2} ${y}L${x} ${y - h}V${y}Z`} fill={a} /><path d={`M${x + w / 2} ${y}L${x} ${y - h}V${y}Z`} fill={b} /></>;
const Cruz: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <path d={`M${x} ${y}v${-30 * s}M${x - 9 * s} ${y - 20 * s}h${18 * s}`} stroke={N} strokeWidth={4.5 * s} />;
const Faja: React.FC<{ x: number; y: number; w: number; h?: number; f?: string }> = ({ x, y, w, h = 8, f = ORO }) => <rect x={x - w / 2} y={y - h} width={w} height={h} fill={f} />;
const Bulbo: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const d = (s: number) => `M${x} ${y}h${s * r * 0.62}C${x + s * r * 1.25} ${y - r * 0.7} ${x + s * r * 0.75} ${y - r * 1.35} ${x} ${y - r * 2.1}Z`;
  return <><path d={d(-1)} fill={ORO} /><path d={d(1)} fill="#d98f0a" /></>;
};

const Catedral = () => (
  <g>
    <Caja x={0} y={0} w={250} h={330} />
    <path d="M-62 -330L0 -430L62 -330Z" fill={LUZ} /><path d="M0 -430L62 -330H0Z" fill={SOMBRA} />
    <Punta x={0} y={-425} w={30} h={110} /><Cruz x={0} y={-532} s={0.8} />
    {[-94, 94].map((x) => <g key={x}><Caja x={x} y={0} w={74} h={500} /><Faja x={x} y={-330} w={82} /><Faja x={x} y={-494} w={84} h={10} /><Punta x={x - 32} y={-504} w={16} h={56} /><Punta x={x + 32} y={-504} w={16} h={56} /><Punta x={x} y={-504} w={56} h={250} /><Cruz x={x} y={-750} s={0.8} /><Ojiva x={x} y={-350} w={26} h={120} /><Ojiva x={x} y={-200} w={26} h={104} /><Ojiva x={x} y={0} w={40} h={120} /></g>)}
    <circle cx={0} cy={-236} r={43} fill={ORO} /><circle cx={0} cy={-236} r={35} fill={N} />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -7L-6 -30A32 32 0 0 1 6 -30Z" fill={i % 2 ? ORO : "#7cc3ea"} transform={`translate(0 -236) rotate(${i * 45})`} />)}
    <Ojiva x={0} y={0} w={84} h={164} f={ORO} /><Ojiva x={0} y={0} w={66} h={144} />
  </g>
);
const Evangelica = () => (
  <g>
    <Caja x={0} y={0} w={170} h={210} />
    <path d="M-85 -210L0 -330V-210Z" fill={LUZ} /><path d="M85 -210L0 -330V-210Z" fill={SOMBRA} /><path d="M-96 -200L0 -336L96 -200" fill="none" stroke={CIELO} strokeWidth={13} />
    <Cruz x={0} y={-342} s={1.15} />
    <Ojiva x={0} y={-140} w={54} h={112} /><path d="M0 -140V-246M-27 -192H27" stroke={ORO} strokeWidth={4} />
    <Faja x={0} y={-118} w={170} /><Ojiva x={0} y={0} w={54} h={96} />{[-58, 58].map((x) => <Ojiva key={x} x={x} y={-24} w={20} h={70} />)}
  </g>
);
const Sinagoga = () => (
  <g>
    <Caja x={0} y={0} w={206} h={270} />
    <path d="M-103 -270A103 78 0 0 1 0 -348V-270Z" fill={LUZ} /><path d="M103 -270A103 78 0 0 0 0 -348V-270Z" fill={SOMBRA} /><path d="M-108 -268A108 84 0 0 1 108 -268" fill="none" stroke={CIELO} strokeWidth={11} />
    <Medio x={-15} y={-352} w={30} h={46} f={LUZ} /><Medio x={15} y={-352} w={30} h={46} f={SOMBRA} /><path d="M-22 -366h14M-22 -376h14M8 -366h14M8 -376h14" stroke={N} strokeWidth={3} />
    <circle cy={-228} r={60} fill={ORO} /><circle cy={-228} r={51} fill={N} /><path d="M0 -268L34.6 -208H-34.6ZM0 -188L34.6 -248H-34.6Z" fill="none" stroke={LUZ} strokeWidth={6} />
    <Faja x={0} y={-142} w={206} />{[-74, -37, 0, 37, 74].map((x) => <Medio key={x} x={x} y={-98} w={22} h={34} />)}
    <Medio x={0} y={0} w={54} h={84} />{[-66, 66].map((x) => <Medio key={x} x={x} y={0} w={36} h={66} />)}
  </g>
);
const Ortodoxa = () => (
  <g>
    <Caja x={0} y={0} w={190} h={250} />
    {[-62, 62].map((x) => <g key={x}><Caja x={x} y={-250} w={34} h={56} /><Medio x={x} y={-258} w={12} h={34} /><Bulbo x={x} y={-306} r={31} /><Cruz x={x} y={-368} s={0.8} /></g>)}
    <Caja x={0} y={-250} w={52} h={110} /><Medio x={0} y={-300} w={16} h={46} /><Faja x={0} y={-356} w={58} h={7} /><Bulbo x={0} y={-362} r={47} /><Cruz x={0} y={-458} />
    <path d="M-100 -244C-60 -250 -34 -276 0 -312C34 -276 60 -250 100 -244Z" fill={CIELO} /><path d="M-72 -244C-40 -252 -22 -268 0 -290C22 -268 40 -252 72 -244Z" fill={LUZ} />
    <Faja x={0} y={-236} w={204} />{[-46, 0, 46].map((x) => <g key={x}><Medio x={x} y={-96} w={36} h={118} f={ORO} /><Medio x={x} y={-96} w={26} h={110} /></g>)}
    <Faja x={0} y={-78} w={190} h={6} f={CIELO} /><Medio x={0} y={0} w={44} h={64} />{[-62, 62].map((x) => <Medio key={x} x={x} y={-14} w={22} h={42} />)}
  </g>
);
const Mezquita = () => (
  <g>
    <Caja x={28} y={0} w={180} h={170} />
    <Caja x={34} y={-170} w={116} h={28} /><path d="M-20 -198C-34 -258 4 -282 34 -306V-198Z" fill={ORO} /><path d="M88 -198C102 -258 64 -282 34 -306V-198Z" fill="#d98f0a" />
    <path d="M34 -304v-18" stroke={N} strokeWidth={4} /><path d="M40 -348A14 14 0 1 0 46 -328A11 11 0 1 1 40 -348Z" fill={N} />
    <Faja x={28} y={-160} w={190} />{[-32, 8, 48, 88].map((x) => <Ojiva key={x} x={x} y={-88} w={24} h={52} />)}<Ojiva x={28} y={0} w={52} h={76} />{[-28, 84].map((x) => <Ojiva key={x} x={x} y={0} w={30} h={56} />)}
    <Caja x={-84} y={0} w={44} h={330} /><Faja x={-84} y={-326} w={66} h={12} /><Caja x={-84} y={-338} w={32} h={70} /><Ojiva x={-84} y={-344} w={14} h={48} /><Faja x={-84} y={-406} w={48} h={9} /><Punta x={-84} y={-415} w={36} h={84} /><path d="M-79 -520A11 11 0 1 0 -74 -504A9 9 0 1 1 -79 -520Z" fill={N} />
    {[-120, -200, -280].map((y) => <Ojiva key={y} x={-84} y={y} w={12} h={34} />)}
  </g>
);
const Techo: React.FC<{ y: number; w: number; h: number }> = ({ y, w, h }) => {
  const d = (s: number) => `M0 ${y - h}C${s * w * 0.2} ${y - h * 0.5} ${s * w * 0.36} ${y - h * 0.16} ${s * w * 0.56} ${y - h * 0.34}C${s * w * 0.52} ${y - 2} ${s * w * 0.42} ${y} ${s * w * 0.36} ${y}H0Z`;
  return <><path d={d(-1)} fill={CIELO} /><path d={d(1)} fill={N} /><Faja x={0} y={y + 6} w={w * 0.72} h={6} /></>;
};
const Budista = () => (
  <g>
    <Caja x={0} y={0} w={142} h={120} /><Techo y={-120} w={226} h={64} />
    <Caja x={0} y={-164} w={104} h={70} /><Techo y={-234} w={178} h={58} />
    <Caja x={0} y={-274} w={72} h={56} /><Techo y={-330} w={134} h={66} />
    <path d="M0 -394v-34" stroke={ORO} strokeWidth={7} /><circle cy={-430} r={8} fill={ORO} />
    {[-54, -20, 20, 54].map((x) => <rect key={x} x={x - 4} y={-112} width={8} height={112} fill="#b8452c" />)}<rect x={-14} y={-76} width={28} height={76} fill={N} />
    {[-30, 0, 30].map((x) => <rect key={x} x={x - 9} y={-214} width={18} height={30} fill={N} />)}{[-15, 15].map((x) => <rect key={x} x={x - 8} y={-312} width={16} height={26} fill={N} />)}
  </g>
);
// Ordenados como una fachada: la catedral al medio, dos torres a la misma altura a los lados (la pagoda y el alminar) y los
// demás entre ellas. Abajo, el reflejo en el agua
const Horizonte = () => (
  <g>
    <rect x={-400} y={-42} width={130} height={42} fill={N} /><g transform="translate(-335 -40) scale(1.18)"><Budista /></g>
    <g transform="translate(-448 0) scale(.94)"><Evangelica /></g><g transform="translate(-238 0) scale(1.04)"><Sinagoga /></g>
    <g transform="translate(214 0) scale(.98)"><Ortodoxa /></g><g transform="translate(414 0)"><Mezquita /></g>
    <g transform="scale(.94)"><Catedral /></g>
  </g>
);
const [CX, SUELO] = [540, 1622];
export const Dibujo: React.FC = () => (
  <g>
    <circle cx={CX} cy={1262} r={400} fill="#fffaf0" /><circle cx={CX} cy={1262} r={414} fill="none" stroke={ORO} strokeWidth={5} />
    <g transform={`translate(${CX} ${SUELO})`}><Horizonte /></g>
    <rect y={SUELO} width={1080} height={1920 - SUELO} fill={N} />
    <clipPath id="agua"><rect y={SUELO} width={1080} height={300} /></clipPath>
    <g clipPath="url(#agua)" opacity={0.26}><g transform={`translate(${CX} ${SUELO + 20}) scale(1 -.62)`}><Horizonte /></g></g>
    {Array.from({ length: 11 }, (_, i) => <rect key={i} y={SUELO + 34 + i * 25} width={1080} height={3 + i * 1.5} fill={N} />)}
    <rect y={SUELO} width={1080} height={12} fill={LUZ} /><rect y={SUELO + 12} width={1080} height={7} fill={ORO} />
  </g>
);

// Los mismos seis, como vidrios de color con plomo, para el sol de vitral
const Vidrio: React.FC<{ luz: string; sombra: string; t: string; children: React.ReactNode }> = ({ luz, sombra, t, children }) => <g transform={t} style={{ "--luz": luz, "--sombra": sombra } as React.CSSProperties}>{children}</g>;
export const TemplosVitral: React.FC = () => (
  <g stroke={N} strokeWidth={5} strokeLinejoin="round">
    <Vidrio luz="#f2b04a" sombra="#d98a1c" t="translate(-335 -40) scale(1.18)"><Budista /></Vidrio>
    <Vidrio luz="#ea8a5c" sombra="#cf5f30" t="translate(-448 0) scale(.94)"><Evangelica /></Vidrio>
    <Vidrio luz="#d9687a" sombra="#a83248" t="translate(-238 0) scale(1.04)"><Sinagoga /></Vidrio>
    <Vidrio luz="#5cc0c9" sombra="#1e8c9c" t="translate(214 0) scale(.98)"><Ortodoxa /></Vidrio>
    <Vidrio luz="#63bd90" sombra="#2f9468" t="translate(414 0)"><Mezquita /></Vidrio>
    <Vidrio luz="#7cb8ea" sombra="#3f8ad0" t="scale(.94)"><Catedral /></Vidrio>
  </g>
);
